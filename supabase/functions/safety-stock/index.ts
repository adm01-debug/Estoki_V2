// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { exigirSupervisao } from "../_shared/auth.ts";
import { lerTodas } from "../_shared/paginar.ts";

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

interface RegraPontoPedido {
  produto_id: string;
  ativo: boolean | null;
  ponto_pedido: number | null;
  estoque_minimo: number | null;
  lead_time_dias: number | null;
  quantidade_pedido_sugerida: number | null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // So admin/supervisor le saldo de estoque (RLS de estoque_posicao); operador recebia 0 linhas.
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, SafetyStockSchema);
    if (!parsed.ok) return parsed.resposta;
    const { fator_seguranca, lead_time_dias, somente_abaixo } = parsed.data;

    // Client com o JWT de quem chamou: a RLS (tenant_isolation) filtra por tenant. Com
    // service_role a funcao devolvia produtos e saldos de todos os tenants.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
    );

    const produtos = await lerTodas<Produto>((de, ate) =>
      supabase
        .from("produtos")
        .select("id, sku, nome, giro_mensal, estoque_minimo, ponto_pedido, estoque_maximo")
        .order("id")
        .range(de, ate)
    );

    // A regra de reposicao por produto e a decisao do comprador e prevalece sobre o
    // cadastro: sem isso a tela mostrava um ponto de pedido diferente do que a edge
    // `reorder-check` usa para sugerir a compra.
    const regras = await lerTodas<RegraPontoPedido>((de, ate) =>
      supabase
        .from("regras_ponto_pedido")
        .select("produto_id, ativo, ponto_pedido, estoque_minimo, lead_time_dias, quantidade_pedido_sugerida")
        .order("id")
        .range(de, ate)
    );
    const regraPorProduto = new Map(
      regras.filter((r) => r.ativo !== false).map((r) => [r.produto_id, r])
    );

    const posicoes = await lerTodas<{ produto_id: string; quantidade: number | null }>((de, ate) =>
      supabase
        .from("estoque_posicao")
        .select("produto_id, quantidade")
        .order("id")
        .range(de, ate)
    );

    const disponivel = new Map<string, number>();
    for (const linha of posicoes) {
      const atual = disponivel.get(linha.produto_id) ?? 0;
      disponivel.set(linha.produto_id, atual + (linha.quantidade ?? 0));
    }

    const itens = produtos.map((produto) => {
      const regra = regraPorProduto.get(produto.id);
      const giro = produto.giro_mensal ?? 0;
      const leadTime = regra?.lead_time_dias ?? lead_time_dias;
      const seguroCalculado = Math.ceil((giro / 30) * fator_seguranca * 30);
      const minimo = regra?.estoque_minimo || produto.estoque_minimo;
      const seguro = minimo && minimo > 0 ? minimo : seguroCalculado;
      const pontoCalculado = Math.ceil(seguro + (giro / 30) * leadTime);
      const pontoDeclarado = regra?.ponto_pedido || produto.ponto_pedido;
      const ponto = pontoDeclarado && pontoDeclarado > 0 ? pontoDeclarado : pontoCalculado;
      const saldo = disponivel.get(produto.id) ?? 0;
      const maximo = produto.estoque_maximo ?? ponto;
      const sugerida = regra?.quantidade_pedido_sugerida && regra.quantidade_pedido_sugerida > 0
        ? regra.quantidade_pedido_sugerida
        : Math.max(ponto - saldo, maximo - saldo);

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
        lead_time_dias: leadTime,
        tem_regra: regra != null,
        quantidade_sugerida: saldo < ponto ? sugerida : 0,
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
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "safety-stock");
  }
});
