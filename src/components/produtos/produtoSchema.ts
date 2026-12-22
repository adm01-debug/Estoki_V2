import { z } from "zod";

// F290: estoque_minimo, estoque_maximo e ponto_pedido sao colunas INTEGER no banco. Um
// decimal passava pela validacao do formulario e estourava no INSERT ("invalid input syntax
// for type integer").
const quantidadeInteira = (rotulo: string) =>
  z
    .number()
    .int(`${rotulo} deve ser numero inteiro (sem casas decimais)`)
    .min(0, `${rotulo} deve ser positivo`);

export const produtoSchema = z
  .object({
    sku: z.string().min(1, "SKU é obrigatório").max(50),
    nome: z.string().min(1, "Nome é obrigatório").max(200),
    descricao: z.string().max(500).optional().nullable(),
    unidade: z.string().default("UN"),
    estoque_minimo: quantidadeInteira("Estoque minimo").default(0),
    estoque_maximo: quantidadeInteira("Estoque maximo").default(0),
    ponto_pedido: quantidadeInteira("Ponto de pedido").default(0),
    peso_unitario: z.number().min(0).default(0),
    fornecedor_principal: z.string().max(200).optional().nullable(),
    barcode: z.string().max(50).optional().nullable(),
  })
  .refine((d) => !d.estoque_maximo || !d.estoque_minimo || d.estoque_maximo >= d.estoque_minimo, {
    message: "Estoque maximo nao pode ser menor que o minimo",
    path: ["estoque_maximo"],
  });

export type ProdutoFormData = z.infer<typeof produtoSchema>;
