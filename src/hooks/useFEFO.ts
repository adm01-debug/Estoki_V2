import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  diasParaVencer,
  estrategiaDeConsumo,
  loteSugerido,
  ordenarLotesParaConsumo,
  type EstrategiaConsumo,
} from "@/lib/sugestaoLote";

export interface LoteEmRotacao {
  id: string;
  numero_lote: string;
  data_validade: string | null;
  data_recebimento: string | null;
  quantidade_atual: number;
  produto_id: string;
}

/**
 * Rotacao de estoque de um produto (FEFO quando o lote tem validade, FIFO quando nao).
 * Devolve os lotes na ordem de consumo e qual deve sair primeiro.
 */
export function useFEFO(produtoId?: string, estrategia?: EstrategiaConsumo) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["lotes-rotacao", produtoId],
    enabled: Boolean(produtoId),
    queryFn: async () => {
      const { data, error } = await supabase
        .from("lotes")
        .select("id, numero_lote, data_validade, data_recebimento, quantidade_atual, produto_id")
        .eq("produto_id", produtoId!)
        .gt("quantidade_atual", 0)
        .order("data_validade", { ascending: true, nullsFirst: false })
        .limit(500);
      if (error) throw error;
      return (data ?? []) as LoteEmRotacao[];
    },
  });

  const lotes = data ?? [];
  const sugerido = loteSugerido(lotes, estrategia);

  return {
    isLoading,
    error,
    estrategia: estrategia ?? estrategiaDeConsumo(lotes),
    lotesOrdenados: ordenarLotesParaConsumo(lotes, estrategia),
    sugerido,
    diasParaVencerSugerido: diasParaVencer(sugerido?.data_validade ?? null),
  };
}
