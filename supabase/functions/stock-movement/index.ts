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
  semValidacao,
} from "../_shared/envelope.ts";
import { withLogging } from "../_shared/logger.ts";
import { StockMovementActionSchema } from "../_shared/schemas.ts";

/**
 * Operação de estoque sobre as tabelas que existem em produção:
 *   `estoque_posicao` (saldos por posição), `lotes` (quantidade_atual),
 *   `rastreamento_historico` (trilha de auditoria) e `stock_alerts`.
 *
 * Antes usava `stock_balances`, `stock_reservations` e `notifications`, que
 * não existem: todas as actions morriam com 42P01. Além disso `get_movements`
 * consultava `stock_movements` (existe, porém vazia e sem trilha) — a trilha
 * real do app é `rastreamento_historico` (`src/services/movimentacaoService.ts`).
 *
 * Saldo é mantido pelo RPC `move_stock` quando há lote (mesmo caminho do app);
 * sem lote, o delta é aplicado direto na linha de `estoque_posicao`.
 */
type Cliente = any;

const TIPOS = ["entrada", "saida", "transferencia", "ajuste"] as const;

function corpoValido(corpo: unknown):
  | { ok: true; action: string; data: Record<string, unknown> }
  | { ok: false; mensagem: string } {
  if (!corpo || typeof corpo !== "object") {
    return { ok: false, mensagem: "Corpo deve ser um objeto JSON." };
  }
  const { action, data } = corpo as { action?: unknown; data?: unknown };
  if (typeof action !== "string" || !action) {
    return { ok: false, mensagem: "Campo `action` é obrigatório." };
  }
  if (data !== undefined && (typeof data !== "object" || data === null)) {
    return { ok: false, mensagem: "Campo `data` deve ser um objeto." };
  }
  return { ok: true, action, data: (data ?? {}) as Record<string, unknown> };
}

async function exigirNumero(valor: unknown, campo: string): Promise<number> {
  const numero = typeof valor === "string" ? Number(valor) : (valor as number);
  if (typeof numero !== "number" || !Number.isFinite(numero) || numero === 0) {
    throw new Error(`Campo \`${campo}\` deve ser um número diferente de zero.`);
  }
  return numero;
}

async function exigirTexto(valor: unknown, campo: string): Promise<string> {
  if (typeof valor !== "string" || !valor.trim()) {
    throw new Error(`Campo \`${campo}\` é obrigatório.`);
  }
  return valor.trim();
}

async function saldoDoProduto(supabase: Cliente, produtoId: string): Promise<number> {
  const { data, error } = await supabase
    .from("estoque_posicao")
    .select("quantidade")
    .eq("produto_id", produtoId);
  if (error) throw error;
  return ((data ?? []) as { quantidade: number | null }[]).reduce(
    (soma, linha) => soma + (linha.quantidade ?? 0),
    0,
  );
}

