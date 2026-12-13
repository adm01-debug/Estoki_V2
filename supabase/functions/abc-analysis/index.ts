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
import { agregarPorProduto, classificarCurvaABC, type ProdutoDoLote } from "../_shared/abc.ts";

/** Cortes da curva: A ate 80% do valor acumulado, B ate 95%, C o resto. */
const CortesSchema = z.object({
  a: z.coerce.number().min(1).max(99).default(80),
  b: z.coerce.number().min(1).max(99).default(95),
});

const MENSAGEM_CORTE = "O corte B precisa ser maior que o corte A";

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
    const { data, error } = (await supabase
      .from("lotes")
      .select("produto_id, quantidade_atual, produto:produtos(id, nome, sku)")
      .gt("quantidade_atual", 0)
      .limit(20000)) as {
        data: unknown[] | null;
        error: { message: string } | null;
      };
    if (error) throw error;

    const ordenados = agregarPorProduto((data ?? []) as unknown as ProdutoDoLote[]);
    const { itens, quantidade_total: totalQuantidade, resumo } = classificarCurvaABC(
      ordenados,
      parsed.data,
    );

    return new Response(
      JSON.stringify({
        success: true,
        function: "abc-analysis",
        base: "quantidade",
        aviso: "Curva calculada por quantidade em estoque: o schema de producao nao " +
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
