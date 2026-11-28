import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { exigirSessao } from "../_shared/auth.ts";

/**
 * Estoque de segurança e ponto de reposicao por produto.
 *
 * Regra do WMS: estoque de seguranca = giro mensal x fator de cobertura;
 * ponto de pedido = estoque de seguranca + giro durante o lead time. Quando o
 * produto tem `estoque_minimo`/`ponto_pedido` cadastrados, esses valores
 * prevalecem (sao a decisao do operador, nao a formula).
 */
const SafetyStockSchema = z.object({
  fator_seguranca: z.coerce.number().min(1).max(3).default(1.5),
  lead_time_dias: z.coerce.number().int().min(0).max(365).default(15),
  somente_abaixo: z.coerce.boolean().default(false),
});

interface Produto {
  id: string;
  sku: string;
  nome: string;
  giro_mensal: number | null;
  estoque_minimo: number | null;
  ponto_pedido: number | null;
  estoque_maximo: number | null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, SafetyStockSchema);
    if (!parsed.ok) return parsed.resposta;
    const { fator_seguranca, lead_time_dias, somente_abaixo } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: produtos, error: erroProdutos } = await supabase
      .from("produtos")
      .select("id, sku, nome, giro_mensal, estoque_minimo, ponto_pedido, estoque_maximo")
      .limit(20000);
    if (erroProdutos) throw erroProdutos;

    const { data: posicoes, error: erroPosicoes } = await supabase
      .from("estoque_posicao")
      .select("produto_id, quantidade")
      .limit(50000);
    if (erroPosicoes) throw erroPosicoes;

    const disponivel = new Map<string, number>();
    for (const linha of posicoes ?? []) {
      const atual = disponivel.get(linha.produto_id) ?? 0;
      disponivel.set(linha.produto_id, atual + (linha.quantidade ?? 0));
    }

    const itens = ((produtos ?? []) as Produto[]).map((produto) => {
      const giro = produto.giro_mensal ?? 0;
      const seguroCalculado = Math.ceil((giro / 30) * fator_seguranca * 30);
      const seguro =
        produto.estoque_minimo && produto.estoque_minimo > 0
          ? produto.estoque_minimo
          : seguroCalculado;
      const pontoCalculado = Math.ceil(seguro + (giro / 30) * lead_time_dias);
      const ponto =
        produto.ponto_pedido && produto.ponto_pedido > 0 ? produto.ponto_pedido : pontoCalculado;
      const saldo = disponivel.get(produto.id) ?? 0;

      return {
        produto_id: produto.id,
        sku: produto.sku,
        nome: produto.nome,
        giro_mensal: giro,
        estoque_atual: saldo,
        estoque_seguranca: seguro,
        ponto_pedido: ponto,
        estoque_maximo: produto.estoque_maximo,
        abaixo_do_seguro: saldo < seguro,
        abaixo_do_ponto: saldo < ponto,
        quantidade_sugerida:
          saldo < ponto
            ? Math.max(ponto - saldo, (produto.estoque_maximo ?? ponto) - saldo)
            : 0,
      };
    });

    const filtrados = somente_abaixo ? itens.filter((i) => i.abaixo_do_ponto) : itens;

    return new Response(
      JSON.stringify({
        success: true,
        function: "safety-stock",
        parametros: { fator_seguranca, lead_time_dias, somente_abaixo },
        total_produtos: itens.length,
        total_abaixo_do_seguro: itens.filter((i) => i.abaixo_do_seguro).length,
        total_abaixo_do_ponto: itens.filter((i) => i.abaixo_do_ponto).length,
        produtos: filtrados,
        timestamp: new Date().toISOString(),
      }),
      { headers }
    );
  } catch (error) {
    return erroInterno(req, error, "safety-stock");
  }
});
