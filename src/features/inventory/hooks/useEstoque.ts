import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useCallback, useMemo, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { inventoryService } from "@/services/inventoryService";
import { logger } from "@/utils/logger";
import { mensagemDeErro } from "@/lib/erroPermissao";
import type { PosicaoEstoque, StatusPosicao, TipoPosicao, SaldoPosicao } from "@/types/inventory";
import type { Database } from "@/integrations/supabase/types";
import { useTenantAtualId, useFilialAtual } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";

export type { PosicaoEstoque, StatusPosicao, TipoPosicao, SaldoPosicao };

type PosicaoInsert = Database["public"]["Tables"]["posicoes_estoque"]["Insert"];
type PosicaoUpdate = Database["public"]["Tables"]["posicoes_estoque"]["Update"];

export const useEstoque = (options?: { enableRealtime?: boolean; prefetch?: boolean }) => {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  // E467: a lista de posicoes (e a ocupacao do dashboard) passa a ser a da filial escolhida.
  const filialAtual = useFilialAtual();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const subscriptionRef = useRef<any>(null);

  useEffect(() => {
    if (!tenantId) return; // sem tenant nao assina: evita canal sem filtro (F241)
    if (!options?.enableRealtime) return;

    if (subscriptionRef.current) {
      supabase.removeChannel(subscriptionRef.current);
      subscriptionRef.current = null;
    }

    const channel = supabase
      .channel(`inventory-changes-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "posicoes_estoque", ...filtroTenant },
        () => {
          queryClient.invalidateQueries({ queryKey: ["estoque-posicoes"] });
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "estoque_posicao", ...filtroTenant },
        () => {
          // This table handles occupancy (saldos)
          queryClient.invalidateQueries({ queryKey: ["estoque-posicoes"] });
        }
      )
      .subscribe();
    subscriptionRef.current = channel;

    return () => {
      if (subscriptionRef.current) {
        supabase.removeChannel(subscriptionRef.current);
        subscriptionRef.current = null;
      }
    };
  }, [options?.enableRealtime, queryClient, filtroTenant]);

  const {
    data: posicoes,
    isLoading,
    error,
    refetch,
  } = useQuery<PosicaoEstoque[], Error>({
    queryKey: ["estoque-posicoes", filialAtual ?? "todas"],
    queryFn: () => inventoryService.getAll(undefined, filialAtual),
    staleTime: 1000 * 60 * 2, // 2 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
  });

  const createPosicao = useMutation({
    mutationFn: inventoryService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["estoque-posicoes"] });
      toast({ title: "Sucesso", description: "Posição criada com sucesso!" });
    },
    onError: (error: Error) => {
      logger.error("Falha ao criar posição", error);
      toast({ title: "Erro", description: "Falha ao criar posição", variant: "destructive" });
    },
  });

  const updatePosicao = useMutation({
    mutationFn: async ({
      id,
      ids,
      status,
      motivo,
    }: {
      id?: string;
      ids?: string[];
      status: string;
      motivo?: string;
    }) => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const posIds = ids && ids.length > 0 ? ids : id ? [id] : [];
      if (posIds.length === 0) throw new Error("ID não fornecido");
      return inventoryService.updateStatus(posIds, status, motivo, user?.id);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["estoque-posicoes"] });
      const count = Array.isArray(data) ? data.length : 1;
      toast({
        title: "Sucesso",
        description: count > 1 ? `${count} posições atualizadas!` : "Posição atualizada!",
      });
    },
    onError: (error: Error) => {
      logger.error("Falha ao atualizar posição", error);
      toast({
        title: "Erro",
        description: mensagemDeErro(error, "atualizar a posição"),
        variant: "destructive",
      });
    },
  });

  const deletePosicao = useMutation({
    // A regra (recusar posição com saldo) fica no serviço; aqui só a chamada e o aviso.
    mutationFn: (id: string) => inventoryService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["estoque-posicoes"] });
      toast({ title: "Sucesso", description: "Posição removida!" });
    },
    onError: (error: Error) => {
      logger.error("Falha ao remover posição", error);
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    },
  });

  const estatisticas = useMemo(() => {
    const lista = Array.isArray(posicoes) ? posicoes : [];
    const total = lista.length;
    const ocupados = lista.filter((p: PosicaoEstoque) => p.status === "ocupado").length;
    const livres = lista.filter((p: PosicaoEstoque) => p.status === "livre").length;
    const bloqueados = lista.filter((p: PosicaoEstoque) => p.status === "bloqueado").length;
    const reservados = lista.filter((p: PosicaoEstoque) => p.status === "reservado").length;
    const taxaOcupacao = total > 0 ? (ocupados / total) * 100 : 0;
    // Ocupacao real por tipo de posicao (E-153): o painel inferia "boxes" como 82% da taxa global
    const taxaPorTipo = (tipo: PosicaoEstoque["tipo"]) => {
      const grupo = lista.filter((p: PosicaoEstoque) => p.tipo === tipo);
      if (grupo.length === 0) return 0;
      const ocupadosGrupo = grupo.filter((p: PosicaoEstoque) => p.status === "ocupado").length;
      return (ocupadosGrupo / grupo.length) * 100;
    };
    const taxaOcupacaoPortaPalete = taxaPorTipo("porta_palete");
    const taxaOcupacaoBox = taxaPorTipo("box");

    return {
      total,
      ocupados,
      livres,
      bloqueados,
      reservados,
      taxaOcupacao,
      taxaOcupacaoPortaPalete,
      taxaOcupacaoBox,
      totalPosicoes: total,
      posicoesOcupadas: ocupados,
      posicoesLivres: livres,
      posicoesBloqueadas: bloqueados,
    };
  }, [posicoes]);

  // Keep getEstatisticas for backward compat but use memoized value
  const getEstatisticas = useCallback(() => estatisticas, [estatisticas]);

  return {
    posicoes,
    loading: isLoading,
    isLoading,
    error,
    refetch,
    createPosicao,
    updatePosicao,
    deletePosicao,
    getEstatisticas,
  };
};
