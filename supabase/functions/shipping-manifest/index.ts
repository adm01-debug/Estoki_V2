// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { ShippingManifestSchema } from "../_shared/schemas.ts";

/**
 * Fecha um manifesto de coleta agrupando `shipments`.
 *
 * Antes gravava em `shipping_manifests` (inexistente) e lia colunas que
 * `shipments` não tem (`total_weight`, `manifest_id`, `order→customers`): o
 * insert estourava e a função devolvia 500 em toda chamada. Não existe tabela
 * de manifesto; o registro canônico é o próprio envio — cada `shipments` passa
 * para `manifested` com o mesmo número de manifesto em `tracking_events`.
 */
type Cliente = any;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, ShippingManifestSchema);
    if (!parsed.ok) return parsed.resposta;
    const { shipment_ids, carrier_id, vehicle_plate, driver_name, manifest_date } = parsed.data as {
      shipment_ids: string[];
      carrier_id?: string;
      vehicle_plate?: string;
      driver_name?: string;
      manifest_date?: string;
    };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const { data: envios, error: erroEnvios } = await supabase
      .from("shipments")
      .select("id, tracking_number, carrier, current_status, tracking_events")
      .in("id", shipment_ids);
    if (erroEnvios) throw erroEnvios;
    if (!envios?.length) {
      return erro(req, 404, CODIGOS.NOT_FOUND, "Nenhum envio encontrado para os IDs informados.");
    }

    const manifestNumber = `MAN-${new Date().toISOString().slice(0, 10).replace(/-/g, "")}-${
      Math.random()
        .toString(36)
        .slice(2, 8)
        .toUpperCase()
    }`;
    const agora = new Date().toISOString();
    const dataManifesto = manifest_date ?? agora;

    const atualizados: Record<string, unknown>[] = [];
    for (const envio of envios as Cliente[]) {
      const eventos = Array.isArray(envio.tracking_events) ? envio.tracking_events : [];
      const { error: erroUpdate } = await supabase
        .from("shipments")
        .update({
          current_status: "manifested",
          last_tracking_update: agora,
          updated_at: agora,
          tracking_events: [
            ...eventos,
            {
              status: "manifested",
              manifest: manifestNumber,
              carrier_id: carrier_id ?? envio.carrier ?? null,
              vehicle_plate: vehicle_plate ?? null,
              driver_name: driver_name ?? null,
              date: dataManifesto,
            },
          ],
        })
        .eq("id", envio.id);
      if (erroUpdate) throw erroUpdate;

      atualizados.push({
        id: envio.id,
        tracking_number: envio.tracking_number,
        status_anterior: envio.current_status,
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        manifest_number: manifestNumber,
        manifest_date: dataManifesto,
        vehicle_plate: vehicle_plate ?? null,
        driver_name: driver_name ?? null,
        shipments: atualizados,
        total: atualizados.length,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "shipping-manifest");
  }
});
