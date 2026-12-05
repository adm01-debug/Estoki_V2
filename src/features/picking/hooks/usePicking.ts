import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { pickingService } from "../services/pickingService";
import { useFilialAtual } from "@/contexts/TenantContext";
import type { PickingTask } from "../types";
export type { PickingTask };

export function usePicking(options?: { enableRealtime?: boolean }) {
  const { user } = useAuth();
  const filialAtual = useFilialAtual();
  const queryClient = useQueryClient();
  const subscriptionRef = useRef<any>(null);

  useEffect(() => {
    if (!options?.enableRealtime) return;

    if (subscriptionRef.current) {
      supabase.removeChannel(subscriptionRef.current);
      subscriptionRef.current = null;
    }

    subscriptionRef.current = supabase
      .channel(`picking-tasks-changes-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tarefas", filter: "tipo=eq.separacao" },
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
  }, [options?.enableRealtime, queryClient]);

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
    }: {
      taskId: string;
      status: string;
      qty?: number;
    }) => {
      return pickingService.updateTaskStatus(taskId, status, user?.id, qty);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["picking-tasks"] });
      toast.success("Tarefa atualizada com sucesso!");
    },
    onError: (err: Error) => {
      toast.error(`Erro ao atualizar tarefa: ${err.message}`);
    },
  });

  return {
    tasks,
    isLoading,
    error,
    refetch,
    isUpdating: updateTaskStatus.isPending,
    startTask: async (taskId: string) =>
      updateTaskStatus.mutateAsync({ taskId, status: "em_andamento" }),
    finishTask: async (taskId: string, qty: number) =>
      updateTaskStatus.mutateAsync({ taskId, status: "concluida", qty }),
    cancelTask: async (taskId: string) =>
      updateTaskStatus.mutateAsync({ taskId, status: "cancelada" }),
  };
}
