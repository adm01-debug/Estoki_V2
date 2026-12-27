// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  corpoValidado,
  erroInterno,
  metodoNaoPermitido,
  naoEncontrado,
  semValidacao,
} from "../_shared/envelope.ts";
import { CancelOrderSchema } from "../_shared/schemas.ts";

/**
 * Cancela um pedido em `orders` respeitando o fluxo de status do kanban
 * (`src/lib/schemas/pedidoFormSchema.ts`, TRANSICOES_PEDIDO): `enviado` e
 * `cancelado` são finais.
 * Antes operava em `sales_orders`, que não existe no banco de produção.
 */
const FINAIS = new Set(["enviado", "cancelado"]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // Mesma regra da RLS de `orders` (escrita so admin/supervisor); service_role a ignora.
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, CancelOrderSchema);
    if (!parsed.ok) return parsed.resposta;
    const { orderId, reason } = parsed.data as { orderId: string; reason?: string };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    let busca = supabase
      .from("orders")
      .select("id, codigo, status, cliente_nome")
      .eq("id", orderId);
    // Pedido de outro tenant responde 404: o UPDATE abaixo so roda depois desta leitura.
    if (aut.tenantId) busca = busca.eq("tenant_id", aut.tenantId);
    const { data: pedido, error: erroBusca } = await busca.maybeSingle();
    if (erroBusca) throw erroBusca;
    if (!pedido) return naoEncontrado(req, `Pedido ${orderId} não encontrado.`);

    const statusAtual = pedido.status as string | null;
    if (statusAtual && FINAIS.has(statusAtual)) {
      return semValidacao(
        req,
        {
          status_atual: [statusAtual],
          status_permitidos: ["pendente", "em_separacao", "embalagem", "aguardando_transporte"],
        },
        `Pedido ${pedido.codigo ?? orderId} está "${statusAtual}" e não pode mais ser cancelado.`,
      );
    }

    const autor = aut.userId;
    const { error: erroUpdate } = await supabase
      .from("orders")
      .update({
        status: "cancelado",
        observacoes: reason
          ? `${pedido.codigo ?? ""} cancelado por ${autor ?? "sistema"}: ${reason}`.trim()
          : undefined,
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId);
    if (erroUpdate) throw erroUpdate;

    return new Response(
      JSON.stringify({
        success: true,
        cancelled: true,
        orderId,
        codigo: pedido.codigo,
        status_anterior: statusAtual,
        status_atual: "cancelado",
        cancelado_por: autor,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "cancel-order");
  }
});
