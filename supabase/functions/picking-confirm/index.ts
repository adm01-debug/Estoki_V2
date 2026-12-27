// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirPapel, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
} from "../_shared/envelope.ts";
import { withLogging } from "../_shared/logger.ts";
import { PickingConfirmSchema } from "../_shared/schemas.ts";

/**
 * Confirma a separação de itens de um pedido.
 *
 * Antes operava em `pick_lists` / `pick_list_items` (não existem) e chamava o
 * RPC `decrease_location_stock` (também inexistente): nenhuma baixa de estoque
 * acontecia. Agora usa as mesmas peças do app:
 *   - `order_items` (itens do pedido, por `pedido_id`/`order_id`)
 *   - RPC `concluir_tarefa_picking` quando o item aponta para uma `tarefa`
 *     (mesmo caminho de `src/features/picking/services/pickingService.ts:55`)
 *   - `eventos_picking` + `rastreamento_historico` como trilha
 */
type Cliente = any;

Deno.serve(
  withLogging("picking-confirm", async (req, log) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // service_role nao passa por RLS: sem conferir o papel, qualquer conta com login mexia em saldo.
  const autorizacao = await exigirPapel(req, ["admin", "supervisor", "operador"]);
  if (autorizacao instanceof Response) return autorizacao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, PickingConfirmSchema);
    if (!parsed.ok) return parsed.resposta;
    const { pick_list_id, picker_id, items } = parsed.data as {
      pick_list_id: string;
      picker_id: string;
      items: {
        pick_item_id: string;
        picked_quantity: number;
        location_id?: string;
        lot_number?: string;
      }[];
    };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = (await usuarioDaSessao(req)) ?? picker_id;

    const resultados: Record<string, unknown>[] = [];
    const falhas: Record<string, unknown>[] = [];
    const avisos: string[] = [];

    for (const item of items) {
      const { data: itemPedido, error: erroItem } = await supabase
        .from("order_items")
        .select("id, order_id, produto_id, quantidade, quantidade_atendida")
        .eq("id", item.pick_item_id)
        .maybeSingle();
      if (erroItem) throw erroItem;

      if (!itemPedido) {
        falhas.push({ pick_item_id: item.pick_item_id, motivo: "item de pedido não encontrado" });
        continue;
      }
      if (itemPedido.order_id !== pick_list_id) {
        falhas.push({
          pick_item_id: item.pick_item_id,
          motivo: "item não pertence ao pedido informado em `pick_list_id`",
        });
        continue;
      }

      const quantidade = Number(item.picked_quantity);
      if (quantidade < 0 || quantidade > (itemPedido.quantidade as number)) {
        falhas.push({
          pick_item_id: item.pick_item_id,
          motivo: `quantidade ${quantidade} fora da faixa 0..${itemPedido.quantidade}`,
        });
        continue;
      }

      const { data: tarefa } = await supabase
        .from("tarefas")
        .select("id, status, quantidade_executada")
        .eq("produto_id", itemPedido.produto_id)
        .eq("tipo", "separacao")
        .in("status", ["em_andamento", "atribuida", "pendente"])
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle();

      if (tarefa && quantidade > 0) {
        if (tarefa.status !== "em_andamento") {
          const { error: erroInicio } = await supabase.rpc("iniciar_tarefa_picking", {
            p_tarefa_id: tarefa.id,
          });
          if (erroInicio) {
            falhas.push({ pick_item_id: item.pick_item_id, motivo: erroInicio.message });
            continue;
          }
        }
        const { error: erroConclusao } = await supabase.rpc("concluir_tarefa_picking", {
          p_tarefa_id: tarefa.id,
          p_quantidade: quantidade,
          p_codigo_lido: null,
        });
        if (erroConclusao) {
          falhas.push({ pick_item_id: item.pick_item_id, motivo: erroConclusao.message });
          continue;
        }
      }

      const { error: erroAtendimento } = await supabase
        .from("order_items")
        .update({
          quantidade_atendida: Math.min(
            itemPedido.quantidade as number,
            ((itemPedido.quantidade_atendida as number | null) ?? 0) + quantidade,
          ),
        })
        .eq("id", itemPedido.id);
      if (erroAtendimento) throw erroAtendimento;

      const { error: erroEvento } = await supabase.from("eventos_picking").insert({
        tarefa_id: tarefa?.id ?? null,
        posicao_id: item.location_id ?? null,
        produto_id: itemPedido.produto_id,
        quantidade_solicitada: itemPedido.quantidade,
        quantidade_separada: quantidade,
        operador_id: autor,
        correto: quantidade === itemPedido.quantidade,
        observacoes: item.lot_number ? `lote ${item.lot_number}` : null,
        data_fim: new Date().toISOString(),
      });
      // Etapa 294: a baixa ja aconteceu (concluir_tarefa_picking). Falhar aqui derrubaria
      // a resposta e o operador repetiria a confirmacao, baixando estoque duas vezes;
      // o erro da trilha vira aviso no payload em vez de excecao.
      if (erroEvento) {
        console.error("eventos_picking:", erroEvento.message);
        avisos.push(`evento de picking não registrado: ${erroEvento.message}`);
      }

      if (quantidade > 0) {
        const { error: erroRastreio } = await supabase.from("rastreamento_historico").insert({
          produto_id: itemPedido.produto_id,
          posicao_id: item.location_id ?? null,
          tipo_evento: "saida",
          quantidade,
          descricao: `Separação confirmada do pedido ${pick_list_id}`,
          operador_id: autor,
        });
        if (erroRastreio) {
          console.error("rastreamento_historico:", erroRastreio.message);
          avisos.push(`rastreamento não registrado: ${erroRastreio.message}`);
        }
      }

      resultados.push({
        pick_item_id: itemPedido.id,
        produto_id: itemPedido.produto_id,
        separado: quantidade,
        solicitado: itemPedido.quantidade,
        tarefa_id: tarefa?.id ?? null,
      });
    }

    const { data: restantes } = await supabase
      .from("order_items")
      .select("quantidade, quantidade_atendida")
      .eq("order_id", pick_list_id);
    const pedidoCompleto = (restantes ?? []).every(
      (linha: { quantidade: number; quantidade_atendida: number | null }) =>
        ((linha.quantidade_atendida as number | null) ?? 0) >= (linha.quantidade as number),
    );

    if (pedidoCompleto && (restantes ?? []).length) {
      await supabase
        .from("orders")
        .update({ status: "embalagem", updated_at: new Date().toISOString() })
        .eq("id", pick_list_id)
        .eq("status", "em_separacao");
    }

    if (!resultados.length) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Nenhum item pôde ser confirmado.", {
        falhas,
        avisos,
      });
    }

    log.info("picking.confirmed", { pick_list_id, confirmados: resultados.length, falhas: falhas.length, pedido_completo: pedidoCompleto });
    return new Response(
      JSON.stringify({
        success: true,
        pick_list_id,
        confirmados: resultados.length,
        itens: resultados,
        falhas,
        avisos,
        pedido_completo: pedidoCompleto,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "picking-confirm");
  }
}),
);
