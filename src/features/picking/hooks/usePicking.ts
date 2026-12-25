import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import i18n from "@/i18n";
import { pickingService } from "../services/pickingService";
import { useFilialAtual } from "@/contexts/TenantContext";
import type { PickingTask } from "../types";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";
export type { PickingTask };

export function usePicking(options?: { enableRealtime?: boolean }) {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
  const { user } = useAuth();
  const filialAtual = useFilialAtual();
  const queryClient = useQueryClient();
  const subscriptionRef = useRef<any>(null);

  useEffect(() => {
    if (!tenantId) return; // sem tenant nao assina: evita canal sem filtro (F241)
    if (!options?.enableRealtime) return;

    if (subscriptionRef.current) {
      supabase.removeChannel(subscriptionRef.current);
      subscriptionRef.current = null;
    }

    subscriptionRef.current = supabase
      .channel(`picking-tasks-changes-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tarefas",
          filter: "tipo=eq.separacao",
          ...filtroTenant,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["picking-tasks"] });
        }
      )
      .subscribe();

    return () => {
      if (subscriptionRef.current) {
        supabase.removeChannel(subscriptionRef.current);
        subscriptionRef.current = null;
      }
    };
  }, [options?.enableRealtime, queryClient, filtroTenant]);

  const {
    data: tasks = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    // A filial entra na chave: sem isso a troca serve o cache da filial anterior.
    queryKey: ["picking-tasks", filialAtual],
    queryFn: () => pickingService.getTasks(filialAtual),
    // F358: fila operacional. O realtime so liga com `enableRealtime` (a tela de
    // picking nao liga), entao sem estes dois gatilhos a fila ficava congelada
    // nos 5 min de `staleTime` global e duas pessoas pegavam a mesma tarefa.
    refetchOnWindowFocus: true,
    refetchInterval: 30_000,
  });

  const updateTaskStatus = useMutation({
    mutationFn: async ({
      taskId,
      status,
      qty,
      version,
    }: {
      taskId: string;
      status: string;
      qty?: number;
      version?: number;
    }) => {
      return pickingService.updateTaskStatus(taskId, status, user?.id, qty, version);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["picking-tasks"] });
      toast.success("Tarefa atualizada com sucesso!");
    },
    onError: (err: Error) => {
      toast.error(`Erro ao atualizar tarefa: ${err.message}`);
    },
  });

  const aoSair = (chave: string) => () => {
    queryClient.invalidateQueries({ queryKey: ["picking-tasks"] });
    toast.success(i18n.t(chave));
  };

  const cancelarTarefa = useMutation({
    mutationFn: ({ taskId, motivo }: { taskId: string; motivo?: string }) =>
      pickingService.cancelarTarefa(taskId, motivo),
    onSuccess: aoSair("fluxo.picking.excecao.toastCancelada"),
    onError: (err: Error) =>
      toast.error(i18n.t("fluxo.picking.excecao.erroCancelar", { mensagem: err.message })),
  });

  const pularItem = useMutation({
    mutationFn: ({ taskId, motivo }: { taskId: string; motivo: string }) =>
      pickingService.pularItem(taskId, motivo),
    onSuccess: aoSair("fluxo.picking.excecao.toastPulada"),
    onError: (err: Error) =>
      toast.error(i18n.t("fluxo.picking.excecao.erroPular", { mensagem: err.message })),
  });

  return {
    tasks,
    isLoading,
    error,
    refetch,
    isUpdating: updateTaskStatus.isPending,
    isExcecao: cancelarTarefa.isPending || pularItem.isPending,
    startTask: async (taskId: string) =>
      updateTaskStatus.mutateAsync({ taskId, status: "em_andamento" }),
    finishTask: async (taskId: string, qty: number) =>
      updateTaskStatus.mutateAsync({ taskId, status: "concluida", qty }),
    cancelTask: async (taskId: string, motivo?: string) =>
      cancelarTarefa.mutateAsync({ taskId, motivo }),
    skipTask: async (taskId: string, motivo: string) => pularItem.mutateAsync({ taskId, motivo }),
  };
}
