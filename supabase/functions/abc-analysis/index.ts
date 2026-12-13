import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import {
  corpoValidado,
  erroInterno,
  metodoNaoPermitido,
  semPermissao,
  semValidacao,
} from "../_shared/envelope.ts";
import { exigirSessao, tenantDaSessao } from "../_shared/auth.ts";

/** Cortes da curva: A ate 80% do valor acumulado, B ate 95%, C o resto. */
const CortesSchema = z.object({
  a: z.coerce.number().min(1).max(99).default(80),
  b: z.coerce.number().min(1).max(99).default(95),
});

const MENSAGEM_CORTE = "O corte B precisa ser maior que o corte A";

interface ProdutoDoLote {
  produto_id: string;
  quantidade_atual: number;
  produto: { id: string; nome: string; sku: string } | null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, CortesSchema);
    if (!parsed.ok) return parsed.resposta;
    if (parsed.data.b <= parsed.data.a) {
      return semValidacao(req, { b: [MENSAGEM_CORTE] }, MENSAGEM_CORTE);
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    // `produtos` NAO tem coluna de preco em producao (nem valor_unitario, nem
    // preco_venda, nem preco_unitario — medido nos tipos gerados do banco). O
    // rodizio entre as tres sempre errava nas tres e a funcao devolvia 500 em
    // toda chamada. A curva sai da unica magnitude que o schema tem: quantidade
    // em estoque. O payload declara isso em `base`, sem fabricar valor.

    // O client acima e `service_role` e ignora a policy RESTRICTIVE
    // `tenant_isolation` de `public.lotes` (baseline_public.sql:15570:
    // `tenant_id = public.effective_tenant_id()`). Sem o filtro explicito a
    // funcao devolvia nome, SKU e estoque de TODOS os tenants para qualquer
    // sessao autenticada (`exigirSessao` nao exige papel). E o mesmo erro que
    // `papeisDoUsuario` ja teve e corrigiu (_shared/auth.ts:154-159).
    const tenantId = await tenantDaSessao(req);
    if (!tenantId) return semPermissao(req, [], "Sessão sem tenant resolvido");

    const { data, error } = (await supabase
      .from("lotes")
      .select("produto_id, quantidade_atual, produto:produtos(id, nome, sku)")
      .eq("tenant_id", tenantId)
      .gt("quantidade_atual", 0)
      .limit(20000)) as {
      data: unknown[] | null;
      error: { message: string } | null;
    };
    if (error) throw error;

    const porProduto = new Map<
      string,
      { id: string; nome: string; sku: string; quantidade: number }
    >();
    for (const lote of (data ?? []) as unknown as ProdutoDoLote[]) {
      const produto = lote.produto;
      if (!produto) continue;
      const atual = porProduto.get(produto.id);
      if (atual) {
        atual.quantidade += lote.quantidade_atual;
      } else {
        porProduto.set(produto.id, {
          id: produto.id,
          nome: produto.nome,
          sku: produto.sku,
          quantidade: lote.quantidade_atual,
        });
      }
    }

    const ordenados = [...porProduto.values()].sort((x, y) => y.quantidade - x.quantidade);
    const totalQuantidade = ordenados.reduce((soma, p) => soma + p.quantidade, 0);

    let acumulado = 0;
    const itens = ordenados.map((p) => {
      acumulado += p.quantidade;
      const percentualAcumulado = totalQuantidade > 0 ? (acumulado / totalQuantidade) * 100 : 0;
      const classe = percentualAcumulado <= parsed.data.a
        ? "A"
        : percentualAcumulado <= parsed.data.b
        ? "B"
        : "C";
      return {
        produto_id: p.id,
        sku: p.sku,
        nome: p.nome,
        quantidade: p.quantidade,
        percentual_acumulado: Number(percentualAcumulado.toFixed(2)),
        classe,
      };
    });

    const resumo: Record<string, { itens: number; quantidade: number }> = {
      A: { itens: 0, quantidade: 0 },
      B: { itens: 0, quantidade: 0 },
      C: { itens: 0, quantidade: 0 },
    };
    for (const item of itens) {
      resumo[item.classe].itens += 1;
      resumo[item.classe].quantidade += item.quantidade;
    }

    return new Response(
      JSON.stringify({
        success: true,
        function: "abc-analysis",
        base: "quantidade",
        aviso:
          "Curva calculada por quantidade em estoque: o schema de producao nao " +
          "tem preco unitario em `produtos`. Para curva por valor, criar a coluna.",
        total_produtos: itens.length,
        quantidade_total: totalQuantidade,
        cortes: parsed.data,
        resumo,
        produtos: itens,
        timestamp: new Date().toISOString(),
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "abc-analysis");
  }
});
