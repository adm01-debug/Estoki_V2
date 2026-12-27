// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CreateShipmentSchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno, mensagemDeErro, naoEncontrado } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const corpo = await corpoValidado(req, CreateShipmentSchema);
    if (!corpo.ok) return corpo.resposta;

    const { orderId, carrier, trackingNumber } = corpo.data;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // Servidor grava sem sessao: a unidade do envio e a do pedido, senao o banco recusa a linha.
    const { data: pedido, error: erroPedido } = await supabase
      .from("orders")
      .select("id, tenant_id")
      .eq("id", orderId)
      .maybeSingle();
    if (erroPedido) throw erroPedido;
    if (!pedido) return naoEncontrado(req, "Pedido não encontrado");

    const { data: shipment, error } = await supabase
      .from("shipments")
      .insert({
        order_id: orderId,
        tenant_id: pedido.tenant_id,
        carrier,
        tracking_number: trackingNumber,
        status: "created",
        shipped_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    const { error: erroSituacao } = await supabase
      .from("orders")
      .update({
        status: "enviado",
        tracking_number: trackingNumber,
      })
      .eq("id", orderId);
    if (erroSituacao) throw erroSituacao;

    return new Response(JSON.stringify({ shipment }), { headers });
  } catch (error: unknown) {
    return erroInterno(req, mensagemDeErro(error), "create-shipment");
  }
});
