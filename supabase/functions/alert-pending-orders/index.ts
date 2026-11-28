import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { AlertPendingOrdersSchema } from "../_shared/schemas.ts";

/**
 * Alertas para pedidos que estouraram o SLA de espera.
 * Antes consultava `orders` com join em `customers` e gravava em `alerts`
 * (nenhuma das tres existe no banco de producao). Agora usa `orders` ->
 * `cliente_nome` e `codigo` (colunas reais) e grava em `stock_alerts`, a
 * tabela que a tela de alertas le.
 */
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, AlertPendingOrdersSchema);
    if (!parsed.ok) return parsed.resposta;
    const { hours_threshold = 24 } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const limite = new Date(Date.now() - hours_threshold * 60 * 60 * 1000).toISOString();
    const { data: pedidos, error } = await supabase
      .from("orders")
      .select("id, codigo, cliente_nome, status, created_at, data_prometida")
      .in("status", ["pendente", "aberto", "em_separacao"])
      .lt("created_at", limite);
    if (error) throw error;

    const alertas = ((pedidos ?? []) as {
      id: string;
      codigo: string | null;
      cliente_nome: string | null;
      status: string;
      created_at: string;
      data_prometida: string | null;
    }[]).map((pedido) => {
      const horas = Math.floor((Date.now() - new Date(pedido.created_at).getTime()) / 3_600_000);
      return {
        product_id: null,
        type: "pending_order",
        severity: horas > 48 ? "critical" : "warning",
        message:
          `Pedido ${pedido.codigo ?? pedido.id.slice(0, 8)} de ` +
          `${pedido.cliente_nome ?? "cliente não identificado"} aguarda há ${horas}h ` +
          `(status ${pedido.status})`,
        status: "active",
      };
    });

    if (alertas.length) {
      const { error: erroInsert } = await supabase.from("stock_alerts").insert(alertas);
      if (erroInsert) throw erroInsert;
    }

    return new Response(
      JSON.stringify({
        success: true,
        function: "alert-pending-orders",
        horas_limite: hours_threshold,
        alertas_criados: alertas.length,
      }),
      { headers }
    );
  } catch (error) {
    return erroInterno(req, error, "alert-pending-orders");
  }
});
