import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";

/**
 * Hook para rotação de estoque LIFO (Last-In, First-Out).
 * Prioriza a saída de itens que entraram por último no estoque.
 */
export function useLIFO(produtoId?: string) {
  return useQuery({
    queryKey: ["lifo", produtoId],
    queryFn: async () => {
      // Lote acima do teto sumia da rotacao LIFO: o ultimo a entrar e justamente o primeiro da lista.
      const { linhas } = await buscarPaginado((de, ate) => {
        let query = supabase
          .from("lotes")
          .select(
            `
          id,
          numero_lote,
          data_recebimento,
          quantidade_atual,
          produto:produtos(nome, sku)
        `
          )
          .eq("eh_teste", false)
          .gt("quantidade_atual", 0)
          .order("data_recebimento", { ascending: false })
          .order("id")
          .range(de, ate);

        if (produtoId) {
          query = query.eq("produto_id", produtoId);
        }
        return query;
      });

      return linhas;
    },
  });
}
