// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno, metodoNaoPermitido, semValidacao } from "../_shared/envelope.ts";
import {
  FONTE_PEDIDO_PARADO,
  lerCorpoOpcional,
  montarAlertasPedidosParados,
  type PedidoParado,
} from "../_shared/pedidosParados.ts";
import { AlertPendingOrdersSchema } from "../_shared/schemas.ts";

/**
 * Alertas para pedidos que estouraram o SLA de espera (`orders` em
 * pendente/em_separacao há mais de `hours_threshold` horas).
 *
 * Grava em `alertas_historico` — a tabela que a tela /alertas lê. Antes gravava em
 * `stock_alerts`, que nenhuma tela lê (0 linhas). O tipo é `sistema` (o enum
 * `tipo_alerta` não tem `pedido_parado`); a regra é identificada por
 * `dados_contexto.fonte`. Dedupe por pedido: não recria alerta enquanto houver um
 * `ativo`/`reconhecido` para o mesmo pedido. Aceita sessão de supervisor/admin, o
 * segredo do cron ou service_role.
 */
const LIMITE_PEDIDOS = 500;
// `orders.status` é o enum `order_status`: "aberto" não existe e faria o PostgREST recusar a consulta inteira.
const STATUS_PARADOS = ["pendente", "em_separacao"];

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    // Cron chama sem corpo: só corpo VAZIO vale o default (24h); JSON malformado é 422.
    const corpo = lerCorpoOpcional(await req.text());
    if (!corpo.ok) return semValidacao(req, { body: ["JSON inválido"] }, "Dados inválidos");
    const raw = corpo.valor;
    const parsed = AlertPendingOrdersSchema.safeParse(raw);
    if (!parsed.success) {
      return semValidacao(req, parsed.error.flatten().fieldErrors, "Dados inválidos");
    }
    const { hours_threshold } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const limite = new Date(Date.now() - hours_threshold * 60 * 60 * 1000).toISOString();
    let consulta = supabase
      .from("orders")
      .select("id, codigo, cliente_nome, status, created_at, data_prometida, tenant_id")
      .in("status", STATUS_PARADOS)
      // Sem tenant o alerta nasceria invisível (RESTRICTIVE tenant_isolation em alertas_historico).
      .not("tenant_id", "is", null)
      .lt("created_at", limite)
      .order("created_at", { ascending: true })
      .limit(LIMITE_PEDIDOS);
    // service_role ignora RLS: o usuário só enxerga/alerta pedidos do próprio tenant.
    // Cron/interno (tenantId nulo) varre todos; cada alerta herda o tenant do pedido.
    if (!aut.interno && aut.tenantId) consulta = consulta.eq("tenant_id", aut.tenantId);
    const { data: pedidos, error } = await consulta;
    if (error) throw error;
    const lista = (pedidos ?? []) as PedidoParado[];

    const ids = new Set(lista.map((p) => p.id));
    const jaAlertados = new Set<string>();
    if (ids.size > 0) {
      const { data: abertos, error: erroAbertos } = await supabase
        .from("alertas_historico")
        .select("dados_contexto")
        .eq("tipo", "sistema")
        .in("status", ["ativo", "reconhecido"])
        .contains("dados_contexto", { fonte: FONTE_PEDIDO_PARADO })
        .limit(5000);
      if (erroAbertos) throw erroAbertos;
      for (const a of (abertos ?? []) as { dados_contexto: { pedido_id?: string } | null }[]) {
        const pedidoId = a.dados_contexto?.pedido_id;
        if (pedidoId && ids.has(pedidoId)) jaAlertados.add(pedidoId);
      }
    }

    const { alertas, jaAlertados: duplicados } = montarAlertasPedidosParados(lista, jaAlertados);

    if (alertas.length) {
      const { error: erroInsert } = await supabase.from("alertas_historico").insert(alertas);
      if (erroInsert) throw erroInsert;
    }

    return new Response(
      JSON.stringify({
        success: true,
        function: "alert-pending-orders",
        horas_limite: hours_threshold,
        pedidos_parados: lista.length,
        alertas_criados: alertas.length,
        ja_alertados: duplicados,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "alert-pending-orders");
  }
});
