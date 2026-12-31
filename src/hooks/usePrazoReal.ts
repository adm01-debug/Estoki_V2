import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { prazoRealPorFornecedor } from "@/lib/prazoReal";
import { buscarPaginado } from "@/lib/supabasePaginacao";

const CINCO_MIN = 1000 * 60 * 5;

/** A chave fica sob `compras/pedidos` para recalcular quando uma compra muda de status. */
export function usePrazoReal() {
  return useQuery({
    queryKey: ["compras", "pedidos", "prazo-real"],
    queryFn: async () => {
      const { linhas } = await buscarPaginado((de, ate) =>
        supabase
          .from("purchase_orders")
          .select("supplier_id, created_at, updated_at")
          .eq("status", "received")
          .order("id")
          .range(de, ate)
      );
      return prazoRealPorFornecedor(linhas);
    },
    staleTime: CINCO_MIN,
    gcTime: CINCO_MIN * 2,
  });
}
