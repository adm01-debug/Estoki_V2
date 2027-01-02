import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import { enfileirarOp } from "@/lib/offlineQueue";
import type { Movimentacao, MovimentacaoInput, TipoMovimentacao } from "@/types/movimentacao";

/** V064: operacao enfileirada para reenvio quando a conexao voltar. */
async function enfileirarMovimentacao(input: MovimentacaoInput) {
  await enfileirarOp({
    table: "movimentacoes_offline",
    type: "insert",
    data: {
      kind: input.lote_id ? "move_stock" : "registrar_movimentacao_produto",
      input,
    },
  });
}

async function buscarPosicao(codigo: string): Promise<string> {
  const { data } = await supabase
    .from("posicoes_estoque")
    .select("id")
    .eq("codigo", codigo)
    .maybeSingle();
  // Codigo que nao existe nao pode virar "sem posicao": a RPC aplicaria so o outro lado.
  if (!data) throw new Error(`Posição "${codigo}" não encontrada`);
  return data.id;
}

/** Codigos de posicao -> UUID e o tipo a enviar; usado no envio online e no reenvio offline. */
export async function resolverMovimentacao(input: MovimentacaoInput) {
  const toPosicaoId =
    input.to_posicao_id || (input.localizacao ? await buscarPosicao(input.localizacao) : null);
  // A tela manual coleta o codigo da posicao (`localizacao_origem`), nao o UUID.
  const fromPosicaoId =
    input.from_posicao_id ||
    (input.localizacao_origem ? await buscarPosicao(input.localizacao_origem) : null);

  // `transferencia` nao existe no enum `tipo_evento_rastreamento`
  // (src/integrations/supabase/types.ts). O `move_stock` recebe o evento `armazenamento`.
  const tipoEvento = input.tipo === "transferencia" ? "armazenamento" : input.tipo;

  // Sem lote, a RPC so debita a origem quando o tipo e `transferencia`; `armazenamento`
  // apenas soma no destino. Alocacao com origem e um deslocamento entre posicoes.
  const tipoSemLote =
    input.tipo === "transferencia" || (input.tipo === "armazenamento" && fromPosicaoId)
      ? "transferencia"
      : input.tipo;

  return { toPosicaoId, fromPosicaoId, tipoEvento, tipoSemLote };
}

