import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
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
import { CarrierLabelSchema } from "../_shared/schemas.ts";

/**
 * Gera o rastreio da etiqueta dentro do próprio envio.
 *
 * Antes gravava em `shipping_labels` (inexistente) e devolvia
 * `label_url: /api/labels/<id>/pdf` — rota que não existe no front, então o
 * usuário sempre caía em 404. Não há tabela de etiquetas: o rastreio pertence a
 * `shipments` (`tracking_number`, `carrier`, `current_status`,
 * `tracking_events`), que é o que a tela de rastreio lê.
 */
type Cliente = any;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, CarrierLabelSchema);
    if (!parsed.ok) return parsed.resposta;
    const { shipment_id, carrier, sender, recipient, packages } = parsed.data as {
      shipment_id: string;
      carrier: string;
      sender: Record<string, unknown>;
      recipient: Record<string, unknown>;
      packages: Record<string, unknown>[];
    };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const { data: envio, error: erroEnvio } = await supabase
      .from("shipments")
      .select("id, tracking_number, carrier, current_status, tracking_events")
      .eq("id", shipment_id)
      .maybeSingle();
    if (erroEnvio) throw erroEnvio;
    if (!envio) return erro(req, 404, CODIGOS.NOT_FOUND, `Envio ${shipment_id} não encontrado.`);

    const trackingCode = envio.tracking_number ||
      `${carrier.toUpperCase().substring(0, 2)}${Date.now()}BR`;
    const agora = new Date().toISOString();
    const eventos = Array.isArray(envio.tracking_events) ? envio.tracking_events : [];

    const { error: erroUpdate } = await supabase
      .from("shipments")
      .update({
        carrier,
        tracking_number: trackingCode,
        current_status: envio.current_status === "delivered"
          ? envio.current_status
          : "label_generated",
        last_tracking_update: agora,
        updated_at: agora,
        tracking_events: [
          ...eventos,
          {
            status: "label_generated",
            carrier,
            tracking_code: trackingCode,
            packages: packages.length,
            sender,
            recipient,
            date: agora,
          },
        ],
      })
      .eq("id", shipment_id);
    if (erroUpdate) throw erroUpdate;

    return new Response(
      JSON.stringify({
        success: true,
        shipment_id,
        carrier,
        tracking_code: trackingCode,
        packages: packages.length,
        status: "label_generated",
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "carrier-label");
  }
});
