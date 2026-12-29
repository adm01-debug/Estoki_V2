import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import type {
  Romaneio,
  RomaneioInput,
  RomaneioItemInput,
  StatusRomaneio,
  StatusEntrega,
} from "../types";
import type { Tables, TablesUpdate } from "@/integrations/supabase/types";
import { canTransition, getNextStatuses } from "@/lib/state-machines";
import { buscarPaginado } from "@/lib/supabasePaginacao";

/** Espelha `RomaneioInput`/`RomaneioItemInput` (../types) — todo campo aqui opcional segue opcional lá. */
const RomaneioInputSchema = z.object({
  motorista: z.string().optional(),
  placa_veiculo: z.string().optional(),
  tipo_veiculo: z.string().optional(),
  data_prevista_entrega: z.string().optional(),
  rota: z.string().optional(),
  observacoes: z.string().optional(),
});

const RomaneioItemInputSchema = z.object({
  cliente: z.string().min(1),
  endereco_entrega: z.string().min(1),
  telefone_cliente: z.string().optional(),
  quantidade: z.number(),
  peso_kg: z.number().optional(),
  nf_saida: z.string().optional(),
  observacoes: z.string().optional(),
});

const ENTREGA_CONCLUIDA: StatusEntrega[] = ["entregue", "parcial"];

/** romaneio_itens nao tem coluna `status`: o estado da entrega vive em comprovantes_entrega. */
type RomaneioItemRow = Tables<"romaneio_itens">;

interface ComprovanteResumo {
  romaneio_item_id: string | null;
  status: StatusEntrega;
  created_at: string;
}

function contarItensConcluidos(comprovantes: ComprovanteResumo[]): number {
  return new Set(
    comprovantes
      .filter((c) => c.romaneio_item_id && ENTREGA_CONCLUIDA.includes(c.status))
      .map((c) => c.romaneio_item_id)
  ).size;
}

/**
 * E-149: `romaneio_itens` nao tem coluna de status — um item so esta resolvido
 * quando existe comprovante de entrega concluido para ele.
 */
async function resolverItens(romaneioId: string): Promise<{
  total: number;
  concluidos: number;
  todosEntregues: boolean;
}> {
  // `total` abaixo e o denominador de "todos entregues": romaneio com item alem do teto nunca
  // fechava, porque a contagem de entregues passava do total lido.
  const { linhas: itens } = await buscarPaginado((de, ate) =>
    supabase
      .from("romaneio_itens")
      .select("id")
      .eq("romaneio_id", romaneioId)
      .order("id")
      .range(de, ate)
  );

  const { linhas: comprovantes } = await buscarPaginado((de, ate) =>
    supabase
      .from("comprovantes_entrega")
      .select("romaneio_item_id, status")
      .eq("romaneio_id", romaneioId)
      .order("id")
      .range(de, ate)
  );

  const total = itens.length;
  const linhas = comprovantes as ComprovanteResumo[];
  const concluidos = contarItensConcluidos(linhas);
  const todosEntregues =
    total > 0 &&
    concluidos === total &&
    linhas.every((c) => c.romaneio_item_id && c.status === "entregue");

  return { total, concluidos, todosEntregues };
}

/**
 * E-149: nenhuma tela fecha o romaneio — o ultimo item entregue precisa levar o
 * romaneio a "entregue"/"parcial", senao o status final e inalcancavel.
 */
