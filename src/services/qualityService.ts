import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { buscarPaginado } from "@/lib/supabasePaginacao";
import { logger } from "@/utils/logger";
import type { ResultadoTriagem } from "@/features/quality/types";

/** Campos que eventos_triagem aceita em UPDATE (Database["public"]["Tables"]["eventos_triagem"]["Update"]). */
const TriagemUpdateSchema = z.object({
  resultado: z.enum(["aprovado", "reprovado", "ressalva"]).optional().nullable(),
  observacoes: z.string().optional().nullable(),
  data_fim: z.string().optional().nullable(),
  data_inicio: z.string().optional(),
  lote_id: z.string().optional().nullable(),
  operador_id: z.string().optional().nullable(),
  produto_id: z.string().optional().nullable(),
  fotos: z.array(z.string()).optional().nullable(),
  fila: z.enum(["programada", "urgente", "diaria", "evento"]).optional(),
});

/** E-134: triagem sem lote ficava sem origem no laudo; o lote e obrigatorio na entrada. */
const TriagemInsertSchema = z.object({
  lote_id: z.string().uuid("Triagem exige o lote de origem"),
  operador_id: z.string().uuid().optional().nullable(),
  produto_id: z.string().uuid().optional().nullable(),
  quantidade_recebida: z.number().int().nonnegative().optional().nullable(),
  fila: z.enum(["programada", "urgente", "diaria", "evento"]).optional(),
});

export const qualityService = {
  async getAll(): Promise<any[]> {
    // Triagem fora das 500 primeiras nao aparecia na lista de qualidade.
    const { linhas } = await buscarPaginado<any>(
      (de, ate) =>
        supabase
          .from("eventos_triagem")
          .select(
            `
        *,
        lotes (
          quantidade_inicial,
          volumes_conferencia,
          numero_lote,
          produtos (nome, sku)
        )
      `
          )
          .order("created_at", { ascending: false })
          .order("id")
          .range(de, ate) as never
    ).catch((error) => {
      logger.error("Erro ao buscar triagens", error);
      throw error;
    });

    return linhas;
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from("eventos_triagem")
      .select(
        `
        *,
        lotes (
          quantidade_inicial,
          volumes_conferencia,
          numero_lote,
          produtos (nome, sku)
        )
      `
      )
      .eq("id", id)
      .single();

    if (error) {
      logger.error("Erro ao buscar triagem", error, { id });
      throw error;
    }
    return data;
  },

  /**
   * E-136: acao em massa sobre as triagens selecionadas (ex.: priorizar a fila).
   * Valida os ids e o payload antes de tocar no banco; lista vazia nao vira UPDATE sem WHERE.
   */
  async atualizarVarias(ids: string[], updates: z.input<typeof TriagemUpdateSchema>) {
    const alvos = z.array(z.string().uuid()).min(1, "Selecione ao menos uma triagem").parse(ids);
    const dados = TriagemUpdateSchema.parse(updates);
    if (!Object.keys(dados).length) throw new Error("Nada para atualizar");

    const { data, error } = await supabase
      .from("eventos_triagem")
      .update(dados)
      .in("id", alvos)
      .select();

    if (error) {
      logger.error("Erro ao atualizar triagens em massa", error, { quantidade: alvos.length });
      throw error;
    }
    return { atualizadas: data?.length ?? 0, linhas: data ?? [] };
  },

  async create(triagem: z.input<typeof TriagemInsertSchema>) {
    // `data_inicio` mantem o default do banco quando o cliente nao manda nada; aqui ele e
    // explicito para o timer da tela comecar do mesmo instante gravado.
    const dados = TriagemInsertSchema.parse(triagem);
    const { data, error } = await supabase
      .from("eventos_triagem")
      .insert({ ...dados, data_inicio: new Date().toISOString() })
      .select()
      .single();

    if (error) {
      logger.error("Erro ao iniciar nova triagem", error);
      throw error;
    }
    return data;
  },

  async update(id: string, updates: any) {
    TriagemUpdateSchema.parse(updates);

    const { data, error } = await supabase
      .from("eventos_triagem")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      logger.error("Erro ao atualizar triagem", error, { id });
      throw error;
    }
    return data;
  },

  async finalize(id: string, result: { resultado: ResultadoTriagem; observacoes?: string }) {
    return this.update(id, {
      ...result,
      data_fim: new Date().toISOString(),
    });
  },
};
