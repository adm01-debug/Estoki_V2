// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const __raw = await req.json();
    const __v = validateInput(GenericPayloadSchema, __raw);
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    const raw = __raw as { total_weight?: number; total_volume?: number };
    const { order_id, carrier_id, service_type } = __raw;
    if (!order_id || !carrier_id) {
      return new Response(JSON.stringify({ error: "order_id and carrier_id required" }), {
        status: 400,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    const { data: order } = await supabase
      .from("orders")
      // F565: customers/packings nunca existiram no schema; o embed derrubava a edge em
      // toda chamada. Lemos so as colunas que existem em orders (cliente_nome).
      .select("*")
      .eq("id", order_id)
      .single();
    if (!order) {
      return new Response(JSON.stringify({ error: "Order not found" }), {
        status: 404,
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      });
    }

    // F565: o peso/cubagem da etiqueta vem do corpo da chamada (o pedido nao guarda packing).
    const totalWeight = Number((raw as { total_weight?: number }).total_weight) || 0;
    const totalVolume = Number((raw as { total_volume?: number }).total_volume) || 0;
    const trackingNumber = `${carrier_id.substring(0, 3).toUpperCase()}${Date.now()}BR`;
    const labelData = {
      tracking_number: trackingNumber,
      sender: {
        name: "ESTOKI WMS",
        address: "Rua Principal, 100",
        city: "São Paulo",
        state: "SP",
        zip: "01310-100",
      },
      recipient: {
        name: order.cliente_nome,
        address: null,
        city: null,
        state: null,
        zip: null,
      },
      package: {
        weight: totalWeight || 1,
        volume: totalVolume || 0.01,
      },
      service: service_type || "SEDEX",
      barcode: trackingNumber,
    };

    const { data: shipment, error: erroEnvio } = await supabase
      .from("shipments")
      .insert({
        order_id,
        carrier_id,
        tracking_number: trackingNumber,
        service_type: service_type || "SEDEX",
        status: "label_generated",
        current_status: "label_generated",
        label_data: labelData,
        total_weight: totalWeight || null,
        total_volume: totalVolume || null,
      })
      .select()
      .single();

    // F565: o envio so vira "shipped" quando a etiqueta realmente foi gravada; antes o
    // pedido era marcado como enviado mesmo com o INSERT falhando.
    if (!shipment) throw new Error("Etiqueta nao gravada em shipments");

    const { error: erroPedido } = await supabase
      .from("orders")
      .update({
        status: "shipped",
        shipment_id: shipment.id,
        tracking_number: trackingNumber,
      })
      .eq("id", order_id);
    if (erroPedido) throw erroPedido;

    return new Response(
      JSON.stringify({ success: true, tracking_number: trackingNumber, label: labelData }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    return new Response(JSON.stringify({ error: mensagemDeErro(error) }), {
      status: 500,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
