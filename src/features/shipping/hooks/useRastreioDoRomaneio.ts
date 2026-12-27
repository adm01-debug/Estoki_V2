import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

// F235 item 3: transportadora e rastreio das paradas do romaneio.
// A remessa chega pelo aviso `pedido.despachado` do Loggi (migration 20270105230000), que grava
// `shipments` com o `remessa_id` em `label_data` e liga `orders.shipment_id`. O romaneio chega ao
// pedido pelo lote: `romaneio_itens.lote_id` -> `lotes.pedido_compra` = `orders.codigo`.
// `shipments.order_id` nao esta nos tipos gerados: as colunas sao lidas por nome.
export type RastreioDoLote = { transportadora: string | null; rastreio: string | null };

const LOTE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type ItemComLote = { lote_id?: string | null };

export function useRastreioDoRomaneio(
  itens: readonly ItemComLote[] | undefined,
  romaneioId: string | null | undefined
) {
  const loteIds = [
    ...new Set(
      (itens ?? [])
        .map((item) => item.lote_id)
        .filter((valor): valor is string => Boolean(valor && LOTE.test(valor)))
    ),
  ].sort();

  const query = useQuery({
    queryKey: ["romaneio-rastreio", romaneioId, loteIds.join(",")],
    enabled: loteIds.length > 0,
    queryFn: async (): Promise<Record<string, RastreioDoLote>> => {
      const { data: lotes, error: erroLote } = await supabase
        .from("lotes")
        .select("id, pedido_compra")
        .in("id", loteIds);
      if (erroLote) throw erroLote;

      const pedidoPorLote = new Map<string, string>();
      for (const lote of (lotes ?? []) as { id: string; pedido_compra: string | null }[]) {
        if (lote.pedido_compra) pedidoPorLote.set(lote.id, lote.pedido_compra);
      }
      const codigos = [...new Set([...pedidoPorLote.values()])];
      if (codigos.length === 0) return {};

      const { data: pedidos, error: erroPedido } = await supabase
        .from("orders")
        .select("codigo, shipment_id")
        .in("codigo", codigos);
      if (erroPedido) throw erroPedido;

      const remessaPorCodigo = new Map<string, string>();
      for (const pedido of (pedidos ?? []) as { codigo: string; shipment_id: string | null }[]) {
        if (pedido.shipment_id) remessaPorCodigo.set(pedido.codigo, pedido.shipment_id);
      }
      const remessas = [...new Set([...remessaPorCodigo.values()])];
      if (remessas.length === 0) return {};

      const { data: envios, error: erroEnvio } = await supabase
        .from("shipments")
        .select("id, carrier, tracking_number")
        .in("id", remessas);
      if (erroEnvio) throw erroEnvio;

      const envioPorId = new Map(
        (
          (envios ?? []) as { id: string; carrier: string | null; tracking_number: string | null }[]
        ).map((envio) => [envio.id, envio])
      );

      const saida: Record<string, RastreioDoLote> = {};
      for (const [loteId, codigo] of pedidoPorLote) {
        const remessa = remessaPorCodigo.get(codigo);
        const envio = remessa ? envioPorId.get(remessa) : undefined;
        if (envio) {
          saida[loteId] = { transportadora: envio.carrier, rastreio: envio.tracking_number };
        }
      }
      return saida;
    },
  });

  const { refetch } = query;
  useEffect(() => {
    if (!romaneioId) return;
    const canal = supabase
      .channel(`romaneio-rastreio-${romaneioId}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "shipments" }, () => {
        void refetch();
      })
      .subscribe();
    return () => {
      void supabase.removeChannel(canal);
    };
  }, [romaneioId, refetch]);

  return query.data ?? {};
}
