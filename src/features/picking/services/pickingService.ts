import { supabase } from "@/integrations/supabase/client";
import { logger } from "@/utils/logger";
import type { PickingTask } from "../types";
import { eventosPlugin } from "@/plugins/host/eventos";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { buscarPaginado } from "@/lib/supabasePaginacao";

export const pickingService = {
  /**
   * `filialId` vem do chamador (servico nao alcanca o contexto de filial). `null`/ausente
   * mantem o comportamento antigo: sem filtro de filial.
   */
  async getTasks(filialId?: string | null): Promise<PickingTask[]> {
    // F120: a fila era cortada em 500 linhas sem paginar; com o armazem cheio a tarefa do fim
    // da rota simplesmente nao aparecia para o separador.
    const { linhas, truncado } = await buscarPaginado<Record<string, unknown>>((de, ate) => {
      let consulta = supabase
        .from("tarefas")
        .select(
          `
        *,
        produto:produtos(nome, sku, barcode),
        posicao_origem:posicoes_estoque!posicao_origem_id(codigo)
      `
        )
        .eq("tipo", "separacao")
        // F397: o Kanban de picking so opera tarefa viva
    .limit(500); sem o filtro de status a
        // consulta trazia toda separacao ja concluida e enchia o teto de 500.
        .in("status", ["pendente", "em_andamento"])
        .order("prioridade", { ascending: false })
        .order("id")
        .range(de, ate);
      if (filialId) consulta = consulta.eq("warehouse_id", filialId);
      return consulta;
    });

    if (truncado) {
      logger.warn("Fila de picking truncada no teto de paginacao", { filialId });
    }

    return (linhas as any[]).map((t) => ({
      ...t,
      produto_nome: (t.produto as any)?.nome || "Produto Indefinido",
      produto_sku: (t.produto as any)?.sku || undefined,
      produto_barcode: (t.produto as any)?.barcode || undefined,
      posicao_origem_codigo: (t.posicao_origem as any)?.codigo || "---",
    })) as PickingTask[];
  },

  async updateTaskStatus(
    taskId: string,
    status: string,
    userId?: string,
    qty?: number,
    version?: number
  ): Promise<void> {
    if (status === "em_andamento") {
      const { error } = await supabase.rpc("iniciar_tarefa_picking", {
        p_tarefa_id: taskId,
      } as any);

      if (error) {
        logger.error("Erro ao iniciar tarefa de picking", error, { taskId });
        throw error;
      }
      return;
    }

    if (status === "concluida") {
      if (!qty) {
        throw new Error("Quantidade é obrigatória para concluir a tarefa");
      }
      const { error } = await supabase.rpc("concluir_tarefa_picking", {
        p_tarefa_id: taskId,
        p_quantidade: qty,
        p_codigo_lido: null,
      } as any);

      if (error) {
        logger.error("Erro ao concluir tarefa de picking", error, { taskId, qty });
        throw error;
      }
      eventosPlugin.pickingConfirmado(taskId, userId ?? "");
      return;
    }

    if (status === "cancelada") {
      return pickingService.cancelarTarefa(taskId);
    }

    // Demais transicoes continuam via UPDATE simples, mas com `.select()`: UPDATE barrado pela
    // RLS nao da erro no PostgREST, volta 0 linhas — e a tela dizia "atualizado" sem atualizar.
    // F284: `version` existe na tabela e e incrementado pelo trigger `trg_tarefas_version`, mas
    // ninguem lia. Sem o lock otimista, dois operadores na mesma tarefa gravavam por cima um do
    // outro (last-write-wins). Quando o chamador informa `version`, o UPDATE so vale se a linha
    // ainda estiver nela; senao 0 linhas e erro explicito para a tela recarregar.
    const updates: any = { status, updated_at: new Date().toISOString() };
    let consulta = supabase.from("tarefas").update(updates).eq("id", taskId);
    if (typeof version === "number") consulta = consulta.eq("version", version);
    const resultado = await consulta.select("id");

    if (resultado.error) {
      logger.error("Erro ao atualizar status da tarefa", resultado.error, { taskId, status });
      throw resultado.error;
    }
    exigirLinhaAfetada(
      resultado,
      typeof version === "number"
        ? "atualizar o status da tarefa (ela mudou para outra pessoa; recarregue a fila)"
        : "atualizar o status da tarefa"
    );
  },

  /**
   * Cancela pela RPC (e nao por UPDATE direto): ela grava o motivo em `observacoes` e confere
   * que quem cancela e o dono da tarefa, supervisor ou admin.
   */
  async cancelarTarefa(taskId: string, motivo?: string): Promise<void> {
    const { error } = await supabase.rpc(
      "cancelar_tarefa_picking" as never,
      {
        p_tarefa_id: taskId,
        p_motivo: motivo?.trim() || null,
      } as never
    );

    if (error) {
      logger.error("Erro ao cancelar tarefa de picking", error, { taskId });
      throw error;
    }
  },

  /** Item que nao da para separar (falta, avaria): a tarefa vai para `bloqueada` com o motivo. */
  async pularItem(taskId: string, motivo: string): Promise<void> {
    const { error } = await supabase.rpc(
      "pular_item_picking" as never,
      {
        p_tarefa_id: taskId,
        p_motivo: motivo.trim(),
      } as never
    );

    if (error) {
      logger.error("Erro ao pular item de picking", error, { taskId });
      throw error;
    }
  },
};
