// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { lerTodas } from "../_shared/paginar.ts";
import { AlertStockLowSchema } from "../_shared/schemas.ts";

/**
 * Gera alerta para todo produto cujo estoque total está no ponto de pedido ou abaixo.
 * Lê `produtos` + `estoque_posicao` (as tabelas que existem) e grava em `stock_alerts`,
 * que é a tabela lida pela tela de alertas. Antes consultava `products` e
 * `location_stock`, que não existem aqui, e gravava em `alerts`.
 */
const TAMANHO_LOTE = 500;

async function estoquePorProduto(
  supabase: any,
  tenantId: string | null,
): Promise<Map<string, number>> {
  const mapa = new Map<string, number>();
  let inicio = 0;
  for (;;) {
    let consulta = supabase
      .from("estoque_posicao")
      .select("produto_id, quantidade")
      .range(inicio, inicio + TAMANHO_LOTE - 1);
    if (tenantId) consulta = consulta.eq("tenant_id", tenantId);
    const { data, error } = await consulta;
    if (error) throw error;
    const linhas = (data ?? []) as { produto_id: string | null; quantidade: number | null }[];
    for (const linha of linhas) {
      if (!linha.produto_id) continue;
      mapa.set(linha.produto_id, (mapa.get(linha.produto_id) ?? 0) + (linha.quantidade ?? 0));
    }
    if (linhas.length < TAMANHO_LOTE) break;
    inicio += TAMANHO_LOTE;
  }
  return mapa;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // Grava em stock_alerts (RLS: so admin/supervisor). Cron e service role passam.
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, AlertStockLowSchema);
    if (!parsed.ok) return parsed.resposta;
    // warehouse_id mantido no contrato por compatibilidade; o estoque somado
    // aqui sempre foi global e continua global.
    const _warehouse = parsed.data.warehouse_id;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    // service_role ignora RLS: sessao de usuario so ve e alerta o proprio tenant.
    let consultaProdutos = supabase
      .from("produtos")
      .select("id, sku, nome, estoque_minimo, ponto_pedido, giro_mensal, tenant_id")
      .gt("ponto_pedido", 0);
    if (aut.tenantId) consultaProdutos = consultaProdutos.eq("tenant_id", aut.tenantId);
    const [{ data: produtos, error: erroProdutos }, estoque] = await Promise.all([
      consultaProdutos,
      estoquePorProduto(supabase, aut.tenantId),
    ]);
    if (erroProdutos) throw erroProdutos;

    // Um alerta aberto por produto: sem isto, cada rodada repetiria as linhas.
    // `stock-movement` grava "active"; o default da coluna e "open".
    const abertos = await lerTodas<{ product_id: string | null }>((de, ate) => {
      const consulta = supabase
        .from("stock_alerts")
        .select("product_id")
        .eq("type", "stock_low")
        .in("status", ["open", "active"])
        .order("id")
        .range(de, ate);
      return aut.tenantId ? consulta.eq("tenant_id", aut.tenantId) : consulta;
    });
    const jaAlertados = new Set(abertos.map((alerta) => alerta.product_id));

    const alertas = ((produtos ?? []) as {
      id: string;
      sku: string;
      nome: string;
      estoque_minimo: number | null;
      ponto_pedido: number | null;
      giro_mensal: number | null;
      tenant_id: string;
    }[])
      .map((produto) => {
        const atual = estoque.get(produto.id) ?? 0;
        const ponto = produto.ponto_pedido ?? 0;
        return { produto, atual, ponto };
      })
      .filter((item) => item.atual <= item.ponto && !jaAlertados.has(item.produto.id))
      .map(({ produto, atual, ponto }) => ({
        product_id: produto.id,
        // Sob service_role o default `effective_tenant_id()` e nulo e a coluna e NOT NULL.
        tenant_id: produto.tenant_id,
        type: "stock_low",
        severity: atual === 0 ? "critical" : "warning",
        message: `${produto.sku} — ${produto.nome}: ${atual} em estoque, ` +
          `ponto de pedido ${ponto}, mínimo ${produto.estoque_minimo ?? 0}`,
        status: "active",
      }));

    if (alertas.length) {
      const { error } = await supabase.from("stock_alerts").insert(alertas);
      if (error) throw error;
    }

    return new Response(
      JSON.stringify({
        success: true,
        function: "alert-stock-low",
        alertas_criados: alertas.length,
        criticos: alertas.filter((a) => a.severity === "critical").length,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "alert-stock-low");
  }
});
