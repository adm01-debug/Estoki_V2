import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import {
  corpoValidado,
  erroInterno,
  metodoNaoPermitido,
  semValidacao,
} from "../_shared/envelope.ts";
import { exigirSessao } from "../_shared/auth.ts";

/** Cortes da curva: A ate 80% do valor acumulado, B ate 95%, C o resto. */
const CortesSchema = z.object({
  a: z.coerce.number().min(1).max(99).default(80),
  b: z.coerce.number().min(1).max(99).default(95),
});

const MENSAGEM_CORTE = "O corte B precisa ser maior que o corte A";

interface ProdutoDoLote {
  produto_id: string;
  quantidade_atual: number;
  produto: { id: string; nome: string; sku: string; valor_unitario: number | null } | null;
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

    const consultar = (colunaDeValor: string) =>
      supabase
        .from("lotes")
        .select(`produto_id, quantidade_atual, produto:produtos(id, nome, sku, ${colunaDeValor})`)
        .gt("quantidade_atual", 0)
        .limit(20000);

    // O repo nao define preco em `produtos`; a coluna real de producao e uma destas.
    let data: unknown[] | null = null;
    let error: { message: string } | null = null;
    for (const coluna of ["valor_unitario", "preco_venda", "preco_unitario"]) {
      ({ data, error } = (await consultar(coluna)) as {
        data: unknown[] | null;
        error: { message: string } | null;
      });
      if (!error) break;
    }
    if (error) throw error;

    const porProduto = new Map<
      string,
      { id: string; nome: string; sku: string; valor: number; quantidade: number }
    >();
    for (const lote of (data ?? []) as unknown as ProdutoDoLote[]) {
      const produto = lote.produto;
      if (!produto) continue;
      const valor = ((produto as unknown as Record<string, number | null>).valor_unitario ??
        (produto as unknown as Record<string, number | null>).preco_venda ??
        (produto as unknown as Record<string, number | null>).preco_unitario ??
        0) * lote.quantidade_atual;
      const atual = porProduto.get(produto.id);
      if (atual) {
        atual.valor += valor;
        atual.quantidade += lote.quantidade_atual;
      } else {
        porProduto.set(produto.id, {
          id: produto.id,
          nome: produto.nome,
          sku: produto.sku,
          valor,
          quantidade: lote.quantidade_atual,
        });
      }
    }

    const ordenados = [...porProduto.values()].sort((x, y) => y.valor - x.valor);
    const totalValor = ordenados.reduce((soma, p) => soma + p.valor, 0);

    let acumulado = 0;
    const itens = ordenados.map((p) => {
      acumulado += p.valor;
      const percentualAcumulado = totalValor > 0 ? (acumulado / totalValor) * 100 : 0;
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
        valor_estoque: Number(p.valor.toFixed(2)),
        percentual_acumulado: Number(percentualAcumulado.toFixed(2)),
        classe,
      };
    });

    const resumo: Record<string, { itens: number; valor: number }> = {
      A: { itens: 0, valor: 0 },
      B: { itens: 0, valor: 0 },
      C: { itens: 0, valor: 0 },
    };
    for (const item of itens) {
      resumo[item.classe].itens += 1;
      resumo[item.classe].valor += item.valor_estoque;
    }

    return new Response(
      JSON.stringify({
        success: true,
        function: "abc-analysis",
        total_produtos: itens.length,
        valor_total: Number(totalValor.toFixed(2)),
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
