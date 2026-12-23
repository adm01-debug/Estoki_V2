import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { RecebimentoItem, LoteInsert, LoteUpdate } from "@/features/receiving/types";
import { handleReceivingError } from "@/features/receiving/utils/receivingUtils";
import { performanceService } from "@/utils/performance";
import { eventosPlugin } from "@/plugins/host/eventos";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { logger } from "@/utils/logger";

/** Mesmas colunas de `lotes` (Database["public"]["Tables"]["lotes"]["Insert"]), já com os defaults aplicados. */
const LoteInsertSchema = z.object({
  numero_lote: z.string().min(1),
  produto_id: z.string().min(1),
  quantidade_inicial: z.number(),
  quantidade_atual: z.number(),
  quantidade_pedida: z.number().optional().nullable(),
  fornecedor: z.string().optional().nullable(),
  nf_entrada: z.string().optional().nullable(),
  previsao_chegada: z.string().optional().nullable(),
  pedido_compra: z.string().optional().nullable(),
  data_validade: z.string().optional().nullable(),
  data_fabricacao: z.string().optional().nullable(),
  status: z.enum([
    "aguardando",
    "em_transito",
    "recebido",
    "em_conferencia",
    "conferido",
    "divergencia",
    "cancelado",
    "quarentena",
  ]),
});

export const receivingService = {
  async getRecebimentos(): Promise<RecebimentoItem[]> {
    const startTime = performance.now();
    try {
      // F292: `.limit(500)` sem paginacao cortava a lista em silencio — lote recebido depois do
      // 500o mais recente simplesmente nao aparecia na tela de recebimento. Paginado e ordenado
      // por chave estavel (`created_at desc, id`) para as paginas nao se repetirem; teto de
      // 20.000 linhas (40 paginas) evita laco sem fim e vira `truncado` em vez de lista mentirosa.
      const { linhas: data, truncado } = await buscarPaginado((de, ate) =>
        supabase
          .from("lotes")
          .select("*, produto:produtos(nome, sku)")
          .order("created_at", { ascending: false })
          .order("id")
          .range(de, ate)
      );
      if (truncado) {
        logger.warn("getRecebimentos truncou em 20.000 lotes; considere filtro por periodo", {
          truncado,
        });
      }

      performanceService.track("getRecebimentos", performance.now() - startTime);
      return data as unknown as RecebimentoItem[];
    } catch (error: unknown) {
      performanceService.track("getRecebimentos", performance.now() - startTime, true);
      throw handleReceivingError(error, "Busca de Recebimentos");
    }
  },

  async createRecebimento(payload: Partial<LoteInsert>): Promise<RecebimentoItem> {
    const startTime = performance.now();
    try {
      const finalPayload: LoteInsert = {
        numero_lote: payload.numero_lote || "",
        produto_id: payload.produto_id || "",
        quantidade_inicial: payload.quantidade_inicial || 0,
        quantidade_atual: payload.quantidade_atual || 0,
        quantidade_pedida: payload.quantidade_pedida,
        fornecedor: payload.fornecedor,
        nf_entrada: payload.nf_entrada,
        previsao_chegada: payload.previsao_chegada,
        pedido_compra: payload.pedido_compra,
        data_validade: payload.data_validade,
        data_fabricacao: payload.data_fabricacao,
        status: payload.status || "aguardando",
      };

      LoteInsertSchema.parse(finalPayload);

      const { data, error } = await supabase.from("lotes").insert(finalPayload).select().single();

      if (error) throw error;
      eventosPlugin.loteRecebido(data.id, data.produto_id);
      performanceService.track("createRecebimento", performance.now() - startTime);
      return data as unknown as RecebimentoItem;
    } catch (error: unknown) {
      performanceService.track("createRecebimento", performance.now() - startTime, true);
      throw handleReceivingError(error, "Criação de Recebimento");
    }
  },

  async updateRecebimento(id: string, payload: LoteUpdate): Promise<RecebimentoItem> {
    const startTime = performance.now();
    try {
      const { data, error } = await supabase
        .from("lotes")
        .update(payload)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      performanceService.track("updateRecebimento", performance.now() - startTime);
      return data as unknown as RecebimentoItem;
    } catch (error: unknown) {
      performanceService.track("updateRecebimento", performance.now() - startTime, true);
      throw handleReceivingError(error, "Atualização de Recebimento");
    }
  },
};
