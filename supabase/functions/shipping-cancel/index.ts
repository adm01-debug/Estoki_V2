import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Cancela um embarque: marca `shipments.current_status = cancelado`, registra o
 * evento no historico do rastreio para o cliente ver o motivo, e grava auditoria.
 * Antes so ecoava o payload e o embarque continuava ativo.
 */
const Schema = z
  .object({
    shipment_id: z.string().uuid().optional(),
    tracking_code: z.string().min(3).max(80).optional(),
    tracking_number: z.string().min(3).max(80).optional(),
    reason: z.string().min(1).max(500).optional(),
    motivo: z.string().min(1).max(500).optional(),
  })
  .refine((v) => v.shipment_id || v.tracking_code || v.tracking_number, {
    message: "Informe shipment_id, tracking_code ou tracking_number.",
  });

const STATUS_ENCERRADOS = new Set(["entregue", "cancelado", "cancelada"]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const codigo = parsed.data.tracking_code ?? parsed.data.tracking_number;
    const motivo = parsed.data.reason ?? parsed.data.motivo ?? "Cancelado pelo operador";

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    let consulta = supabase
      .from("shipments")
      .select("id, tracking_number, carrier, current_status, tracking_events")
      .limit(1);
    consulta = parsed.data.shipment_id
      ? consulta.eq("id", parsed.data.shipment_id)
      : consulta.eq("tracking_number", codigo!);
    const { data: linhas, error: erroBusca } = await consulta;
    if (erroBusca) throw erroBusca;
    const shipment = (linhas ?? [])[0] as
      | { id: string; tracking_number: string | null; carrier: string | null; current_status: string | null; tracking_events: unknown }
      | undefined;
    if (!shipment) {
      return erro(req, 404, CODIGOS.NOT_FOUND, "Embarque nao encontrado.");
    }
    if (shipment.current_status && STATUS_ENCERRADOS.has(shipment.current_status)) {
      return erro(req, 409, CODIGOS.CONFLICT, `Embarque ja esta ${shipment.current_status}.`);
    }

    const agora = new Date().toISOString();
    const anteriores = Array.isArray(shipment.tracking_events)
      ? shipment.tracking_events
      : shipment.tracking_events
      ? [shipment.tracking_events]
      : [];
    const evento = {
      status: "cancelado",
      descricao: motivo,
      data: agora,
      origem: "shipping-cancel",
    };

    const { error: erroUpdate } = await supabase
      .from("shipments")
      .update({
        current_status: "cancelado",
        last_tracking_update: agora,
        tracking_events: [...anteriores, evento],
        updated_at: agora,
      })
      .eq("id", shipment.id);
    if (erroUpdate) throw erroUpdate;

    const autor = await usuarioDaSessao(req);
    await supabase.from("audit_log").insert({
      action: "shipment_cancelled",
      entity_type: "shipment",
      entity_id: shipment.id,
      entity_label: shipment.tracking_number,
      user_id: autor,
      old_values: { current_status: shipment.current_status },
      new_values: { current_status: "cancelado", motivo },
    });

    return new Response(
      JSON.stringify({
        success: true,
        shipment_id: shipment.id,
        tracking_number: shipment.tracking_number,
        carrier: shipment.carrier,
        status_anterior: shipment.current_status,
        status: "cancelado",
        motivo,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "shipping-cancel");
  }
});