export const movimentacaoService = {
  async getAll(options?: {
    page?: number;
    pageSize?: number;
    dataInicio?: Date | string;
    dataFim?: Date | string;
  }) {
    const { page = 1, pageSize = 50, dataInicio, dataFim } = options || {};
    // F377: o total vem de count("planned"), que usa o plano estimado do Postgres
    // em vez de varrer a tabela a cada troca de pagina. Em tabela append-only
    // (rastreamento_historico) a estimativa fica proxima do real.
    const from = (page - 1) * pageSize;
    const to = from + pageSize - 1;

    let query = supabase.from("rastreamento_historico").select(
      `
        *,
        produtos (nome),
        lotes (numero_lote),
        profiles:operador_id (nome),
        prova:lotes()
      `,
      { count: "planned" }
    );
    // E314: anti-join — movimentacao de lote de prova fora da lista e do total.
    query = query.eq("prova.eh_teste", true).is("prova", null);

    if (dataInicio) query = query.gte("created_at", new Date(dataInicio).toISOString());
    if (dataFim) query = query.lte("created_at", new Date(dataFim).toISOString());

    const { data, error, count } = await query
      .order("created_at", { ascending: false })
      .range(from, to);

    if (error) {
      logger.error("Erro ao buscar movimentações", error);
      throw error;
    }

    const mapped = (data || []).map((mov) => ({
      id: mov.id,
      tipo: mov.tipo_evento as TipoMovimentacao,
      produto_id: mov.produto_id || undefined,
      produto_nome: mov.produtos?.nome || undefined,
      lote_id: mov.lote_id || undefined,
      lote_numero: mov.lotes?.numero_lote || undefined,
      quantidade: mov.quantidade || 0,
      localizacao: mov.localizacao || undefined,
      descricao: mov.descricao,
      operador_id: mov.operador_id || undefined,
      operador_nome: mov.profiles?.nome || undefined,
      created_at: mov.created_at,
    }));

    return { data: mapped as Movimentacao[], total: count || 0 };
  },

  // V064: devolve `offline: true` quando a operacao foi enfileirada em vez de gravada.
  async registrar(
    input: MovimentacaoInput & { operador_id: string }
  ): Promise<{ offline?: true } | void> {
    // V064: sem rede a chamada abaixo falharia e a movimentacao seria perdida.
    // Enfileira em `wms-pending-ops`; `syncPendingOps` reenvia quando a conexao volta.
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      await enfileirarMovimentacao(input);
      return { offline: true as const };
    }

    const { fromPosicaoId, toPosicaoId, tipoEvento, tipoSemLote } =
      await resolverMovimentacao(input);

    if (input.lote_id) {
      // Full move_stock RPC path
      const { error: rpcError } = await supabase.rpc("move_stock", {
        p_lote_id: input.lote_id,
        p_from_posicao_id: fromPosicaoId,
        p_to_posicao_id: toPosicaoId,
        p_quantidade: input.quantidade,
        p_operador_id: input.operador_id,
        p_tipo_evento: tipoEvento,
        p_descricao: input.descricao,
      } as any);
      if (rpcError) {
        logger.error("Erro ao registrar movimentação via RPC", rpcError, { input });
        throw rpcError;
      }
    } else if (input.produto_id && (toPosicaoId || fromPosicaoId)) {
      // Sem lote: a aritmetica do saldo e do banco (RPC F707). O upsert que ficava
      // aqui gravava `quantidade: input.quantidade`, entao o DO UPDATE trocava o
      // saldo da posicao em vez de somar — entrada de 10 numa posicao com 50
      // deixava 10 — e ignorava o `tipo`, fazendo saida tambem sobrescrever.
      // `src/integrations/supabase/types.ts` e gerado e ainda nao conhece esta RPC
      // (regeneracao esta em PR aberta de outra sessao), por isso o cast no nome.
      const { error: rpcError } = await supabase.rpc(
        "registrar_movimentacao_produto" as never,
        {
          p_produto_id: input.produto_id,
          p_quantidade: input.quantidade,
          p_tipo: tipoSemLote,
          p_descricao: input.descricao,
          p_posicao_destino: toPosicaoId,
          p_posicao_origem: fromPosicaoId,
        } as never
      );
      if (rpcError) {
        logger.error("Erro ao registrar movimentação sem lote", rpcError, { input });
        throw rpcError;
      }
    } else {
      throw new Error(
        "produto_id + posicao ou lote_id são obrigatórios para registrar movimentação"
      );
    }
  },

  async getByProduto(produtoId: string) {
    const { data, error } = await supabase
      .from("rastreamento_historico")
      .select(
        `
        *,
        produtos (nome),
        lotes (numero_lote, eh_teste),
        profiles:operador_id (nome)
      `
      )
      .eq("produto_id", produtoId)
      .order("created_at", { ascending: false })
      .limit(5_000);

    if (error) {
      logger.error("Erro ao buscar movimentações por produto", error, { produtoId });
      throw error;
    }

    return (data || [])
      .filter((m) => !m.lotes?.eh_teste)
      .map((mov) => ({
        id: mov.id,
        tipo: mov.tipo_evento as TipoMovimentacao,
        produto_id: mov.produto_id || undefined,
        produto_nome: mov.produtos?.nome || undefined,
        lote_id: mov.lote_id || undefined,
        lote_numero: mov.lotes?.numero_lote || undefined,
        quantidade: mov.quantidade || 0,
        localizacao: mov.localizacao || undefined,
        descricao: mov.descricao,
        operador_id: mov.operador_id || undefined,
        operador_nome: mov.profiles?.nome || undefined,
        created_at: mov.created_at,
      })) as Movimentacao[];
  },

  async getByLote(loteId: string) {
    const { data, error } = await supabase
      .from("rastreamento_historico")
      .select(
        `
        *,
        produtos (nome),
        lotes (numero_lote),
        profiles:operador_id (nome)
      `
      )
      .eq("lote_id", loteId)
      .order("created_at", { ascending: false })
      .limit(5_000);

    if (error) {
      logger.error("Erro ao buscar movimentações por lote", error, { loteId });
      throw error;
    }

    return (data || []).map((mov) => ({
      id: mov.id,
      tipo: mov.tipo_evento as TipoMovimentacao,
      produto_id: mov.produto_id || undefined,
      produto_nome: mov.produtos?.nome || undefined,
      lote_id: mov.lote_id || undefined,
      lote_numero: mov.lotes?.numero_lote || undefined,
      quantidade: mov.quantidade || 0,
      localizacao: mov.localizacao || undefined,
      descricao: mov.descricao,
      operador_id: mov.operador_id || undefined,
      operador_nome: mov.profiles?.nome || undefined,
      created_at: mov.created_at,
    })) as Movimentacao[];
  },
};
