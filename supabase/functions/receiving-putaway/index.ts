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
import { ReceivingPutawaySchema } from "../_shared/schemas.ts";

/**
 * Endereça (putaway) os itens de um recebimento: lança a entrada em
 * `estoque_posicao` e registra em `rastreamento_historico`.
 *
 * Antes escrevia em `stock_movements` (com `location_id`/`movement_type` —
 * colunas que não existem) e em `location_stock` (tabela inexistente) com
 * `details` (coluna que `audit_log` não tem): nada era armazenado. Agora a
 * posição de destino é validada em `posicoes_estoque` e o item do recebimento
 * recebe `received_quantity` + `status`.
 */
type Cliente = any;

Deno.serve(
  withLogging("receiving-putaway", async (req, log) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // service_role nao passa por RLS: sem conferir o papel, qualquer conta com login mexia em saldo.
  const autorizacao = await exigirPapel(req, ["admin", "supervisor", "operador"]);
  if (autorizacao instanceof Response) return autorizacao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, ReceivingPutawaySchema);
    if (!parsed.ok) return parsed.resposta;
    const { receiving_id, items, putaway_by, lote_id } = parsed.data as {
      receiving_id: string;
      items: { receiving_item_id: string; location_id: string; quantity: number }[];
      putaway_by?: string;
      lote_id?: string;
    };

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = (await usuarioDaSessao(req)) ?? putaway_by ?? null;

    const { data: recebimento, error: erroRecebimento } = await supabase
      .from("receivings")
      .select("id, receiving_number, status")
      .eq("id", receiving_id)
      .maybeSingle();
    if (erroRecebimento) throw erroRecebimento;
    if (!recebimento) {
      return erro(req, 404, CODIGOS.NOT_FOUND, `Recebimento ${receiving_id} não encontrado.`);
    }

    const armazenados: Record<string, unknown>[] = [];
    const falhas: Record<string, unknown>[] = [];
    const avisos: string[] = [];

    for (const item of items) {
      const { data: itemRecebimento, error: erroItem } = await supabase
        .from("receiving_items")
        .select("id, product_id, receiving_id, expected_quantity, received_quantity")
        .eq("id", item.receiving_item_id)
        .maybeSingle();
      if (erroItem) throw erroItem;
      if (!itemRecebimento || itemRecebimento.receiving_id !== receiving_id) {
        falhas.push({
          receiving_item_id: item.receiving_item_id,
          motivo: "item não pertence a este recebimento",
        });
        continue;
      }

      const { data: posicao } = await supabase
        .from("posicoes_estoque")
        .select("id, codigo, status")
        .eq("id", item.location_id)
        .maybeSingle();
      if (!posicao) {
        falhas.push({
          receiving_item_id: item.receiving_item_id,
          motivo: "posição de destino não existe",
        });
        continue;
      }
      if (posicao.status && posicao.status !== "livre") {
        falhas.push({
          receiving_item_id: item.receiving_item_id,
          motivo: `posição ${posicao.codigo} está ${posicao.status}`,
        });
        continue;
      }

      // O filtro por lote não é detalhe: sem ele a busca casava com a linha de QUALQUER
      // lote do mesmo produto na mesma posição e a quantidade entrava no lote errado,
      // enquanto o insert abaixo sempre grava `lote_id`. O `version` fecha o lost update
      // (dois armazenamentos simultâneos liam o mesmo saldo e um sobrescrevia o outro).
      const busca = supabase
        .from("estoque_posicao")
        .select("id, quantidade, version")
        .eq("produto_id", itemRecebimento.product_id)
        .eq("posicao_id", item.location_id)
        .limit(1);
      const { data: existente } = await (lote_id
        ? busca.eq("lote_id", lote_id)
        : busca.is("lote_id", null)
      ).maybeSingle();

      if (existente) {
        const { data: gravado, error: erroSaldo } = await supabase
          .from("estoque_posicao")
          .update({
            quantidade: Number(existente.quantidade) + item.quantity,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existente.id)
          .eq("version", existente.version)
          .select("id");
        if (erroSaldo) {
          falhas.push({ receiving_item_id: item.receiving_item_id, motivo: erroSaldo.message });
          continue;
        }
        if (!gravado || gravado.length === 0) {
          falhas.push({
            receiving_item_id: item.receiving_item_id,
            motivo: "saldo da posição alterado por outra operação; refaça a armazenagem do item",
          });
          continue;
        }
      } else {
        const { error: erroSaldo } = await supabase.from("estoque_posicao").insert({
          produto_id: itemRecebimento.product_id,
          posicao_id: item.location_id,
          lote_id: lote_id ?? null,
          quantidade: item.quantity,
          data_entrada: new Date().toISOString(),
        });
        if (erroSaldo) {
          falhas.push({ receiving_item_id: item.receiving_item_id, motivo: erroSaldo.message });
          continue;
        }
      }

      const { error: erroRastreio } = await supabase.from("rastreamento_historico").insert({
        produto_id: itemRecebimento.product_id,
        posicao_id: item.location_id,
        // Etapa 198: tipo correto para armazenagem (putaway). "entrada" nao existe
        // no enum tipo_evento_rastreamento — causava constraint error silenciado.
        tipo_evento: "armazenamento",
        quantidade: item.quantity,
        descricao: `Putaway do recebimento ${recebimento.receiving_number ?? receiving_id}`,
        operador_id: autor,
      });
      // Etapa 294: o saldo ja foi lancado acima; erro de rastreio vira aviso nao-bloqueante.
      // Com tipo_evento correto este bloco so dispara em erros reais (permissao, conexao).
      if (erroRastreio) {
        console.error("rastreamento_historico:", erroRastreio.message);
        avisos.push(`rastreamento não registrado: ${erroRastreio.message}`);
      }

      const { error: erroItemUpdate } = await supabase
        .from("receiving_items")
        .update({
          received_quantity: Number(itemRecebimento.received_quantity ?? 0) + item.quantity,
          status: "received",
          received_at: new Date().toISOString(),
        })
        .eq("id", item.receiving_item_id);
      if (erroItemUpdate) {
        falhas.push({ receiving_item_id: item.receiving_item_id, motivo: erroItemUpdate.message });
        continue;
      }

      armazenados.push({
        item_id: item.receiving_item_id,
        location_id: item.location_id,
        location_code: posicao.codigo,
        quantity: item.quantity,
      });
    }

    if (!armazenados.length) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Nenhum item pôde ser armazenado.", {
        falhas,
        avisos,
      });
    }

    const { data: pendentes } = await supabase
      .from("receiving_items")
      .select("id, status")
      .eq("receiving_id", receiving_id);
    let tudoArmazenado = (pendentes ?? []).every((p: Cliente) => p.status === "received");

    if (tudoArmazenado) {
      const { error: erroConclusao } = await supabase
        .from("receivings")
        .update({
          status: "completed",
          confirmed_at: new Date().toISOString(),
          confirmed_by: autor,
        })
        .eq("id", receiving_id);
      // Etapa 294: o saldo ja entrou; nao adianta derrubar a resposta (o cliente repetiria
      // e lancaria estoque duas vezes). O erro rebaixa o status reportado ao front.
      if (erroConclusao) {
        console.error("receivings (completed):", erroConclusao.message);
        avisos.push(`recebimento não marcado como concluído: ${erroConclusao.message}`);
        tudoArmazenado = false;
      }
    }

    const { error: erroAuditoria } = await supabase.from("audit_log").insert({
      action: "receiving_putaway",
      entity_type: "receiving",
      entity_id: receiving_id,
      entity_label: recebimento.receiving_number,
      user_id: autor,
      new_values: { itens_armazenados: armazenados.length, falhas: falhas.length },
    });
    if (erroAuditoria) console.error("audit_log (receiving_putaway):", erroAuditoria.message);

    log.info("receiving.putaway.done", { recebimento_id: receiving_id, armazenados: armazenados.length, falhas: falhas.length });
    return new Response(
      JSON.stringify({
        success: true,
        recebimento_id: receiving_id,
        itens_armazenados: armazenados,
        falhas,
        avisos,
        recebimento_concluido: tudoArmazenado,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "receiving-putaway");
  }
}),
);
