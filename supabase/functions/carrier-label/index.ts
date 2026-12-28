// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirPapel } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
  naoImplementado,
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
 *
 * O que a função NÃO faz é emitir a etiqueta: antes ela gravava um
 * `tracking_number` montado aqui (`<SIGLA><timestamp>BR`) e devolvia
 * `status: "label_generated"`, como se a transportadora tivesse aceitado o envio.
 * Codigo de rastreio nasce na transportadora — etiqueta só existe com a API dela.
 */
type Cliente = any;

/** Emissão real de etiqueta (rastreio + PDF junto à transportadora). */
const PROVEDOR_ETIQUETA = Deno.env.get("CARRIER_LABEL_API_URL") ?? "";
const FALTA_ETIQUETA =
  "integrar a API de etiquetas da transportadora (CARRIER_LABEL_API_URL) para emitir rastreio real";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // Mesma regra da RLS `shipments_update_tenant`: qualquer papel, no tenant do envio.
  const aut = await exigirPapel(req, ["operador", "supervisor", "admin"]);
  if (aut instanceof Response) return aut;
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

    let busca = supabase
      .from("shipments")
      .select("id, tracking_number, carrier, current_status, tracking_events")
      .eq("id", shipment_id);
    // service_role ignora RLS: envio de outro tenant responde 404 e nao chega ao UPDATE.
    if (aut.tenantId) busca = busca.eq("tenant_id", aut.tenantId);
    const { data: envio, error: erroEnvio } = await busca.maybeSingle();
    if (erroEnvio) throw erroEnvio;
    if (!envio) return erro(req, 404, CODIGOS.NOT_FOUND, `Envio ${shipment_id} não encontrado.`);

    // Sem tracking real da transportadora, a unica saida seria inventar o codigo (`<SIGLA><ts>BR`),
    // que e o que a funcao fazia. Etiqueta so nasce na transportadora: 501 ate a API existir.
    if (!envio.tracking_number && !PROVEDOR_ETIQUETA) {
      return naoImplementado(
        req,
        `Emissao de etiqueta ${carrier} indisponivel: sem integracao com a transportadora.`,
        FALTA_ETIQUETA,
      );
    }
    const trackingCode = envio.tracking_number;
    if (!trackingCode) {
      return erro(
        req,
        409,
        CODIGOS.DEPENDENCY_ERROR,
        `Envio ${shipment_id} ainda nao tem codigo de rastreio da transportadora.`,
      );
    }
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