async function aplicarDelta(
  supabase: Cliente,
  produtoId: string,
  posicaoId: string,
  loteId: string | null,
  delta: number,
  operadorId: string | null,
): Promise<void> {
  if (loteId) {
    const { error } = await supabase.rpc("move_stock", {
      p_lote_id: loteId,
      p_from_posicao_id: delta < 0 ? posicaoId : null,
      p_to_posicao_id: delta > 0 ? posicaoId : null,
      p_quantidade: Math.abs(delta),
      // Etapa 174: sob service_role auth.uid() e nulo; move_stock exige o operador da sessao
      // validada por `usuarioDaSessao` — antes ia `null` e o RPC recusava toda movimentacao.
      p_operador_id: operadorId,
      // Etapa 198: "entrada"/"saida" nao existem no enum tipo_evento_rastreamento.
      // move_stock usa o valor para atualizar lotes (+/- quantidade).
      p_tipo_evento: delta > 0 ? "recebimento_nf" : "separacao",
      p_descricao: "stock-movement",
    });
    if (error) throw error;
    return;
  }

  // `estoque_posicao.version` é incrementada pelo trigger `trg_estoque_posicao_version`,
  // mas ninguém lia: duas movimentações simultâneas na mesma posição liam o mesmo saldo e
  // a segunda gravava por cima da primeira — uma das quantidades sumia. Agora o UPDATE só
  // vale se a linha ainda estiver na versão lida; se não estiver, relê e refaz a conta.
  for (let tentativa = 1; tentativa <= 3; tentativa++) {
    const { data: atual, error: erroBusca } = await supabase
      .from("estoque_posicao")
      .select("id, quantidade, version")
      .eq("produto_id", produtoId)
      .eq("posicao_id", posicaoId)
      .is("lote_id", null)
      .maybeSingle();
    if (erroBusca) throw erroBusca;

    const quantidadeAtual = (atual?.quantidade as number | null) ?? 0;
    const novoSaldo = quantidadeAtual + delta;
    if (novoSaldo < 0) {
      throw new Error(
        `Saldo insuficiente na posição: disponível ${quantidadeAtual}, pedido ${Math.abs(delta)}.`,
      );
    }

    if (atual?.id) {
      const { data: gravado, error } = await supabase
        .from("estoque_posicao")
        .update({ quantidade: novoSaldo, updated_at: new Date().toISOString() })
        .eq("id", atual.id)
        .eq("version", atual.version)
        .select("id");
      if (error) throw error;
      if (gravado && gravado.length > 0) return;
      continue;
    }

    const { error: erroInsert } = await supabase.from("estoque_posicao").insert({
      produto_id: produtoId,
      posicao_id: posicaoId,
      lote_id: null,
      quantidade: novoSaldo,
    });
    // 23505: outra sessão criou a mesma linha entre a leitura e o insert — relê e soma nela.
    if (erroInsert && erroInsert.code !== "23505") throw erroInsert;
    if (!erroInsert) return;
  }

  throw new Error(
    "Não foi possível gravar o saldo: a posição está sendo alterada por outra operação. Tente de novo.",
  );
}

async function registrarTrilha(
  supabase: Cliente,
  dados: {
    produto_id: string;
    posicao_id: string | null;
    lote_id: string | null;
    tipo_evento: string;
    quantidade: number;
    descricao: string | null;
    operador_id: string | null;
  },
): Promise<void> {
  const { error } = await supabase.from("rastreamento_historico").insert(dados);
  if (error) throw error;
}

async function alertarSeBaixo(supabase: Cliente, produtoId: string): Promise<boolean> {
  const { data: produto, error } = await supabase
    .from("produtos")
    .select("id, sku, nome, ponto_pedido")
    .eq("id", produtoId)
    .maybeSingle();
  if (error) throw error;
  if (!produto?.ponto_pedido) return false;

  const total = await saldoDoProduto(supabase, produtoId);
  if (total > produto.ponto_pedido) return false;

  const { error: erroAlerta } = await supabase.from("stock_alerts").insert({
    product_id: produtoId,
    type: "stock_low",
    severity: total === 0 ? "critical" : "warning",
    message: `${produto.sku} — ${produto.nome}: ${total} em estoque após movimentação, ` +
      `ponto de pedido ${produto.ponto_pedido}`,
    status: "active",
  });
  if (erroAlerta) throw erroAlerta;
  return true;
}

