import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";

export interface CountItem {
  sku: string;
  expected: number;
  counted: number;
  variance: number;
}

export interface ContagemPorSku {
  quantidade_sistema: number | null;
  quantidade_contada: number | null;
  produto: { sku: string | null } | null;
  lote?: { eh_teste: boolean } | null;
}

/**
 * Soma todas as contagens de cada SKU: cada linha de inventario_contagens e uma
 * posicao contada, nao um SKU. Linhas sem produto ficam fora porque poluiriam a
 * acuracidade com um SKU inexistente.
 */
export function agregarContagensPorSku(linhas: readonly ContagemPorSku[]): CountItem[] {
  const porSku = new Map<string, CountItem>();

  for (const linha of linhas) {
    const sku = linha.produto?.sku;
    if (!sku) continue;

    const item = porSku.get(sku) ?? { sku, expected: 0, counted: 0, variance: 0 };
    item.expected += linha.quantidade_sistema ?? 0;
    item.counted += linha.quantidade_contada ?? 0;
    item.variance = item.counted - item.expected;
    porSku.set(sku, item);
  }

  return Array.from(porSku.values());
}

// A lista da tela diz "contagens das ultimas 24 horas": o filtro precisa existir na query,
// senao a frase e falsa e o numero de itens so cresce com o historico inteiro.
const JANELA_CONTAGEM_MS = 24 * 60 * 60 * 1000;

async function fetchContagens(): Promise<CountItem[]> {
  const desde = new Date(Date.now() - JANELA_CONTAGEM_MS).toISOString();
  // O acuracidade e uma media: contar so as 500 primeiras contagens do dia distorce o numero,
  // e justamente as contagens mais antigas da janela ficavam de fora.
  const { linhas } = await buscarPaginado((de, ate) =>
    supabase
      .from("inventario_contagens")
      .select("quantidade_sistema, quantidade_contada, produto:produtos(sku), lote:lotes(eh_teste)")
      .not("quantidade_contada", "is", null)
      .gte("data_contagem", desde)
      .order("data_contagem", { ascending: false })
      .order("id")
      .range(de, ate)
  );

  // E314: contagem de lote de prova fica fora da acuracidade; contagem sem lote segue contando.
  return agregarContagensPorSku(linhas.filter((l) => !l.lote?.eh_teste));
}

export function useInventoryCount() {
  const queryClient = useQueryClient();
  const {
    data: items = [],
    isLoading,
    isError,
    refetch,
    dataUpdatedAt,
  } = useQuery({
    queryKey: ["inventory-count-items"],
    queryFn: fetchContagens,
    staleTime: 1000 * 60 * 5,
  });

  const totalVariance = useMemo(() => items.reduce((acc, i) => acc + i.variance, 0), [items]);

  const accuracy = useMemo(() => {
    const total = items.reduce((acc, i) => acc + i.expected, 0);
    const matched = items.filter((i) => i.variance === 0).reduce((acc, i) => acc + i.expected, 0);
    return total > 0 ? (matched / total) * 100 : 0;
  }, [items]);

  return {
    items,
    getTotalVariance: () => totalVariance,
    getAccuracy: () => accuracy,
    // Sessão completa quando existe contagem e nenhum item ficou divergente.
    isComplete: items.length > 0 && totalVariance === 0,
    // "Última atualização" era inventada com new Date(): passa a ser o instante em que a
    // contagem foi realmente lida do banco (null antes da primeira leitura).
    dataUpdatedAt: dataUpdatedAt > 0 ? new Date(dataUpdatedAt) : null,
    isLoading,
    isError,
    refetch,
    // Descarta o cache de contagens: a próxima leitura volta ao banco.
    clear: () => {
      void queryClient.invalidateQueries({ queryKey: ["inventory-count-items"] });
    },
  };
}
