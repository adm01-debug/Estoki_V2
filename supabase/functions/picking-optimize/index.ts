// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSupervisao } from "../_shared/auth.ts";
import { lerTodas } from "../_shared/paginar.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { PickingOptimizeSchema } from "../_shared/schemas.ts";
import { locationToPoint, optimizeRoute, type Point, routeLength } from "../_shared/tsp.ts";

/**
 * Ordena a coleta de um lote de pedidos pelo caminho mais curto no armazém.
 *
 * Antes tentava ler `order_items.product:product_id(*, location:primary_location)`
 * — relação e coluna inexistentes — então `items` vinha vazio e a função sempre
 * respondia "Nenhum item encontrado". Agora separa em duas consultas honestas
 * (`order_items` + `produtos` + `posicoes_estoque`) e usa o endereço real
 * (`posicoes_estoque.codigo`) como ponto do TSP.
 *
 * O resultado é devolvido pronto para a tela; nada é persistido porque não há
 * tabela de rotas (`picking_routes` não existe) e a ordem é derivada do saldo
 * atual a cada chamada.
 */
type Cliente = any;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // So admin/supervisor le saldo de estoque (RLS de estoque_posicao); operador recebia 0 linhas.
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  try {
    const parsed = await corpoValidado(req, PickingOptimizeSchema);
    if (!parsed.ok) return parsed.resposta;
    const { order_ids, strategy = "zone" } = parsed.data as {
      order_ids: string[];
      strategy?: string;
    };

    // Client com o JWT de quem chamou: a RLS (tenant_isolation) so deixa ler pedido, produto
    // e saldo do proprio tenant. Com service_role qualquer sessao lia dados de outro tenant.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
    );

    const itens = await lerTodas<Cliente>((de, ate) =>
      supabase
        .from("order_items")
        .select("id, order_id, produto_id, quantidade")
        .in("order_id", order_ids)
        .order("id")
        .range(de, ate)
    );
    if (!itens.length) {
      return erro(req, 404, CODIGOS.NOT_FOUND, "Nenhum item encontrado nos pedidos informados.");
    }

    const produtoIds = [...new Set(itens.map((i) => i.produto_id))];

    const { data: produtos } = await supabase.from("produtos").select("id, sku, nome").in(
      "id",
      produtoIds,
    );
    const produtoPorId = new Map((produtos ?? []).map((p: Cliente) => [p.id, p]));

    const saldos = await lerTodas<Cliente>((de, ate) =>
      supabase
        .from("estoque_posicao")
        .select("produto_id, posicao_id, quantidade, posicoes_estoque(codigo)")
        .in("produto_id", produtoIds)
        .gt("quantidade", 0)
        .order("id")
        .range(de, ate)
    );

    // Posição principal = a de maior saldo por produto.
    const principal = new Map<string, { posicao_id: string; codigo: string; quantidade: number }>();
    for (const saldo of saldos) {
      const codigo = saldo.posicoes_estoque?.codigo ?? saldo.posicao_id;
      const atual = principal.get(saldo.produto_id);
      if (!atual || Number(saldo.quantidade) > atual.quantidade) {
        principal.set(saldo.produto_id, {
          posicao_id: saldo.posicao_id,
          codigo,
          quantidade: Number(saldo.quantidade),
        });
      }
    }

    const porPosicao = new Map<string, { codigo: string; itens: Cliente[] }>();
    const semEndereco: Cliente[] = [];
    for (const item of itens) {
      const posicao = principal.get(item.produto_id);
      if (!posicao) {
        semEndereco.push({ produto_id: item.produto_id, order_id: item.order_id });
        continue;
      }
      const grupo = porPosicao.get(posicao.posicao_id) ?? { codigo: posicao.codigo, itens: [] };
      grupo.itens.push(item);
      porPosicao.set(posicao.posicao_id, grupo);
    }

    if (!porPosicao.size) {
      return erro(
        req,
        422,
        CODIGOS.VALIDATION_ERROR,
        "Nenhum item tem saldo em posição de estoque.",
        {
          sem_endereco: semEndereco,
        },
      );
    }

    const pontos: Point[] = [...porPosicao.entries()].map(([id, grupo]) =>
      locationToPoint(id, grupo.codigo)
    );
    const baseline = [...pontos].sort((a, b) => (a.label ?? "").localeCompare(b.label ?? ""));
    const baselineLen = routeLength(baseline);

    const { route, length: otimizadoLen, seeded } = optimizeRoute(pontos, {
      seeds: Math.min(5, pontos.length),
      refine: true,
    });

    const pickingList = route.flatMap((ponto, idx) =>
      (porPosicao.get(ponto.id)?.itens ?? []).map((item) => {
        const produto = produtoPorId.get(item.produto_id);
        return {
          sequencia: idx + 1,
          posicao_id: ponto.id,
          posicao_codigo: porPosicao.get(ponto.id)?.codigo ?? null,
          produto_id: item.produto_id,
          sku: produto?.sku ?? null,
          produto_nome: produto?.nome ?? null,
          quantidade: item.quantidade,
          order_id: item.order_id,
        };
      })
    );

    const melhoria = baselineLen > 0
      ? Math.max(0, ((baselineLen - otimizadoLen) / baselineLen) * 100)
      : 0;

    return new Response(
      JSON.stringify({
        success: true,
        estrategia: strategy,
        total_itens: pickingList.length,
        total_posicoes: pontos.length,
        otimizacao: {
          algoritmo: "nearest_neighbor + 2-opt",
          sementes: seeded,
          distancia_base: Math.round(baselineLen),
          distancia_otimizada: Math.round(otimizadoLen),
          melhoria_pct: Number(melhoria.toFixed(2)),
        },
        lista_separacao: pickingList,
        sem_endereco: semEndereco,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "picking-optimize");
  }
});