async function fecharRomaneioSeCompleto(romaneioId: string): Promise<void> {
  try {
    const { data: atual, error } = await supabase
      .from("romaneios")
      .select("status")
      .eq("id", romaneioId)
      .single();

    if (error || !atual) {
      logger.error("Erro ao ler romaneio para fechamento automatico", error, { romaneioId });
      return;
    }
    if (atual.status !== "confirmado" && atual.status !== "em_transito") return;

    const { total, concluidos, todosEntregues } = await resolverItens(romaneioId);
    if (total === 0 || concluidos < total) return;

    const alvo: StatusRomaneio = todosEntregues ? "entregue" : "parcial";
    if (!canTransition("romaneio", atual.status, alvo)) return;

    const { error: updateError } = await supabase
      .from("romaneios")
      .update({ status: alvo, data_retorno: new Date().toISOString() })
      .eq("id", romaneioId)
      .eq("status", atual.status);

    if (updateError) {
      logger.error("Erro ao fechar romaneio automaticamente", updateError, { romaneioId, alvo });
    }
  } catch (err) {
    // a entrega ja foi gravada; falhar aqui nao pode derrubar o registro
    logger.error("Erro ao avaliar fechamento automatico do romaneio", err, { romaneioId });
  }
}

async function sincronizarEntregasRealizadas(romaneioId: string): Promise<void> {
  let comprovantes: ComprovanteResumo[];
  try {
    const { linhas } = await buscarPaginado((de, ate) =>
      supabase
        .from("comprovantes_entrega")
        .select("romaneio_item_id, status")
        .eq("romaneio_id", romaneioId)
        .order("id")
        .range(de, ate)
    );
    comprovantes = linhas as ComprovanteResumo[];
  } catch (error) {
    logger.error("Erro ao recalcular entregas realizadas", error, { romaneioId });
    return;
  }

  const concluidos = contarItensConcluidos(comprovantes);

  const resultado = await supabase
    .from("romaneios")
    .update({ entregas_realizadas: concluidos })
    .eq("id", romaneioId)
    .select("id");

  if (resultado.error) {
    logger.error("Erro ao atualizar entregas realizadas", resultado.error, {
      romaneioId,
      concluidos,
    });
    return;
  }

  // Romaneio sumiu entre a leitura e o recálculo: a contagem ficaria presa no valor antigo.
  if (!resultado.data?.length) {
    logger.error("Romaneio nao encontrado ao sincronizar entregas realizadas", undefined, {
      romaneioId,
      concluidos,
    });
  }

  await fecharRomaneioSeCompleto(romaneioId);
}

