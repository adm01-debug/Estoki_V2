import { z } from "zod";
import { invokeFn } from "@/lib/edge/invoke";

export const ESTRATEGIAS_SEPARACAO = ["FIFO", "FEFO", "LOCATION"] as const;
export type EstrategiaSeparacao = (typeof ESTRATEGIAS_SEPARACAO)[number];

export interface ItemParaSeparar {
  productId: string;
  quantity: number;
}

const LinhaListaSchema = z.object({
  produto_id: z.string(),
  posicao_id: z.string().nullable(),
  posicao_codigo: z.string().nullable(),
  zona: z.string().nullable(),
  nivel: z.union([z.string(), z.number()]).nullable(),
  box: z.string().nullable(),
  secao: z.string().nullable(),
  lote_id: z.string().nullable(),
  lote_numero: z.string().nullable(),
  validade: z.string().nullable(),
  quantidade_separar: z.number(),
  estoque_posicao_id: z.string(),
});

const RespostaGerarListaSchema = z.object({
  success: z.boolean(),
  pedido: z.object({
    id: z.string(),
    codigo: z.string().nullable(),
    status: z.string().nullable(),
  }),
  estrategia: z.string(),
  itens: z.array(LinhaListaSchema),
  tarefas_criadas: z.number(),
  faltantes: z.array(z.object({ produto_id: z.string(), faltante: z.number() })),
  completo: z.boolean(),
});

export type LinhaLista = z.infer<typeof LinhaListaSchema>;
export type ResultadoListaSeparacao = z.infer<typeof RespostaGerarListaSchema>;

/**
 * Soma o que ainda falta atender por produto. Linha já atendida por inteiro
 * fica de fora; o mesmo produto em duas linhas vira uma só.
 */
export function itensParaSeparar(
  itens: { quantidade: number; quantidade_atendida: number | null; produto_id?: string | null }[]
): ItemParaSeparar[] {
  const porProduto = new Map<string, number>();
  for (const item of itens) {
    if (!item.produto_id) continue;
    const falta = (item.quantidade ?? 0) - (item.quantidade_atendida ?? 0);
    if (falta > 0) porProduto.set(item.produto_id, (porProduto.get(item.produto_id) ?? 0) + falta);
  }
  return [...porProduto].map(([productId, quantity]) => ({ productId, quantity }));
}

export const pickingPedidoService = {
  /** Cria as tarefas de separação do pedido (edge `generate-pick-list`, exige supervisor). */
  async gerarLista(
    orderId: string,
    items: ItemParaSeparar[],
    strategy: EstrategiaSeparacao
  ): Promise<ResultadoListaSeparacao> {
    const resposta = await invokeFn("generate-pick-list", { orderId, items, strategy });
    return RespostaGerarListaSchema.parse(resposta);
  },
};
