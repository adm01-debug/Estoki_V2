import { z } from "zod";
import { invokeFn } from "@/lib/edge/invoke";

const LinhaRotaSchema = z.object({
  sequencia: z.number(),
  posicao_id: z.string(),
  posicao_codigo: z.string().nullable(),
  produto_id: z.string(),
  sku: z.string().nullable(),
  produto_nome: z.string().nullable(),
  quantidade: z.number(),
  order_id: z.string(),
});

const RespostaRotaSchema = z.object({
  success: z.boolean(),
  total_itens: z.number(),
  total_posicoes: z.number(),
  otimizacao: z.object({
    algoritmo: z.string(),
    distancia_base: z.number(),
    distancia_otimizada: z.number(),
    melhoria_pct: z.number(),
  }),
  lista_separacao: z.array(LinhaRotaSchema),
  sem_endereco: z.array(z.object({ produto_id: z.string(), order_id: z.string() })),
});

export type LinhaRota = z.infer<typeof LinhaRotaSchema>;
export type ResultadoRota = z.infer<typeof RespostaRotaSchema>;

export const rotaColetaService = {
  /** Ordena a coleta de um lote de pedidos pelo menor caminho (edge `picking-optimize`). */
  async otimizar(orderIds: string[]): Promise<ResultadoRota> {
    const resposta = await invokeFn("picking-optimize", { order_ids: orderIds });
    return RespostaRotaSchema.parse(resposta);
  },
};
