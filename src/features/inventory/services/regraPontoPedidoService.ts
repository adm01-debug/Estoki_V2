import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { exigirLinhaAfetada } from "@/lib/exigirLinhaAfetada";
import { buscarPaginado } from "@/lib/supabasePaginacao";

/**
 * regras_ponto_pedido e a decisao do comprador por produto: ponto de pedido, estoque
 * minimo, lead time, quantidade sugerida e fornecedor preferencial. A edge
 * `reorder-check` le esta tabela para montar as sugestoes de reposicao.
 */
export const RegraPontoPedidoSchema = z.object({
  produto_id: z.string().min(1),
  tenant_id: z.string().min(1),
  ativo: z.boolean(),
  ponto_pedido: z.number().int().min(0),
  estoque_minimo: z.number().int().min(0),
  estoque_maximo: z.number().int().min(0).nullable(),
  lead_time_dias: z.number().int().min(0).max(365).nullable(),
  quantidade_pedido_sugerida: z.number().int().min(0).nullable(),
  fornecedor_preferencial: z.string().nullable(),
});

export type RegraPontoPedido = z.infer<typeof RegraPontoPedidoSchema>;

/** O que a tela edita. `tenant_id` fica de fora: o banco preenche com `effective_tenant_id()`. */ export const DadosRegraSchema =
  RegraPontoPedidoSchema.omit({ tenant_id: true });
export type DadosRegra = z.infer<typeof DadosRegraSchema>;

const COLUNAS =
  "produto_id, tenant_id, ativo, ponto_pedido, estoque_minimo, estoque_maximo, lead_time_dias, quantidade_pedido_sugerida, fornecedor_preferencial";

export const regraPontoPedidoService = {
  async listar(): Promise<RegraPontoPedido[]> {
    // Toda a tabela, paginada: `.limit(500)` escondia as regras dos produtos alem do 500o, que
    // ficavam sem ponto de pedido na tela e no `reorder-check`.
    const { linhas } = await buscarPaginado(
      (de, ate) =>
        supabase
          .from("regras_ponto_pedido")
          .select(COLUNAS)
          .order("produto_id")
          .range(de, ate) as never
    );
    const parsed = z.array(RegraPontoPedidoSchema).safeParse(linhas ?? []);
    if (!parsed.success) throw new Error("Resposta de regras de ponto de pedido inválida");
    return parsed.data;
  },

  /** Upsert pela chave natural: uma regra por produto. */
  async salvar(dados: DadosRegra): Promise<void> {
    const resultado = await supabase
      .from("regras_ponto_pedido")
      .upsert({ ...dados, updated_at: new Date().toISOString() }, { onConflict: "produto_id" })
      .select("produto_id");
    exigirLinhaAfetada(resultado, "salvar a regra de ponto de pedido");
  },

  async remover(produtoId: string): Promise<void> {
    const resultado = await supabase
      .from("regras_ponto_pedido")
      .delete()
      .eq("produto_id", produtoId)
      .select("produto_id");
    exigirLinhaAfetada(resultado, "remover a regra de ponto de pedido");
  },
};
