import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { buscarPaginado } from "@/lib/supabasePaginacao";

import type { PosicaoEstoque } from "@/types/inventory";
import type { Database } from "@/integrations/supabase/types";

type PosicaoInsert = Database["public"]["Tables"]["posicoes_estoque"]["Insert"];
type PosicaoUpdate = Database["public"]["Tables"]["posicoes_estoque"]["Update"];

export const inventoryService = {
  async getAll(limit?: number, filial?: string | null): Promise<PosicaoEstoque[]> {
    // Sem `limit` explicito a lista vinha cortada em 500 posicoes sem nenhum aviso na tela.
    // E467: `filial` recorta a leitura — a RLS nao separa filial para quem e admin.
    const consulta = (de: number, ate: number) => {
      const base = supabase
        .from("posicoes_estoque")
        .select(
          `
        *,
        saldos:estoque_posicao(
          id,
          produto_id,
          lote_id,
          quantidade,
          data_entrada,
          produto:produtos(nome, sku, curva_abc, peso_unitario),
          lote:lotes(numero_lote, data_validade)
        )
      `
        )
        .order("codigo")
        .order("id")
        .range(de, ate);

      return filial ? base.eq("warehouse_id", filial) : base;
    };

    if (limit !== undefined) {
      const { data, error } = await consulta(0, Math.max(limit - 1, 0));
      if (error) {
        logger.error("Erro ao buscar posições de estoque", error);
        throw error;
      }
      return (data || []) as unknown as PosicaoEstoque[];
    }

    try {
      const { linhas } = await buscarPaginado<PosicaoEstoque>(
        (de, ate) => consulta(de, ate) as never
      );
      return linhas;
    } catch (error) {
      logger.error("Erro ao buscar posições de estoque", error);
      throw error;
    }
  },

  async getAllOccupied(): Promise<PosicaoEstoque[]> {
    // Endereco ocupado fora do teto nao aparecia: o operador achava posicao livre onde nao havia.
    const consulta = (de: number, ate: number) =>
      supabase
        .from("posicoes_estoque")
        .select(
          `
        *,
        saldos:estoque_posicao(
          id,
          produto_id,
          lote_id,
          quantidade,
          data_entrada,
          produto:produtos(nome, sku, curva_abc, peso_unitario),
          lote:lotes(numero_lote, data_validade)
        )
      `
        )
        .eq("status", "ocupado")
        .order("updated_at", { ascending: false })
        .order("id")
        .range(de, ate);

    try {
      const { linhas } = await buscarPaginado<PosicaoEstoque>(
        (de, ate) => consulta(de, ate) as never
      );
      return linhas;
    } catch (error) {
      logger.error("Erro ao buscar posições ocupadas", error);
      throw error;
    }
  },

  async getById(id: string): Promise<PosicaoEstoque | null> {
    const { data, error } = await supabase
      .from("posicoes_estoque")
      .select(
        `
        *,
        saldos:estoque_posicao(
          id,
          produto_id,
          lote_id,
          quantidade,
          data_entrada,
          produto:produtos(nome, sku, curva_abc, peso_unitario),
          lote:lotes(numero_lote, data_validade)
        )
      `
      )
      .eq("id", id)
      .single();

    if (error) {
      logger.error("Erro ao buscar posição por ID", error, { id });
      throw error;
    }
    return data as unknown as PosicaoEstoque;
  },

  async updateStatus(
    ids: string[],
    status: string,
    motivo?: string,
    operadorId?: string
  ): Promise<void> {
    const updates: PosicaoUpdate = {
      status: status as any,
      updated_at: new Date().toISOString(),
    };

    if (status === "bloqueado") {
      updates.bloqueado_por = operadorId;
      updates.bloqueado_em = new Date().toISOString();
    } else if (status === "reservado") {
      updates.reservado_por = operadorId;
      updates.reservado_em = new Date().toISOString();
    } else if (status === "livre") {
      updates.bloqueado_por = null;
      updates.bloqueado_em = null;
      updates.reservado_por = null;
      updates.reservado_em = null;
    }

    // F404: sem o status anterior o log nao permite reconstruir a mudanca.
    // Ids conhecidos: `.in()` ja limita o conjunto, o teto de 500 cortaria o log de quem ficou de fora.
    const { data: anteriores, error: erroLeitura } = await supabase
      .from("posicoes_estoque")
      .select("id, status, codigo")
      .in("id", ids);

    if (erroLeitura) {
      logger.error("Erro ao ler status anterior das posições", erroLeitura, { ids });
      throw erroLeitura;
    }

    const statusAnterior = new Map(
      (anteriores || []).map((p: { id: string; status: string | null }) => [p.id, p.status])
    );

    // E-141: liberar posicao com saldo deixa o sistema dizendo "livre" onde ainda tem
    // mercadoria — o enderecamento passa a oferecer um endereco ocupado. Recusa antes de gravar.
    if (status === "livre") {
      const { data: saldos, error: erroSaldos } = await supabase
        .from("estoque_posicao")
        .select("posicao_id, quantidade")
        .in("posicao_id", ids);

      if (erroSaldos) {
        logger.error("Erro ao ler saldo das posições a liberar", erroSaldos, { ids });
        throw erroSaldos;
      }

      const codigos = new Map(
        (anteriores || []).map((p: { id: string; codigo?: string | null }) => [p.id, p.codigo])
      );
      const comSaldo = (saldos || [])
        .filter((s: { posicao_id: string; quantidade: number | null }) => Number(s.quantidade) > 0)
        .map((s: { posicao_id: string }) => codigos.get(s.posicao_id) ?? s.posicao_id);

      if (comSaldo.length > 0) {
        throw new Error(
          `Posição com saldo não pode ficar livre: ${comSaldo.join(", ")}. ` +
            "Transfira o estoque antes de liberar."
        );
      }
    }

    // `.select("id")` + exigirLinhaAfetada: UPDATE barrado pela RLS voltava "sucesso" com 0
    // linhas, e o log de status era gravado para uma mudanca que nao aconteceu.
    const resultado = await supabase
      .from("posicoes_estoque")
      .update(updates)
      .in("id", ids)
      .select("id");

    if (resultado.error) {
      logger.error("Erro ao atualizar status de posições", resultado.error, { ids, status });
      throw resultado.error;
    }
    // RLS bloqueada devolve 0 linhas como "sucesso"; e um lote parcial não pode passar por inteiro.
    const afetadas = new Set((resultado.data ?? []).map((linha) => linha.id));
    const naoAfetadas = ids.filter((posId) => !afetadas.has(posId));
    if (naoAfetadas.length > 0) {
      throw new Error(
        `Sem permissão para alterar ${naoAfetadas.join(", ")}, ou a posição não existe mais. ` +
          "Nenhuma dessas posições teve o status alterado."
      );
    }

    const logs = ids.map((posId) => ({
      posicao_id: posId,
      status_anterior: statusAnterior.get(posId) ?? null,
      status_novo: status,
      // operador_id nulo = mudanca feita por processo automatico, nao por pessoa
      operador_id: operadorId ?? null,
      motivo: motivo || "Alteração manual via painel",
    }));
    const { error: erroLog } = await supabase.from("posicao_status_log").insert(logs);
    if (erroLog) {
      logger.error("Erro ao gravar log de status da posição", erroLog, { ids, status });
      throw erroLog;
    }
  },

  async delete(id: string): Promise<void> {
    // E-144: apagar endereço ocupado levaria o saldo junto (ou falharia por FK, com erro cru).
    // Lotes podem ser varios por posicao: sem teto, senao o saldo do lote fora da 500a linha
    // passava batido e a posicao com mercadoria era excluida.
    const { data: saldos, error: erroSaldos } = await supabase
      .from("estoque_posicao")
      .select("quantidade")
      .eq("posicao_id", id);

    if (erroSaldos) {
      logger.error("Erro ao verificar saldo antes de excluir posição", erroSaldos, { id });
      throw erroSaldos;
    }
    if ((saldos || []).some((s: { quantidade: number | null }) => Number(s.quantidade) > 0)) {
      throw new Error("Posição com saldo não pode ser excluída. Transfira o estoque antes.");
    }

    const resultado = await supabase.from("posicoes_estoque").delete().eq("id", id).select("id");
    if (resultado.error) {
      logger.error("Erro ao deletar posição de estoque", resultado.error, { id });
      throw resultado.error;
    }
    exigirLinhaAfetada(resultado, "excluir a posição de estoque");
  },

  async create(posicao: PosicaoInsert): Promise<PosicaoEstoque> {
    const { data, error } = await supabase
      .from("posicoes_estoque")
      .insert(posicao)
      .select()
      .single();

    if (error) {
      logger.error("Erro ao criar posição de estoque", error, { posicao });
      throw error;
    }
    return data as unknown as PosicaoEstoque;
  },
};
