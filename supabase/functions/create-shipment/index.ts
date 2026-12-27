// F235 item 5: esta edge gravava em `shipments.order_id/status/shipped_at` e `orders.tracking_number`,
// colunas que nao existem no banco. Agora grava no schema real (migration 20270105240000):
// a remessa fica presa a parada do romaneio pelo lote do pedido, e `transportadora`/`rastreio`
// sao os nomes em portugues que a tela le. Os triggers espelham `carrier`/`tracking_number` e
// atualizam o pedido.
//
// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 - o std novo sobe servidor de verdade e quebra o harness de contract test.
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
      .select("id, tenant_id, status")
      .eq("id", orderId)
      .maybeSingle();
    if (erroPedido) throw erroPedido;
    if (!pedido) return naoEncontrado(req, "Pedido n\u00e3o encontrado");

    // A parada do romaneio e o que amarra a remessa ao lote do pedido. Sem parada a remessa ainda
    // pode ser criada (entrega sem romaneio), mas ai a tela de romaneio nao a encontra.
    const { data: romaneioItemId, error: erroParada } = await supabase
      .rpc("fn_romaneio_item_do_pedido", { p_order_id: orderId });
    if (erroParada) throw erroParada;

    const { data: shipment, error } = await supabase
      .from("shipments")
      .insert({
        order_id: orderId,
        romaneio_item_id: romaneioItemId ?? null,
        tenant_id: pedido.tenant_id,
        carrier,
        transportadora: carrier,
        tracking_number: trackingNumber,
        rastreio: trackingNumber,
        status: "created",
        shipped_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) throw error;

    // `shipping-label` tambem marcava o pedido. Aqui o pedido so vira `enviado` quando ja estava
    // para sair: cancelado nao volta para a fila por causa de uma remessa.
    if (pedido.status !== "cancelado") {
      const { error: erroSituacao } = await supabase
        .from("orders")
        .update({ status: "enviado" })
        .eq("id", orderId);
      if (erroSituacao) throw erroSituacao;
    }

    return new Response(JSON.stringify({ shipment }), { headers });
  } catch (error: unknown) {
    return erroInterno(req, mensagemDeErro(error), "create-shipment");
  }
});