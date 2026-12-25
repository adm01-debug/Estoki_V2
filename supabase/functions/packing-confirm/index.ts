import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const Schema = z.object({
  order_id: z.string().uuid("Pedido inválido"),
  peso_kg: z.number().nonnegative().optional(),
  volumes: z.number().int().positive().optional(),
  observacoes: z.string().max(500).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  if (!aut.userId || !aut.tenantId) {
    return erro(req, 403, CODIGOS.FORBIDDEN, "Confirmar embalagem exige usuário com tenant.");
  }

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const { order_id, peso_kg, volumes, observacoes } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const { data: pedido, error: erroPedido } = await supabase
      .from("orders")
      .select("id, codigo, status")
      .eq("id", order_id)
      .eq("tenant_id", aut.tenantId)
      .maybeSingle();
    if (erroPedido) throw erroPedido;
    if (!pedido) return erro(req, 404, CODIGOS.NOT_FOUND, `Pedido ${order_id} não encontrado.`);
    if (pedido.status !== "embalagem") {
      return erro(
        req,
        422,
        CODIGOS.VALIDATION_ERROR,
        `Pedido ${pedido.codigo} está ${pedido.status}; só dá para confirmar embalagem do que está em embalagem.`,
      );
    }

    const agora = new Date().toISOString();
    const { error: erroUpdate } = await supabase
      .from("orders")
      .update({ status: "aguardando_transporte", updated_at: agora })
      .eq("id", order_id)
      .eq("tenant_id", aut.tenantId);
    if (erroUpdate) throw erroUpdate;

    await supabase.from("audit_log").insert({
      tenant_id: aut.tenantId,
      action: "packing_confirmed",
      entity_type: "order",
      entity_id: order_id,
      entity_label: pedido.codigo,
      user_id: aut.userId,
      old_values: { status: "embalagem" },
      new_values: {
        status: "aguardando_transporte",
        peso_kg: peso_kg ?? null,
        volumes: volumes ?? null,
        observacoes: observacoes ?? null,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        pedido: { id: pedido.id, codigo: pedido.codigo, status: "aguardando_transporte" },
        peso_kg: peso_kg ?? null,
        volumes: volumes ?? null,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "packing-confirm");
  }
});
