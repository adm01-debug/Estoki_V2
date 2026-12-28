import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { movimentacaoService } from "@/services/movimentacaoService";
import type { Movimentacao, MovimentacaoInput, TipoMovimentacao } from "@/types/movimentacao";
import { useTenantAtualId } from "@/contexts/TenantContext";
import { filtroRealtimePorTenant } from "@/lib/realtime";

export function useMovimentacoes(options?: {
  enableRealtime?: boolean;
  pageSize?: number;
  dataInicio?: Date;
  dataFim?: Date;
}) {
  // F241: o canal entrega toda linha que passe na RLS. `tenantAtual` nasce null e so resolve
  // depois da RPC, entao assinar antes abriria canal sem filtro que nao seria recriado.
  const tenantId = useTenantAtualId();
  const filtroTenant = filtroRealtimePorTenant(tenantId);
  const { pageSize: pageSizeConfig, dataInicio, dataFim } = options ?? {};
  const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  const { user } = useAuth();
  const subscriptionRef = useRef<any>(null);

  const requestIdRef = useRef(0);
  // F379: o hook so pedia a pagina 1 (50 linhas). O historico de rastreamento e
  // append-only: o que passasse da 50a movimentacao ficava inacessivel na tela.
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [temMais, setTemMais] = useState(false);
  const paginaSize = pageSizeConfig ?? 50;

  const fetchMovimentacoes = useCallback(
    async (page = 1, pageSize = pageSizeConfig ?? 50) => {
      const requestId = ++requestIdRef.current;
      try {
        setLoading(true);
        setError(null);

        const result = await movimentacaoService.getAll({ page, pageSize, dataInicio, dataFim });
        if (requestId !== requestIdRef.current) return;
        setMovimentacoes(result.data);
        setPaginaAtual(page);
        setTemMais(result.data.length === pageSize);
      } catch (err) {
        if (requestId !== requestIdRef.current) return;
        const message = err instanceof Error ? err.message : "Erro ao buscar movimentações";
        setError(message);
      } finally {
        if (requestId === requestIdRef.current) setLoading(false);
      }
    },
    [pageSizeConfig, dataInicio, dataFim]
  );

  const carregarMais = useCallback(async () => {
    if (carregandoMais || !temMais) return;
    const requestId = requestIdRef.current;
    setCarregandoMais(true);
    try {
      const proxima = paginaAtual + 1;
      const result = await movimentacaoService.getAll({
        page: proxima,
        pageSize: paginaSize,
        dataInicio,
        dataFim,
      });
      if (requestId !== requestIdRef.current) return;
      setMovimentacoes((anteriores) => {
        const vistos = new Set(anteriores.map((m) => m.id));
        return [...anteriores, ...result.data.filter((m) => !vistos.has(m.id))];
      });
      setPaginaAtual(proxima);
      setTemMais(result.data.length === paginaSize);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;
      const message = err instanceof Error ? err.message : "Erro ao buscar movimentações";
      setError(message);
    } finally {
      setCarregandoMais(false);
    }
  }, [carregandoMais, temMais, paginaAtual, paginaSize, dataInicio, dataFim]);

  useEffect(() => {
    fetchMovimentacoes();
  }, [fetchMovimentacoes]);

  useEffect(() => {
    if (!tenantId) return; // sem tenant nao assina: evita canal sem filtro (F241)
    if (!options?.enableRealtime) return;

    if (subscriptionRef.current) {
      supabase.removeChannel(subscriptionRef.current);
      subscriptionRef.current = null;
    }

    subscriptionRef.current = supabase
      .channel(`movements-changes-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "rastreamento_historico", ...filtroTenant },
        () => {
          fetchMovimentacoes();
        }
      )
      .subscribe();

    return () => {
      if (subscriptionRef.current) {
        supabase.removeChannel(subscriptionRef.current);
        subscriptionRef.current = null;
      }
    };
  }, [options?.enableRealtime, fetchMovimentacoes, filtroTenant]);

  const registrarMovimentacao = async (input: MovimentacaoInput): Promise<boolean> => {
    try {
      if (!user?.id) {
        toast({ title: "Erro", description: "Usuário não autenticado", variant: "destructive" });
        return false;
      }

      const resultado = await movimentacaoService.registrar({ ...input, operador_id: user.id });

      toast({
        title: resultado?.offline ? "Movimentação na fila" : "Movimentação registrada",
        description: resultado?.offline
          ? `${input.tipo}: ${input.quantidade} unidades — será enviada quando a conexão voltar`
          : `${input.tipo}: ${input.quantidade} unidades`,
      });

      return true;
    } catch (err) {
      // O erro da RPC e um objeto simples, nao um Error: sem isto "Saldo insuficiente" se perde.
      const message = (err as { message?: string })?.message || "Erro ao registrar movimentação";
      toast({ title: "Erro", description: message, variant: "destructive" });
      return false;
    }
  };

  const transferir = async (
    loteId: string,
    fromPosicaoId: string,
    toPosicaoId: string,
    quantidade: number,
    descricao?: string
  ): Promise<boolean> => {
    return registrarMovimentacao({
      tipo: "transferencia",
      lote_id: loteId,
      from_posicao_id: fromPosicaoId,
      to_posicao_id: toPosicaoId,
      quantidade,
      descricao: descricao || "Transferência interna de estoque",
    });
  };

  const registrarEntrada = async (
    produtoId: string,
    quantidade: number,
    toPosicaoId?: string,
    loteId?: string,
    descricao?: string
  ): Promise<boolean> => {
    return registrarMovimentacao({
      tipo: "recebimento_nf",
      produto_id: produtoId,
      lote_id: loteId,
      quantidade,
      to_posicao_id: toPosicaoId,
      descricao: descricao || "Entrada de material",
    });
  };

  const registrarSaida = async (
    produtoId: string,
    quantidade: number,
    localizacao: string,
    tipo: "saida_transporte" | "separacao" = "saida_transporte",
    loteId?: string,
    descricao?: string
  ): Promise<boolean> => {
    return registrarMovimentacao({
      tipo,
      produto_id: produtoId,
      lote_id: loteId,
      quantidade,
      localizacao,
      descricao: descricao || "Saída de material",
    });
  };

  const ajustarEstoque = async (
    produtoId: string,
    quantidade: number,
    localizacao: string,
    descricao: string
  ): Promise<boolean> => {
    return registrarMovimentacao({
      tipo: "ajuste_estoque",
      produto_id: produtoId,
      quantidade,
      localizacao,
      descricao,
    });
  };

  return {
    movimentacoes,
    loading,
    error,
    refetch: fetchMovimentacoes,
    carregarMais,
    carregandoMais,
    temMais,
    registrarMovimentacao,
    transferir,
    registrarEntrada,
    registrarSaida,
    ajustarEstoque,
    getMovimentacoesPorProduto: movimentacaoService.getByProduto,
    getMovimentacoesPorLote: movimentacaoService.getByLote,
  };
}
