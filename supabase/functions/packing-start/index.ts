// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { PackingStartSchema } from "../_shared/schemas.ts";

/**
 * Inicia a embalagem de um pedido já separado.
 *
 * Antes gravava em `packings` (inexistente), com status `packing`/`packing_id`
 * em `orders` — o status válido no kanban é `embalagem`
 * (`src/lib/schemas/pedidoFormSchema.ts:33`). Agora o controle é a própria
 * transição de status do pedido + `audit_log`, e o retorno traz o código de
 * embalagem usado na etiqueta.
 */
type Cliente = any;

const STATUS_PERMITIDOS = ["em_separacao", "pendente"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);
  // Usa service_role: o papel e o tenant vêm da sessão e filtram toda leitura/escrita,
  // como em generate-pick-list (a RLS de orders só deixa admin/supervisor escrever).
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  if (!aut.userId || !aut.tenantId) {
    return erro(req, 403, CODIGOS.FORBIDDEN, "Iniciar embalagem exige um usuário com tenant.");
  }
  const tenantId = aut.tenantId;

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, PackingStartSchema);
    if (!parsed.ok) return parsed.resposta;
    const { order_id, packer_id, station_id } = parsed.data as {
      order_id: string;
      packer_id?: string;
      station_id?: string;
    };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = aut.userId ?? packer_id ?? null;

    const { data: pedido, error: erroPedido } = await supabase
      .from("orders")
      .select("id, codigo, status, cliente_nome")
      .eq("id", order_id)
      .eq("tenant_id", tenantId)
      .maybeSingle();
    if (erroPedido) throw erroPedido;
    if (!pedido) return erro(req, 404, CODIGOS.NOT_FOUND, `Pedido ${order_id} não encontrado.`);
    if (
      pedido.status === "embalagem" || pedido.status === "aguardando_transporte" ||
      pedido.status === "enviado"
    ) {
      return erro(
        req,
        422,
        CODIGOS.VALIDATION_ERROR,
        `Pedido ${pedido.codigo} já está em ${pedido.status}.`,
      );
    }
    if (!STATUS_PERMITIDOS.includes(pedido.status)) {
      return erro(
        req,
        422,
        CODIGOS.VALIDATION_ERROR,
        `Pedido ${pedido.codigo} está ${pedido.status}; só dá para embalar após a separação.`,
      );
    }

    const { data: itens, error: erroItens } = await supabase
      .from("order_items")
      .select("id, produto_id, quantidade, quantidade_atendida")
      .eq("order_id", order_id)
      .eq("tenant_id", tenantId);
    if (erroItens) throw erroItens;

    const separado = (itens ?? []).reduce(
      (acc: number, i: Cliente) => acc + Number(i.quantidade_atendida ?? 0),
      0,
    );
    const pedido_total = (itens ?? []).reduce(
      (acc: number, i: Cliente) => acc + Number(i.quantidade ?? 0),
      0,
    );

    if (pedido_total > 0 && separado < pedido_total) {
      return erro(
        req,
        422,
        CODIGOS.VALIDATION_ERROR,
        "Pedido ainda não está totalmente separado.",
        {
          separado,
          solicitado: pedido_total,
        },
      );
    }

    const agora = new Date().toISOString();
    const { error: erroUpdate } = await supabase
      .from("orders")
      .update({ status: "embalagem", updated_at: agora })
      .eq("id", order_id)
      .eq("tenant_id", tenantId);
    if (erroUpdate) throw erroUpdate;

    const codigoEmbalagem = `PCK-${pedido.codigo ?? order_id.slice(0, 8)}-${
      Date.now().toString().slice(-6)
    }`;

    await supabase.from("audit_log").insert({
      tenant_id: tenantId,
      action: "packing_started",
      entity_type: "order",
      entity_id: order_id,
      entity_label: pedido.codigo,
      user_id: autor,
      new_values: {
        status: "embalagem",
        codigo_embalagem: codigoEmbalagem,
        estacao: station_id ?? null,
      },
    });

    return new Response(
      JSON.stringify({
        success: true,
        pedido: { id: pedido.id, codigo: pedido.codigo, status: "embalagem" },
        codigo_embalagem: codigoEmbalagem,
        estacao: station_id ?? null,
        itens: (itens ?? []).length,
        quantidade_separada: separado,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "packing-start");
  }
});
