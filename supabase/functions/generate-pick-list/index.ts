import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { GeneratePickListSchema } from "../_shared/schemas.ts";

/**
 * Monta a lista de separação de um pedido com endereçamento real.
 *
 * Antes usava `location_stock` + `locations(code, zone, aisle, level)` — nenhuma
 * dessas colunas/tabelas existe — e gravava a lista dentro de `pick_orders`,
 * que só tem `order_id`/`status`. Agora:
 *   - saldo vem de `estoque_posicao` (posição + lote + quantidade)
 *   - endereço vem de `posicoes_estoque` (codigo, zona, nivel, box, secao)
 *   - a lista é materializada em `tarefas` (tipo `separacao`), que é o que a
 *     tela de picking consome, e sobra quantidade volta como `faltante`
 */
type Cliente = any;

const ESTRATEGIAS = ["FIFO", "FEFO", "LOCATION"] as const;

function chaveOrdenacao(estrategia: string): string {
  if (estrategia === "FEFO") return "data_validade";
  if (estrategia === "LOCATION") return "codigo";
  return "created_at";
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, GeneratePickListSchema);
    if (!parsed.ok) return parsed.resposta;
    const { orderId, items, strategy = "FIFO" } = parsed.data as {
      orderId: string;
      items: { productId: string; quantity: number }[];
      strategy?: string;
    };
    if (!ESTRATEGIAS.includes(strategy as (typeof ESTRATEGIAS)[number])) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, `Estratégia inválida: ${strategy}.`, {
        estrategias: [...ESTRATEGIAS],
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);

    const lista: Record<string, unknown>[] = [];
    const faltantes: Record<string, unknown>[] = [];

    for (const item of items) {
      const { data: saldos, error: erroSaldos } = await supabase
        .from("estoque_posicao")
        .select(
          "id, posicao_id, lote_id, quantidade, created_at, posicoes_estoque(codigo, zona, nivel, box, secao), lotes(numero_lote, data_validade)",
        )
        .eq("produto_id", item.productId)
        .gt("quantidade", 0)
        .order(chaveOrdenacao(strategy), { ascending: true });
      if (erroSaldos) throw erroSaldos;

      let restante = Number(item.quantity);
      for (const saldo of (saldos ?? []) as Record<string, any>[]) {
        if (restante <= 0) break;
        const disponivel = Number(saldo.quantidade ?? 0);
        if (disponivel <= 0) continue;
        const separar = Math.min(restante, disponivel);
        lista.push({
          produto_id: item.productId,
          posicao_id: saldo.posicao_id,
          posicao_codigo: saldo.posicoes_estoque?.codigo ?? null,
          zona: saldo.posicoes_estoque?.zona ?? null,
          nivel: saldo.posicoes_estoque?.nivel ?? null,
          box: saldo.posicoes_estoque?.box ?? null,
          secao: saldo.posicoes_estoque?.secao ?? null,
          lote_id: saldo.lote_id,
          lote_numero: saldo.lotes?.numero_lote ?? null,
          validade: saldo.lotes?.data_validade ?? null,
          quantidade_separar: separar,
          estoque_posicao_id: saldo.id,
        });
        restante -= separar;
      }
      if (restante > 0) faltantes.push({ produto_id: item.productId, faltante: restante });
    }

    lista.sort((a, b) => {
      const zona = String(a.zona ?? "").localeCompare(String(b.zona ?? ""));
      if (zona) return zona;
      const codigo = String(a.posicao_codigo ?? "").localeCompare(String(b.posicao_codigo ?? ""));
      if (codigo) return codigo;
      return Number(a.nivel ?? 0) - Number(b.nivel ?? 0);
    });

    const { data: pedido, error: erroPedido } = await supabase
      .from("orders")
      .select("id, codigo, status")
      .eq("id", orderId)
      .maybeSingle();
    if (erroPedido) throw erroPedido;
    if (!pedido) return erro(req, 404, CODIGOS.NOT_FOUND, `Pedido ${orderId} não encontrado.`);

    const tarefas = lista.map((linha, indice) => ({
      tipo: "separacao",
      status: "pendente",
      prioridade: lista.length - indice,
      produto_id: linha.produto_id,
      quantidade: linha.quantidade_separar,
      posicao_origem_id: linha.posicao_id,
      instrucoes: `Pedido ${pedido.codigo ?? orderId} — ${linha.quantidade_separar} un ` +
        `em ${linha.posicao_codigo ?? "posição sem código"}` +
        (linha.lote_numero ? ` (lote ${linha.lote_numero})` : ""),
      observacoes: autor ? `Lista gerada por ${autor} (${strategy})` : `Lista gerada (${strategy})`,
    }));

    let tarefasCriadas: Record<string, unknown>[] = [];
    if (tarefas.length) {
      const { data: criadas, error: erroTarefas } = await supabase.from("tarefas").insert(tarefas)
        .select("id, produto_id, quantidade");
      if (erroTarefas) throw erroTarefas;
      tarefasCriadas = (criadas ?? []) as Record<string, unknown>[];

      await supabase.from("pick_orders").insert({ order_id: orderId, status: "pendente" }).select(
        "id",
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        pedido: { id: pedido.id, codigo: pedido.codigo, status: pedido.status },
        estrategia: strategy,
        itens: lista,
        tarefas_criadas: tarefasCriadas.length,
        tarefas: tarefasCriadas,
        faltantes,
        completo: faltantes.length === 0,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "generate-pick-list");
  }
});
