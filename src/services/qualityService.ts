import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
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
});

export const qualityService = {
  async getAll(): Promise<any[]> {
    const { data, error } = await supabase
      .from("eventos_triagem")
      .select(
        `
        *,
        lotes (
          quantidade_inicial,
          numero_lote,
          produtos (nome, sku)
        )
      `
      )
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) {
      logger.error("Erro ao buscar triagens", error);
      throw error;
    }
    return data || [];
  },

  async create(triagem: { lote_id?: string; operador_id?: string }) {
    const { data, error } = await supabase
      .from("eventos_triagem")
      .insert({ ...triagem, data_inicio: new Date().toISOString() })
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