Deno.serve(
  withLogging("stock-movement", async (req, log) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  // service_role nao passa por RLS: sem conferir o papel, qualquer conta com login mexia em saldo.
  const autorizacao = await exigirPapel(req, ["admin", "supervisor", "operador"]);
  if (autorizacao instanceof Response) return autorizacao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, StockMovementActionSchema);
    if (!parsed.ok) return parsed.resposta;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);
    const { action } = parsed.data;
    const data = parsed.data.data as Record<string, unknown>;

    switch (action) {
      case "create_movement": {
        const produtoId = await exigirTexto(data.produto_id, "produto_id");
        const tipo = String(data.type ?? "").trim();
        if (!TIPOS.includes(tipo as (typeof TIPOS)[number])) {
          return semValidacao(
            req,
            { tipo: [tipo || "ausente"] },
            `Campo \`type\` deve ser um de: ${TIPOS.join(", ")}.`,
          );
        }
        const quantidade = await exigirNumero(data.quantity, "quantity");
        const origem = typeof data.from_posicao_id === "string" ? data.from_posicao_id : null;
        const destino = typeof data.to_posicao_id === "string" ? data.to_posicao_id : null;
        const loteId = typeof data.lote_id === "string" ? data.lote_id : null;
        const descricao = typeof data.descricao === "string" ? data.descricao : null;

        if (tipo === "transferencia" && (!origem || !destino)) {
          return semValidacao(req, {}, "Transferência exige `from_posicao_id` e `to_posicao_id`.");
        }
        if (tipo !== "transferencia" && !origem && !destino) {
          return semValidacao(
            req,
            {},
            "Informe `to_posicao_id` (entrada) ou `from_posicao_id` (saída).",
          );
        }

        const valor = Math.abs(quantidade);
        if (tipo === "transferencia") {
          await aplicarDelta(supabase, produtoId, origem!, loteId, -valor, autor);
          await aplicarDelta(supabase, produtoId, destino!, loteId, valor, autor);
        } else if (tipo === "entrada") {
          await aplicarDelta(supabase, produtoId, destino!, loteId, valor, autor);
        } else if (tipo === "saida") {
          await aplicarDelta(supabase, produtoId, origem ?? destino!, loteId, -valor, autor);
        } else {
          const posicao = destino ?? origem!;
          await aplicarDelta(supabase, produtoId, posicao, loteId, quantidade, autor);
        }

        await registrarTrilha(supabase, {
          produto_id: produtoId,
          posicao_id: destino ?? origem,
          lote_id: loteId,
          tipo_evento: tipo,
          quantidade,
          descricao,
          operador_id: autor,
        });

        const alertaGerado = await alertarSeBaixo(supabase, produtoId);
        const saldo = await saldoDoProduto(supabase, produtoId);

        log.info("stock.movement.created", { produto_id: produtoId, tipo, quantidade, saldo_total: saldo });

        return new Response(
          JSON.stringify({
            success: true,
            produto_id: produtoId,
            tipo,
            quantidade,
            saldo_total: saldo,
            alerta_estoque_baixo: alertaGerado,
          }),
          { headers },
        );
      }

      case "get_balance": {
        const produtoId = typeof data.product_id === "string" ? data.product_id : null;
        const posicaoId = typeof data.location_id === "string" ? data.location_id : null;

        let query = supabase
          .from("estoque_posicao")
          .select(
            "id, produto_id, posicao_id, lote_id, quantidade, data_entrada, updated_at, posicoes_estoque(codigo), lotes(numero_lote, data_validade)",
          )
          .order("updated_at", { ascending: false })
          .limit(1000);
        if (produtoId) query = query.eq("produto_id", produtoId);
        if (posicaoId) query = query.eq("posicao_id", posicaoId);

        const { data: saldos, error } = await query;
        if (error) throw error;

        const linhas = (saldos ?? []) as { quantidade: number | null }[];
        return new Response(
          JSON.stringify({
            success: true,
            saldos,
            total_quantidade: linhas.reduce((soma, linha) => soma + (linha.quantidade ?? 0), 0),
            total_linhas: linhas.length,
          }),
          { headers },
        );
      }

      case "get_movements": {
        const limit = Math.min(Number(data.limit) || 50, 500);
        let query = supabase
          .from("rastreamento_historico")
          .select(
            "id, produto_id, posicao_id, lote_id, tipo_evento, quantidade, descricao, operador_id, created_at, produtos(nome, sku), lotes(numero_lote), prova:lotes()",
          )
          // E314: anti-join — movimentacao de lote de prova fora do historico.
          .eq("prova.eh_teste", true)
          .is("prova", null)
          .order("created_at", { ascending: false })
          .limit(limit);
        if (typeof data.product_id === "string") query = query.eq("produto_id", data.product_id);
        if (typeof data.type === "string") query = query.eq("tipo_evento", data.type);
        if (typeof data.start_date === "string") query = query.gte("created_at", data.start_date);
        if (typeof data.end_date === "string") query = query.lte("created_at", data.end_date);
        if (typeof data.location_id === "string") query = query.eq("posicao_id", data.location_id);

        const { data: movimentos, error } = await query;
        if (error) throw error;

        return new Response(JSON.stringify({ success: true, movements: movimentos }), { headers });
      }

      default:
        return semValidacao(
          req,
          { acoes: ["create_movement", "get_balance", "get_movements"] },
          `Ação desconhecida: ${action}.`,
        );
    }
  } catch (error) {
    if (
      error instanceof Error && /insuficiente|obrigatório|diferente de zero/i.test(error.message)
    ) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, error.message);
    }
    return erroInterno(req, error, "stock-movement");
  }
}),
);
