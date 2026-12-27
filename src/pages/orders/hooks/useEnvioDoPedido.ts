import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// F235 item 3: transportadora e rastreio na tela do pedido.
// A remessa e gravada pelo tratador de `pedido.despachado` do Loggi (migration 20270105230000).
// `shipments.order_id` nao esta nos tipos gerados, entao a query usa o tipo minimo necessario.
export type EnvioDoPedido = {
  id: string;
  tracking_number: string | null;
  carrier: string | null;
  current_status: string | null;
  last_tracking_update: string | null;
};

const COLUNAS = "id, tracking_number, carrier, current_status, last_tracking_update";

export function useEnvioDoPedido(pedidoId: string | null | undefined) {
  return useQuery({
    queryKey: ["pedido-envio", pedidoId],
    enabled: Boolean(pedidoId),
    queryFn: async (): Promise<EnvioDoPedido | null> => {
      const { data, error } = await supabase
        .from("shipments")
        .select(COLUNAS)
        .eq("order_id", pedidoId as string)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return (data as EnvioDoPedido | null) ?? null;
    },
  });
}
