// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    // Saldo e custo/preco nao vivem em `produtos`: o saldo e a soma de `estoque_posicao`
    // (REST em lotes e nao pagina, por isso agrega no cliente).
    const saldoPorProduto = new Map<string, number>();
    for (let de = 0; ; de += 1000) {
      const { data: posicoes, error } = await supabase
        .from("estoque_posicao")
        .select("produto_id, quantidade")
        .order("produto_id")
        .range(de, de + 999);
      if (error) throw new Error(error.message);
      for (const p of posicoes ?? []) {
        saldoPorProduto.set(p.produto_id, (saldoPorProduto.get(p.produto_id) ?? 0) + Number(p.quantidade));
      }
      if (!posicoes || posicoes.length < 1000) break;
    }

    const comSaldo = [...saldoPorProduto.entries()].filter(([, qtd]) => qtd > 0);
    const items: Record<string, unknown>[] = [];
    for (let i = 0; i < comSaldo.length; i += 100) {
      const lote = comSaldo.slice(i, i + 100);
      const { data: produtos, error } = await supabase
        .from("produtos")
        .select("id, nome, sku")
        .in("id", lote.map(([id]) => id));
      if (error) throw new Error(error.message);
      const nomePorId = new Map((produtos ?? []).map((p) => [p.id, p]));
      for (const [produtoId, quantidade] of lote) {
        const produto = nomePorId.get(produtoId);
        items.push({
          id: produtoId,
          sku: produto?.sku ?? null,
          name: produto?.nome ?? null,
          stock_quantity: quantidade,
          // Sem tabela de preco/custo no catalogo: o valor financeiro fica indisponivel ate o
          // cadastro de precos existir (nao inventar numero).
          cost: null,
          price: null,
          totalValue: null,
          totalCost: null,
        });
      }
    }

    const totalItems = comSaldo.reduce((soma, [, qtd]) => soma + qtd, 0);
    return new Response(
      JSON.stringify({
        totalItems,
        totalValue: null,
        totalCost: null,
        margin: null,
        preco_indisponivel: true,
        products: items,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error: unknown) {
    return semValidacao(req, {}, mensagemDeErro(error));
  }
});
