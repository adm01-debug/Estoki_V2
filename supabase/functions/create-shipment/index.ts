// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CreateShipmentSchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno, mensagemDeErro } from "../_shared/envelope.ts";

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

    const { data: shipment, error } = await supabase
      .from("shipments")
      .insert({
        order_id: orderId,
        carrier,
        tracking_number: trackingNumber,
        status: "created",
        current_status: "created",
        shipped_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    // F565: shipment_id fechava o ciclo na tabela de pedidos; sem ele o pedido enviado
    // nao sabia qual envio era o seu.
    const { error: erroPedido } = await supabase
      .from("orders")
      .update({
        status: "shipped",
        shipment_id: shipment.id,
        tracking_number: trackingNumber,
      })
      .eq("id", orderId);
    if (erroPedido) throw erroPedido;

    return new Response(JSON.stringify({ shipment }), { headers });
  } catch (error: unknown) {
    return erroInterno(req, mensagemDeErro(error), "create-shipment");
  }
});
