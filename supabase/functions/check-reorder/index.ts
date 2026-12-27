// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { escopoDeTenant } from "../_shared/escopo-tenant.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";
import { lerTodas } from "../_shared/paginar.ts";

interface Produto {
  id: string;
  sku: string | null;
  nome: string | null;
  ponto_pedido: number | null;
  estoque_minimo: number | null;
  tenant_id: string | null;
}

interface RegraPontoPedido {
  produto_id: string;
  ativo: boolean | null;
  ponto_pedido: number | null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  // service_role ignora RLS: sem o filtro, qualquer sessao listava o estoque de todos os tenants.
  const tenantId = await escopoDeTenant(req);
  if (tenantId instanceof Response) return tenantId;
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    // F179: esta edge e a fonte do alerta de reposicao consultada pela SimulationPage.
    // Ela lia a tabela demo `products` (21 linhas), nao o catalogo real. Agora usa a
    // mesma fonte de reorder-check/stock-alert: `produtos` + `regras_ponto_pedido` para
    // o ponto de pedido e `estoque_posicao` para o saldo. Nao grava nada
    // (`reorder_suggestions` fica por conta do cron `reorder-check`).
    const comPonto = await lerTodas<Produto>((de, ate) => {
      const consulta = supabase
        .from("produtos")
        .select("id, sku, nome, ponto_pedido, estoque_minimo, tenant_id")
        .gt("ponto_pedido", 0)
        .order("id")
        .range(de, ate);
      return tenantId ? consulta.eq("tenant_id", tenantId) : consulta;
    });

    const regras = await lerTodas<RegraPontoPedido>((de, ate) => {
      const consulta = supabase
        .from("regras_ponto_pedido")
        .select("produto_id, ativo, ponto_pedido")
        .order("id")
        .range(de, ate);
      return tenantId ? consulta.eq("tenant_id", tenantId) : consulta;
    });
    const regraPorProduto = new Map(
      regras.filter((r) => r.ativo !== false).map((r) => [r.produto_id, r]),
    );

    // Produto que ganhou regra entra na conta mesmo sem `ponto_pedido` no cadastro.
    const idsComRegra = [...regraPorProduto.keys()].filter(
      (id) => !comPonto.some((p) => p.id === id),
    );
    const comRegra = idsComRegra.length === 0 ? [] : await lerTodas<Produto>((de, ate) => {
      const consulta = supabase
        .from("produtos")
        .select("id, sku, nome, ponto_pedido, estoque_minimo, tenant_id")
        .in("id", idsComRegra)
        .order("id")
        .range(de, ate);
      return tenantId ? consulta.eq("tenant_id", tenantId) : consulta;
    });
    const porId = new Map<string, Produto>();
    for (const p of [...comPonto, ...comRegra]) porId.set(p.id, p);
    const candidatos = [...porId.values()];

    // `produtos` nao tem coluna de saldo: o estoque atual e a soma de estoque_posicao.
    const saldo = new Map<string, number>();
    if (candidatos.length > 0) {
      const posicoes = await lerTodas<{ produto_id: string; quantidade: number | null }>(
        (de, ate) => {
          const consulta = supabase
            .from("estoque_posicao")
            .select("produto_id, quantidade")
            .in("produto_id", candidatos.map((p) => p.id))
            .order("id")
            .range(de, ate);
          return tenantId ? consulta.eq("tenant_id", tenantId) : consulta;
        },
      );
      for (const linha of posicoes) {
        saldo.set(linha.produto_id, (saldo.get(linha.produto_id) ?? 0) + (linha.quantidade ?? 0));
      }
    }

    const lowStock = candidatos.flatMap((p) => {
      const pontoDeclarado = regraPorProduto.get(p.id)?.ponto_pedido ?? p.ponto_pedido ?? 0;
      if (pontoDeclarado <= 0) return [];
      const atual = saldo.get(p.id) ?? 0;
      if (atual > pontoDeclarado) return [];
      return [{
        id: p.id,
        product_id: p.id,
        name: p.nome,
        sku: p.sku,
        tenant_id: p.tenant_id ?? null,
        current_stock: atual,
        reorder_point: pontoDeclarado,
        estoque_minimo: p.estoque_minimo ?? null,
      }];
    });
    return new Response(JSON.stringify({ alerts: lowStock.length, products: lowStock }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    return semValidacao(req, {}, mensagemDeErro(error));
  }
});
