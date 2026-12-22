import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Registra o comprovante de entrega (POD) na `comprovantes_entrega`: recebedor,
 * documento, assinatura/foto, coordenadas e desfecho (`entregue`, `recusado`,
 * `parcial`). Antes a funcao so ecoava o payload e nenhum POD era persistido.
 */
const Schema = z.object({
  romaneio_id: z.string().uuid(),
  romaneio_item_id: z.string().uuid().optional(),
  status: z.enum(["entregue", "recusado", "parcial"]).optional(),
  recebedor_nome: z.string().min(1).max(160).optional(),
  recebedor_documento: z.string().max(40).optional(),
  assinatura_url: z.string().url().max(2048).optional(),
  foto_entrega_url: z.string().url().max(2048).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  observacoes: z.string().max(1000).optional(),
  motivo_recusa: z.string().max(500).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const d = parsed.data;
    const status = d.status ?? "entregue";

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const { data: romaneio, error: erroRomaneio } = await supabase
      .from("romaneios")
      .select("id, codigo")
      .eq("id", d.romaneio_id)
      .maybeSingle();
    if (erroRomaneio) throw erroRomaneio;
    if (!romaneio) return erro(req, 404, CODIGOS.NOT_FOUND, "Romaneio nao encontrado.");

    if (d.romaneio_item_id) {
      const { data: item, error: erroItem } = await supabase
        .from("romaneio_itens")
        .select("id, romaneio_id")
        .eq("id", d.romaneio_item_id)
        .maybeSingle();
      if (erroItem) throw erroItem;
      if (!item) return erro(req, 404, CODIGOS.NOT_FOUND, "Item do romaneio nao encontrado.");
      if (item.romaneio_id !== d.romaneio_id) {
        return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Item nao pertence ao romaneio informado.");
      }
    }

    const agora = new Date().toISOString();
    const registro = {
      romaneio_id: d.romaneio_id,
      romaneio_item_id: d.romaneio_item_id ?? null,
      status,
      data_entrega: status === "entregue" || status === "parcial" ? agora : null,
      recebedor_nome: d.recebedor_nome ?? null,
      recebedor_documento: d.recebedor_documento ?? null,
      assinatura_url: d.assinatura_url ?? null,
      foto_entrega_url: d.foto_entrega_url ?? null,
      latitude: d.latitude ?? null,
      longitude: d.longitude ?? null,
      observacoes: d.observacoes ?? null,
      motivo_recusa: status === "recusado" ? d.motivo_recusa ?? d.observacoes ?? null : null,
    };

    const { data: comprovante, error: erroInsert } = await supabase
      .from("comprovantes_entrega")
      .insert(registro)
      .select("id, romaneio_id, romaneio_item_id, status, data_entrega, recebedor_nome")
      .single();
    if (erroInsert) throw erroInsert;

    await supabase.from("audit_log").insert({
      action: "shipping_pod_recorded",
      entity_type: "comprovante_entrega",
      entity_id: comprovante.id,
      entity_label: romaneio.codigo,
      user_id: await usuarioDaSessao(req),
      new_values: { romaneio_id: d.romaneio_id, status },
    });

    return new Response(
      JSON.stringify({ success: true, comprovante }),
      { status: 201, headers },
    );
  } catch (error) {
    return erroInterno(req, error, "shipping-pod");
  }
});
