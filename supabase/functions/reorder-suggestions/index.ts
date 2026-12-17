// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";

// OBSOLETO desde a etapa 213: `reorder-check` (cron diario 06:30) e o unico produtor de
// `reorder_suggestions`. Esta funcao fica mantida por decisao registrada em
// docs/pendencias/EST01-stock-alert-backbone.md — nao agendar, nao virar segunda regra.
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: produtos } = await supabase
      .from("produtos")
      .select("id, nome, sku, ponto_pedido, fornecedor_principal")
      .not("ponto_pedido", "is", null);
    // Saldo real = soma de `estoque_posicao` (REST em lotes); `produtos` nao guarda quantidade.
    const ids = (produtos ?? []).map((p) => p.id);
    const saldoPorProduto = new Map<string, number>();
    if (ids.length > 0) {
      const { data: posicoes } = await supabase
        .from("estoque_posicao")
        .select("produto_id, quantidade")
        .in("produto_id", ids);
      for (const posicao of posicoes ?? []) {
        saldoPorProduto.set(
          posicao.produto_id,
          (saldoPorProduto.get(posicao.produto_id) ?? 0) + Number(posicao.quantidade),
        );
      }
    }
    // O filtro real e o `.filter()` abaixo: PostgREST nao compara duas colunas via `.lte()`.
    const suggestions = (produtos || [])
      .map((p) => ({ ...p, saldo: saldoPorProduto.get(p.id) ?? 0 }))
      .filter((p) => p.saldo <= p.ponto_pedido)
      .map((p) => ({
        productId: p.id,
        name: p.nome,
        sku: p.sku,
        currentStock: p.saldo,
        reorderPoint: p.ponto_pedido,
        // `produtos` nao tem lote economico nem custo: so o ponto de pedido e conhecido.
        suggestedQty: Math.max(p.ponto_pedido * 2, 10),
        estimatedCost: null,
        supplier: p.fornecedor_principal,
      }));
    return new Response(
      JSON.stringify({ suggestions, totalEstimatedCost: null, obsoleto: true }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    return semValidacao(req, {}, mensagemDeErro(error));
  }
});
