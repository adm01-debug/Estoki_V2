import { z } from "zod";
import { inteiroDaPlanilha, textoDaPlanilha } from "@/lib/importacao/celulas";

const vazioVira = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === null || (typeof v === "string" && !v.trim()) ? undefined : v), schema);

/** Produto da planilha de `/estoque`. A coluna do código pode se chamar `sku` ou `codigo`. */
export const produtoEstoqueSchema = z.preprocess(
  (linha) => {
    const l = linha as Record<string, unknown>;
    return { ...l, sku: l.sku || l.codigo };
  },
  z
    .object({
      sku: textoDaPlanilha,
      nome: textoDaPlanilha,
      descricao: vazioVira(textoDaPlanilha.optional()),
      unidade: vazioVira(textoDaPlanilha.default("UN")),
      quantidade: vazioVira(inteiroDaPlanilha.optional()),
      localizacao: vazioVira(textoDaPlanilha.optional()),
      lote: vazioVira(textoDaPlanilha.optional()),
    })
    .refine((l) => !l.quantidade || l.localizacao, {
      path: ["localizacao"],
      message: "Quantidade precisa da localização",
    })
);

export type ProdutoPlanilha = z.infer<typeof produtoEstoqueSchema>;

export const movimentacaoSchema = z.object({
  produto_id: z.string().uuid(),
  tipo: z.enum(["entrada", "saida", "transferencia", "ajuste"]),
  quantidade: z.coerce.number().int().positive(),
  origem: z.string().optional(),
  destino: z.string().optional(),
  documento: z.string().optional(),
  observacoes: z.string().optional(),
});

export const inventarioSchema = z.object({
  produto_id: z.string().uuid(),
  quantidade_sistema: z.coerce.number().int().min(0),
  quantidade_fisica: z.coerce.number().int().min(0),
  diferenca: z.coerce.number().int(),
  justificativa: z.string().optional(),
  status: z.enum(["pendente", "aprovado", "rejeitado"]).default("pendente"),
});

export const wmsImportTemplates = {
  produtos: [
    { key: "codigo", label: "Código", example: "SKU-001" },
    { key: "nome", label: "Nome", example: "Produto X" },
    { key: "quantidade", label: "Quantidade", example: "100" },
    { key: "localizacao", label: "Localização", example: "A1-01-01" },
    { key: "custo_unitario", label: "Custo", example: "25.50" },
  ],
  movimentacoes: [
    { key: "produto_codigo", label: "Código Produto", example: "SKU-001" },
    { key: "tipo", label: "Tipo", example: "entrada" },
    { key: "quantidade", label: "Quantidade", example: "50" },
    { key: "documento", label: "Documento", example: "NF-12345" },
  ],
};

export const wmsFilterConfigs = {
  produtos: [
    {
      key: "ativo",
      label: "Status",
      type: "select" as const,
      options: [
        { value: "true", label: "Ativo" },
        { value: "false", label: "Inativo" },
      ],
    },
    { key: "localizacao", label: "Localização", type: "text" as const },
  ],
  movimentacoes: [
    {
      key: "tipo",
      label: "Tipo",
      type: "select" as const,
      options: [
        { value: "entrada", label: "Entrada" },
        { value: "saida", label: "Saída" },
        { value: "transferencia", label: "Transferência" },
        { value: "ajuste", label: "Ajuste" },
      ],
    },
  ],
};
