import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { shippingService } from "../services/shippingService";
import type {
  Romaneio,
  RomaneioInput,
  RomaneioItemInput,
  StatusRomaneio,
  StatusEntrega,
} from "../types";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";
export type { Romaneio, RomaneioInput, RomaneioItemInput, StatusRomaneio, StatusEntrega };

export function useRomaneios(options?: { enableRealtime?: boolean }) {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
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
      .channel(`romaneios-changes-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "romaneios", ...filtroTenant },
        () => {
          queryClient.invalidateQueries({ queryKey: ["romaneios"] });
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "romaneio_itens", ...filtroTenant },
        () => {
          queryClient.invalidateQueries({ queryKey: ["romaneios"] });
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
    data: romaneios = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["romaneios"],
    queryFn: shippingService.getRomaneios,
    // F358: fila operacional — sem realtime ligado na tela, so estes gatilhos
    // mostram o romaneio criado por outra pessoa.
    refetchOnWindowFocus: true,
    refetchInterval: 30_000,
  });

  const createRomaneioMutation = useMutation({
    retry: 0,
    mutationFn: ({ input, itens }: { input: RomaneioInput; itens?: RomaneioItemInput[] }) =>
      shippingService.criarRomaneio(input, itens),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["romaneios"] });
      toast.success("Romaneio criado com sucesso!");
    },
    onError: (err: Error) => {
      toast.error(`Erro ao criar romaneio: ${err.message}`);
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: StatusRomaneio }) => {
      return shippingService.atualizarStatus(id, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["romaneios"] });
      toast.success("Status atualizado!");
    },
    onError: (err: Error) => {
      toast.error(`Erro ao atualizar status: ${err.message}`);
    },
  });

  const cancelarRomaneioMutation = useMutation({
    mutationFn: async ({ id, motivo }: { id: string; motivo?: string }) => {
      return shippingService.cancelarRomaneio(id, motivo);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["romaneios"] });
      toast.success("Romaneio cancelado!");
    },
    onError: (err: Error) => {
      toast.error(`Erro ao cancelar romaneio: ${err.message}`);
    },
  });

  const confirmarRomaneioMutation = useMutation({
    mutationFn: async (id: string) => {
      return shippingService.confirmarRomaneio(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["romaneios"] });
      toast.success("Romaneio confirmado! Rota liberada para iniciar.");
    },
    onError: (err: Error) => {
      toast.error(`Erro ao confirmar romaneio: ${err.message}`);
    },
  });

  const adicionarItemMutation = useMutation({
    mutationFn: async ({ romaneioId, item }: { romaneioId: string; item: RomaneioItemInput }) => {
      return shippingService.adicionarItemRomaneio(romaneioId, item);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["romaneios"] });
      toast.success("Item adicionado ao romaneio!");
    },
    onError: (err: Error) => {
      toast.error(`Erro ao adicionar item: ${err.message}`);
    },
  });

  const removerItemMutation = useMutation({
    mutationFn: async ({ romaneioId, itemId }: { romaneioId: string; itemId: string }) => {
      return shippingService.removerItemRomaneio(romaneioId, itemId);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["romaneios"] });
      toast.success("Item removido do romaneio!");
    },
    onError: (err: Error) => {
      toast.error(`Erro ao remover item: ${err.message}`);
    },
  });

  return {
    romaneios,
    isLoading,
    loading: isLoading,
    error,
    refetch,
    createRomaneio: (input: RomaneioInput, itens?: RomaneioItemInput[]) =>
      createRomaneioMutation.mutateAsync({ input, itens }),
    criarRomaneio: (input: RomaneioInput, itens?: RomaneioItemInput[]) =>
      createRomaneioMutation.mutateAsync({ input, itens }),
    criandoRomaneio: createRomaneioMutation.isPending,
    updateStatus: (id: string, status: StatusRomaneio) =>
      updateStatusMutation.mutate({ id, status }),
    confirmarRomaneio: (id: string) => confirmarRomaneioMutation.mutate(id),
    confirmandoRomaneioId: confirmarRomaneioMutation.isPending
      ? (confirmarRomaneioMutation.variables ?? null)
      : null,
    cancelarRomaneio: (id: string, motivo?: string) =>
      cancelarRomaneioMutation.mutate({ id, motivo }),
    atualizarStatus: (id: string, status: StatusRomaneio) =>
      updateStatusMutation.mutate({ id, status }),
    registrarEntrega: async (
      romaneioId: string,
      itemId: string,
      status: StatusEntrega,
      dados?: Record<string, unknown>
    ) => {
      try {
        await shippingService.registrarEntrega(romaneioId, itemId, status, dados);
        queryClient.invalidateQueries({ queryKey: ["romaneios"] });
        toast.success("Entrega registrada com sucesso!");
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Erro ao registrar entrega";
        toast.error(message);
      }
    },
    adicionarItemRomaneio: (romaneioId: string, item: RomaneioItemInput) =>
      adicionarItemMutation.mutateAsync({ romaneioId, item }),
    removerItemRomaneio: (romaneioId: string, itemId: string) =>
      removerItemMutation.mutateAsync({ romaneioId, itemId }),
  };
}
