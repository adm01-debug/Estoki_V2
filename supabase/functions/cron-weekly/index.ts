import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";

/**
 * Rotina semanal: relatório de reposição, limpeza de auditoria antiga e
 * lembrete de itens vencendo.
 *
 * Antes lia `products.stock_quantity/min_stock` (não existem), apagava de
 * `activity_logs`, chamava `recalculate_weekly_stats` (RPC inexistente) e
 * filtrava `profiles.weekly_digest` (coluna inexistente). Tudo falhava em
 * silêncio e o log ia para `cron_logs`, que também não existe.
 */
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );
    const inicio = Date.now();

    // 1. Produtos abaixo do estoque mínimo (mesma regra de `alert-stock-low`).
    const { data: saldos } = await supabase.from("estoque_posicao").select("produto_id, quantidade");
    const saldoPorProduto = new Map<string, number>();
    for (const linha of saldos ?? []) {
      saldoPorProduto.set(
        linha.produto_id,
        (saldoPorProduto.get(linha.produto_id) ?? 0) + Number(linha.quantidade ?? 0)
      );
    }
    const { data: produtos } = await supabase
      .from("produtos")
      .select("id, sku, nome, estoque_minimo")
      .gt("estoque_minimo", 0);
    const abaixoDoMinimo = (produtos ?? [])
      .filter((p: { id: string; estoque_minimo: number }) => (saldoPorProduto.get(p.id) ?? 0) < Number(p.estoque_minimo))
      .map((p: { id: string; sku: string; nome: string; estoque_minimo: number }) => ({
        sku: p.sku,
        nome: p.nome,
        saldo: saldoPorProduto.get(p.id) ?? 0,
        minimo: p.estoque_minimo,
      }))
      .slice(0, 200);

    // 2. Lotes vencendo em 30 dias.
    const em30dias = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
    const { data: vencendo } = await supabase
      .from("lotes")
      .select("id, numero_lote, data_validade, quantidade_atual, produtos(sku, nome)")
      .not("data_validade", "is", null)
      .lte("data_validade", em30dias)
      .gt("quantidade_atual", 0)
      .limit(500);

    // 3. Limpeza de auditoria com mais de 90 dias.
    const corte = new Date(Date.now() - 90 * 86400000).toISOString();
    const { count: removidos, error: erroLimpeza } = await supabase
      .from("audit_log")
      .delete({ count: "exact" })
      .lt("created_at", corte);
    if (erroLimpeza) throw erroLimpeza;

    const resumo = {
      abaixo_do_minimo: abaixoDoMinimo.slice(0, 20),
      total_abaixo_do_minimo: abaixoDoMinimo.length,
      lotes_vencendo_30d: (vencendo ?? []).length,
      auditoria_removida: removidos ?? 0,
      duracao_ms: Date.now() - inicio,
    };

    await supabase.from("audit_log").insert({
      action: "cron_weekly",
      entity_type: "cron",
      new_values: resumo,
    });

    return new Response(JSON.stringify({ success: true, executado_em: new Date().toISOString(), ...resumo }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : String(error) }),
      { status: 500, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
    );
  }
});