export const shippingService = {
  async getRomaneios(): Promise<Romaneio[]> {
    // Romaneio alem do teto saia da tela de expedicao: carga em rota sem ninguem acompanhar.
    const { linhas } = await buscarPaginado((de, ate) =>
      supabase
        .from("romaneios")
        .select(
          `
        *,
        romaneio_itens (*),
        comprovantes_entrega (romaneio_item_id, status, created_at)
      `
        )
        .order("created_at", { ascending: false })
        .order("id")
        .range(de, ate)
    );

    return linhas.map((r) => {
      const comprovantes = [...((r.comprovantes_entrega || []) as ComprovanteResumo[])].sort(
        (a, b) => String(a.created_at).localeCompare(String(b.created_at))
      );
      const statusPorItem = new Map<string, StatusEntrega>();
      for (const comprovante of comprovantes) {
        if (comprovante.romaneio_item_id) {
          statusPorItem.set(comprovante.romaneio_item_id, comprovante.status);
        }
      }

      const itensRomaneio = (r.romaneio_itens || []) as RomaneioItemRow[];
      // Os itens sao a fonte da verdade: o cabecalho desnormalizado pode prometer paradas
      // que nunca foram cadastradas e inflava o "Pendentes" do painel.
      const totalEntregas = itensRomaneio.length;

      return {
        id: r.id,
        codigo: r.codigo,
        data_criacao: r.data_criacao,
        data_prevista_entrega: r.data_prevista_entrega || undefined,
        data_saida: r.data_saida || undefined,
        data_retorno: r.data_retorno || undefined,
        motorista: r.motorista || undefined,
        placa_veiculo: r.placa_veiculo || undefined,
        tipo_veiculo: r.tipo_veiculo || undefined,
        rota: r.rota || undefined,
        status: r.status as StatusRomaneio,
        total_entregas: totalEntregas,
        entregas_realizadas: Math.min(
          comprovantes.length > 0
            ? contarItensConcluidos(comprovantes)
            : r.entregas_realizadas || 0,
          totalEntregas
        ),
        total_volumes: r.total_volumes || 0,
        total_peso_kg: r.total_peso_kg || 0,
        itens: itensRomaneio.map((item) => ({
          id: item.id,
          romaneio_id: item.romaneio_id,
          cliente: item.cliente,
          endereco_entrega: item.endereco_entrega,
          telefone_cliente: item.telefone_cliente ?? undefined,
          quantidade: item.quantidade,
          peso_kg: item.peso_kg ?? undefined,
          ordem_entrega: item.ordem_entrega ?? undefined,
          nf_saida: item.nf_saida ?? undefined,
          observacoes: item.observacoes ?? undefined,
          status: statusPorItem.get(item.id) ?? "pendente",
        })),
      };
    });
  },

  async criarRomaneio(input: RomaneioInput, itens: RomaneioItemInput[] = []): Promise<Romaneio> {
    RomaneioInputSchema.parse(input);
    z.array(RomaneioItemInputSchema).parse(itens);

    const codigo = `ROM-${Date.now().toString(36).toUpperCase()}`;
    const totalVolumes = itens.reduce((acc, item) => acc + (item.quantidade || 0), 0);
    const totalPeso = itens.reduce((acc, item) => acc + (item.peso_kg || 0), 0);

    // A policy de SELECT de romaneios filtra por responsavel_id. Sem gravar o
    // criador no insert, o romaneio nascia invisivel para quem o criou.
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data, error } = await supabase
      .from("romaneios")
      .insert({
        codigo,
        motorista: input.motorista,
        placa_veiculo: input.placa_veiculo,
        tipo_veiculo: input.tipo_veiculo,
        data_prevista_entrega: input.data_prevista_entrega,
        rota: input.rota,
        observacoes: input.observacoes,
        status: "rascunho",
        responsavel_id: user?.id ?? null,
        total_entregas: itens.length,
        total_volumes: totalVolumes,
        total_peso_kg: totalPeso,
      })
      .select()
      .single();

    if (error) {
      logger.error("Erro ao criar romaneio", error);
      throw error;
    }

    if (itens.length > 0) {
      const { error: itensError } = await supabase.from("romaneio_itens").insert(
        itens.map((item, index) => ({
          romaneio_id: data.id,
          cliente: item.cliente,
          endereco_entrega: item.endereco_entrega,
          telefone_cliente: item.telefone_cliente || null,
          quantidade: item.quantidade,
          peso_kg: item.peso_kg ?? null,
          nf_saida: item.nf_saida || null,
          observacoes: item.observacoes || null,
          ordem_entrega: index + 1,
        }))
      );

      if (itensError) {
        logger.error("Erro ao inserir itens do romaneio", itensError, { romaneioId: data.id });
        await supabase.from("romaneios").delete().eq("id", data.id);
        throw itensError;
      }
    }

    return data as any;
  },

  async confirmarRomaneio(id: string): Promise<void> {
    const { data: atual, error: fetchError } = await supabase
      .from("romaneios")
      .select("status, total_entregas")
      .eq("id", id)
      .single();

    if (fetchError) {
      logger.error("Erro ao buscar romaneio para confirmar", fetchError, { id });
      throw fetchError;
    }
    if (!atual) {
      throw new Error("Romaneio não encontrado");
    }
    if (atual.status !== "rascunho") {
      throw new Error("Somente romaneios em rascunho podem ser confirmados");
    }
    if ((atual.total_entregas || 0) <= 0) {
      throw new Error("Adicione ao menos um item ao romaneio antes de confirmar");
    }

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError || !user) throw new Error("Nao autenticado");

    const { data, error } = await supabase
      .from("romaneios")
      .update({ status: "confirmado", responsavel_id: user.id })
      .eq("id", id)
      .eq("status", "rascunho")
      .select("id");

    if (error) {
      logger.error("Erro ao confirmar romaneio", error, { id });
      throw error;
    }
    if (!data || data.length === 0) {
      throw new Error("Romaneio já foi alterado por outro usuário; tente novamente");
    }
  },

  async atualizarStatus(id: string, status: StatusRomaneio): Promise<void> {
    const { data: atual, error: fetchError } = await supabase
      .from("romaneios")
      .select("status, version")
      .eq("id", id)
      .single();

    if (fetchError) {
      logger.error("Erro ao buscar romaneio para atualizar status", fetchError, { id, status });
      throw fetchError;
    }
    if (!atual) {
      throw new Error("Romaneio não encontrado");
    }
    if (!canTransition("romaneio", atual.status, status)) {
      const permitidos = getNextStatuses("romaneio", atual.status);
      throw new Error(
        permitidos.length
          ? `Romaneio com status "${atual.status}" não pode ir para "${status}". Permitido: ${permitidos.join(", ")}`
          : `Romaneio com status "${atual.status}" não aceita mais mudança de status`
      );
    }

    if (status === "entregue") {
      const { total, concluidos } = await resolverItens(id);
      if (total > 0 && concluidos < total) {
        throw new Error(
          `${total - concluidos} de ${total} itens ainda estão sem entrega registrada. ` +
            `Registre a entrega de cada item ou finalize como "parcial".`
        );
      }
    }

    const updates: TablesUpdate<"romaneios"> = { status };
    if (status === "em_transito") {
      updates.data_saida = new Date().toISOString();
    } else if (status === "entregue" || status === "parcial") {
      updates.data_retorno = new Date().toISOString();
    }

    const { data, error } = await supabase
      .from("romaneios")
      .update(updates)
      .eq("id", id)
      // lock otimista: trg_romaneios_version incrementa `version` a cada update
      .eq("version", atual.version)
      .select("id");

    if (error) {
      logger.error("Erro ao atualizar status do romaneio", error, { id, status });
      throw error;
    }
    if (!data || data.length === 0) {
      throw new Error("Romaneio alterado por outro usuário; recarregue a lista e tente de novo");
    }

    // Etapa 162: ao despachar, baixar estoque via move_stock para cada item com lote_id
    if (status === "em_transito") {
      const { data: authData } = await supabase.auth.getUser();
      const operadorId = authData?.user?.id ?? null;

      // Item fora do teto nao tinha baixa: o lote continuava com saldo depois de sair na carga.
      const { linhas: itens } = await buscarPaginado((de, ate) =>
        supabase
          .from("romaneio_itens")
          .select("id, lote_id, quantidade")
          .eq("romaneio_id", id)
          .not("lote_id", "is", null)
          .order("id")
          .range(de, ate)
      );

      // Não bloqueia o despacho — estoque pode ser ajustado manualmente
      if (itens.length > 0) {
        for (const item of itens) {
          if (!item.lote_id) continue;

          // Buscar posição atual do lote
          const { data: posicoes } = await supabase
            .from("estoque_posicao")
            .select("posicao_id, quantidade")
            .eq("lote_id", item.lote_id)
            .gt("quantidade", 0)
            .order("quantidade", { ascending: false })
            .limit(1);

          const posicaoId = posicoes?.[0]?.posicao_id ?? null;

          const { error: moveErr } = await supabase.rpc("move_stock", {
            p_lote_id: item.lote_id,
            p_from_posicao_id: posicaoId,
            p_to_posicao_id: null,
            p_quantidade: item.quantidade,
            p_operador_id: operadorId,
            p_tipo_evento: "saida_transporte",
            p_descricao: `Despacho romaneio #${id}`,
            // types.ts gerado declara os uuid como obrigatórios, mas a RPC aceita null
            // (mesmo cast usado em movimentacaoService.registrar).
          } as any);

          if (moveErr) {
            logger.error("Erro ao baixar estoque do item do romaneio", moveErr, {
              romaneio_id: id,
              item_id: item.id,
              lote_id: item.lote_id,
            });
            // Não bloqueia — log basta para auditoria; ajuste manual se necessário
          }
        }
      }
    }
  },

  async cancelarRomaneio(id: string, motivo?: string): Promise<void> {
    const { data: atual, error: fetchError } = await supabase
      .from("romaneios")
      .select("status")
      .eq("id", id)
      .single();

    if (fetchError) {
      logger.error("Erro ao buscar romaneio para cancelar", fetchError, { id });
      throw fetchError;
    }
    if (!atual) {
      throw new Error("Romaneio não encontrado");
    }
    if (atual.status === "entregue" || atual.status === "cancelado") {
      throw new Error("Este romaneio não pode ser cancelado");
    }

    const updates: TablesUpdate<"romaneios"> = { status: "cancelado" };
    if (motivo) {
      updates.observacoes = motivo;
    }

    const { data, error } = await supabase
      .from("romaneios")
      .update(updates)
      .eq("id", id)
      .eq("status", atual.status)
      .select("id")
      .single();

    if (error) {
      logger.error("Erro ao cancelar romaneio", error, { id });
      throw error;
    }
    if (!data) {
      throw new Error("Romaneio já foi alterado por outro usuário; tente novamente");
    }
  },

  async registrarEntrega(
    romaneioId: string,
    itemId: string,
    status: StatusEntrega,
    dados?: any
  ): Promise<void> {
    const { data: comprovanteExistente, error: buscaError } = await supabase
      .from("comprovantes_entrega")
      .select("id, status")
      .eq("romaneio_item_id", itemId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (buscaError) {
      logger.error("Erro ao consultar comprovante de entrega do item", buscaError, {
        romaneioId,
        itemId,
      });
      throw buscaError;
    }

    const atual = (comprovanteExistente?.status ?? undefined) as StatusEntrega | undefined;

    if (atual && !canTransition("entrega", atual, status)) {
      const permitidos = getNextStatuses("entrega", atual);
      throw new Error(
        permitidos.length
          ? `Entrega com status "${atual}" não pode ir para "${status}". Permitido: ${permitidos.join(", ")}`
          : `Entrega com status "${atual}" já foi encerrada e não muda mais`
      );
    }

    const payload = {
      status,
      data_entrega: status === "entregue" ? new Date().toISOString() : null,
      recebedor_nome: dados?.recebedor_nome,
      recebedor_documento: dados?.recebedor_documento,
      assinatura_url: dados?.assinatura_url,
      foto_entrega_url: dados?.foto_entrega_url,
      observacoes: dados?.observacoes,
    };

    if (comprovanteExistente) {
      const resultado = await supabase
        .from("comprovantes_entrega")
        .update(payload)
        .eq("id", comprovanteExistente.id)
        .select("id");

      if (resultado.error) {
        logger.error("Erro ao registrar comprovante de entrega", resultado.error);
        throw resultado.error;
      }
      // Comprovante apagado entre a leitura e a gravação: sem esta guarda a entrega
      // era dada como registrada e o romaneio ficava sem comprovante.
      exigirLinhaAfetada(resultado, "registrar o comprovante de entrega");
    } else {
      const { error: comprovanteError } = await supabase
        .from("comprovantes_entrega")
        .insert({ romaneio_id: romaneioId, romaneio_item_id: itemId, ...payload });

      if (comprovanteError) {
        logger.error("Erro ao registrar comprovante de entrega", comprovanteError);
        throw comprovanteError;
      }
    }

    await sincronizarEntregasRealizadas(romaneioId);
  },
  async adicionarItemRomaneio(
    romaneioId: string,
    item: RomaneioItemInput
  ): Promise<RomaneioItemRow> {
    RomaneioItemInputSchema.parse(item);

    const { data: rom, error: fetchErr } = await supabase
      .from("romaneios")
      .select("status, total_entregas, total_volumes, total_peso_kg")
      .eq("id", romaneioId)
      .single();

    if (fetchErr || !rom) throw new Error("Romaneio nao encontrado");
    if (rom.status !== "rascunho")
      throw new Error("So e possivel adicionar itens em romaneios no estado rascunho");

    const { count } = await supabase
      .from("romaneio_itens")
      .select("*", { count: "exact", head: true })
      .eq("romaneio_id", romaneioId);

    const { data, error } = await supabase
      .from("romaneio_itens")
      .insert({
        romaneio_id: romaneioId,
        cliente: item.cliente,
        endereco_entrega: item.endereco_entrega,
        telefone_cliente: item.telefone_cliente || null,
        quantidade: item.quantidade,
        peso_kg: item.peso_kg ?? null,
        nf_saida: item.nf_saida || null,
        observacoes: item.observacoes || null,
        ordem_entrega: (count ?? 0) + 1,
      })
      .select()
      .single();

    if (error) {
      logger.error("Erro ao adicionar item ao romaneio", error, { romaneioId });
      throw error;
    }

    const resultadoTotais = await supabase
      .from("romaneios")
      .update({
        total_entregas: (rom.total_entregas ?? 0) + 1,
        total_volumes: (rom.total_volumes ?? 0) + (item.quantidade || 0),
        total_peso_kg: parseFloat(((rom.total_peso_kg ?? 0) + (item.peso_kg || 0)).toFixed(3)),
      })
      .eq("id", romaneioId)
      .select("id");

    if (resultadoTotais.error) {
      logger.error("Erro ao atualizar totais do romaneio", resultadoTotais.error, { romaneioId });
      throw resultadoTotais.error;
    }
    exigirLinhaAfetada(resultadoTotais, "atualizar os totais do romaneio");

    return data as RomaneioItemRow;
  },

  async removerItemRomaneio(romaneioId: string, itemId: string): Promise<void> {
    const { data: rom, error: fetchErr } = await supabase
      .from("romaneios")
      .select("status, total_entregas, total_volumes, total_peso_kg")
      .eq("id", romaneioId)
      .single();

    if (fetchErr || !rom) throw new Error("Romaneio nao encontrado");
    if (rom.status !== "rascunho")
      throw new Error("So e possivel remover itens de romaneios no estado rascunho");

    const { data: itemRow } = await supabase
      .from("romaneio_itens")
      .select("quantidade, peso_kg")
      .eq("id", itemId)
      .single();

    const resultadoRemocao = await supabase
      .from("romaneio_itens")
      .delete()
      .eq("id", itemId)
      .eq("romaneio_id", romaneioId)
      .select("id");

    if (resultadoRemocao.error) {
      logger.error("Erro ao remover item do romaneio", resultadoRemocao.error, {
        romaneioId,
        itemId,
      });
      throw resultadoRemocao.error;
    }
    exigirLinhaAfetada(resultadoRemocao, "remover o item do romaneio");

    if (itemRow) {
      const resultadoTotais = await supabase
        .from("romaneios")
        .update({
          total_entregas: Math.max(0, (rom.total_entregas ?? 0) - 1),
          total_volumes: Math.max(0, (rom.total_volumes ?? 0) - (itemRow.quantidade || 0)),
          total_peso_kg: parseFloat(
            Math.max(0, (rom.total_peso_kg ?? 0) - (itemRow.peso_kg || 0)).toFixed(3)
          ),
        })
        .eq("id", romaneioId)
        .select("id");

      if (resultadoTotais.error) {
        logger.error("Erro ao recalcular totais apos remover item", resultadoTotais.error, {
          romaneioId,
        });
        throw resultadoTotais.error;
      }
      exigirLinhaAfetada(resultadoTotais, "recalcular os totais do romaneio");
    }
  },
};
