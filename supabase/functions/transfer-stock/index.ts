// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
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
import { TransferStockSchema } from "../_shared/schemas.ts";

/**
 * Move saldo entre posições usando o RPC `move_stock`, que já é a rota do app
 * (`src/services/movimentacaoService.ts:64`).
 *
 * Antes mexia em `location_stock` e `stock_transfers` — nenhuma existe — então a
 * função sempre estourava "Estoque insuficiente na origem" mesmo com saldo real.
 * RPC `transferir_estoque` também não serve: ele grava em `movimentacoes_estoque`,
 * tabela ausente, e faz `ON CONFLICT (produto_id, posicao_id)` que o índice de
 * `estoque_posicao` não cobre.
 */
type Cliente = any;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, TransferStockSchema);
    if (!parsed.ok) return parsed.resposta;
    const { productId, fromLocation, toLocation, quantity, userId } = parsed.data as {
      productId: string;
      fromLocation: string;
      toLocation: string;
      quantity: number;
      userId?: string;
    };

    if (fromLocation === toLocation) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Origem e destino são a mesma posição.");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = (await usuarioDaSessao(req)) ?? userId ?? null;

    const { data: origem, error: erroOrigem } = await supabase
      .from("estoque_posicao")
      .select("id, lote_id, quantidade")
      .eq("produto_id", productId)
      .eq("posicao_id", fromLocation)
      .maybeSingle();
    if (erroOrigem) throw erroOrigem;
    if (!origem) {
      return erro(req, 404, CODIGOS.NOT_FOUND, "Sem saldo do produto na posição de origem.");
    }
    if (Number(origem.quantidade) < quantity) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, "Saldo insuficiente na origem.", {
        disponivel: Number(origem.quantidade),
        solicitado: quantity,
      });
    }

    const { error: erroMovimento } = await supabase.rpc("move_stock", {
      p_lote_id: origem.lote_id,
      p_from_posicao_id: fromLocation,
      p_to_posicao_id: toLocation,
      p_quantidade: quantity,
      p_operador_id: autor,
      // Etapa 174: "transferencia" nao existe em tipo_evento_rastreamento e move_stock converte
      // p_tipo_evento com cast — a chamada morria com 22P02 em todo movimento.
      p_tipo_evento: "armazenamento",
      p_descricao: `Transferência de ${quantity} un (${productId})`,
    });
    if (erroMovimento) throw erroMovimento;

    const { data: destino } = await supabase
      .from("estoque_posicao")
      .select("id, quantidade")
      .eq("produto_id", productId)
      .eq("posicao_id", toLocation)
      .maybeSingle();

    return new Response(
      JSON.stringify({
        success: true,
        transferencia: {
          produto_id: productId,
          lote_id: origem.lote_id,
          origem: fromLocation,
          destino: toLocation,
          quantidade: quantity,
          saldo_destino: destino ? Number(destino.quantidade) : null,
          operador_id: autor,
        },
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "transfer-stock");
  }
});
