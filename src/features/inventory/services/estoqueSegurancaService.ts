import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { invokeFn } from "@/lib/edge/invoke";

/** Mesmos limites do schema da edge `safety-stock` (supabase/functions/safety-stock/index.ts). */
export const ParametrosSegurancaSchema = z.object({
  fator_seguranca: z.coerce.number().min(1).max(3),
  lead_time_dias: z.coerce.number().int().min(0).max(365),
});

export type ParametrosSeguranca = z.infer<typeof ParametrosSegurancaSchema>;

export const PARAMETROS_PADRAO: ParametrosSeguranca = { fator_seguranca: 1.5, lead_time_dias: 15 };

const ProdutoSegurancaSchema = z.object({
  produto_id: z.string(),
  sku: z.string().nullable(),
  nome: z.string().nullable(),
  giro_mensal: z.number(),
  estoque_atual: z.number(),
  estoque_seguranca: z.number(),
  ponto_pedido: z.number(),
  estoque_maximo: z.number().nullable(),
  abaixo_do_seguro: z.boolean(),
  abaixo_do_ponto: z.boolean(),
  quantidade_sugerida: z.number(),
});

const RespostaSegurancaSchema = z.object({
  total_produtos: z.number(),
  total_abaixo_do_seguro: z.number(),
  total_abaixo_do_ponto: z.number(),
  produtos: z.array(ProdutoSegurancaSchema),
  timestamp: z.string(),
});

export type ProdutoSeguranca = z.infer<typeof ProdutoSegurancaSchema>;
export type RespostaSeguranca = z.infer<typeof RespostaSegurancaSchema>;

export const estoqueSegurancaService = {
  /**
   * Chama a edge `safety-stock` sempre com `somente_abaixo: true`: sem isso ela devolve
   * um item por produto (~21 mil linhas, sem paginação). Só leitura.
   */
  async calcular(params: ParametrosSeguranca): Promise<RespostaSeguranca> {
    const bruto = await invokeFn("safety-stock", { ...params, somente_abaixo: true });
    return RespostaSegurancaSchema.parse(bruto);
  },

  /** Produtos sem giro mensal: para eles a fórmula devolve segurança 0 e a tela não recomenda nada. */
  async contarSemGiro(): Promise<number> {
    const { count, error } = await supabase
      .from("produtos")
      .select("id", { count: "exact", head: true })
      .or("giro_mensal.is.null,giro_mensal.lte.0");
    if (error) throw error;
    return count ?? 0;
  },
};
