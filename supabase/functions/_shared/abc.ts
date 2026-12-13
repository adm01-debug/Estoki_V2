/**
 * Curva ABC de estoque por quantidade.
 *
 * Extraido de `abc-analysis/index.ts` para poder ser testado sem banco: era a
 * unica parte da funcao com regra de negocio e ficava inline. A funcao escolhe
 * os lotes no banco; o calculo mora aqui.
 *
 * A curva sai da quantidade em estoque porque `produtos` **nao tem coluna de
 * preco** em producao (nem `valor_unitario`, nem `preco_venda`, nem
 * `preco_unitario`). Tentar curva por valor devolvia 500 em toda chamada.
 */

/** Lote cru vindo de `lotes` com o produto embutido pelo PostgREST. */
export interface ProdutoDoLote {
  produto_id: string;
  quantidade_atual: number;
  produto: { id: string; nome: string; sku: string } | null;
}

export interface ProdutoAgregado {
  id: string;
  nome: string;
  sku: string;
  quantidade: number;
}

export interface CortesABC {
  a: number;
  b: number;
}

export interface ItemABC {
  produto_id: string;
  sku: string;
  nome: string;
  quantidade: number;
  percentual_acumulado: number;
  classe: "A" | "B" | "C";
}

export type ResumoABC = Record<"A" | "B" | "C", { itens: number; quantidade: number }>;

/** Soma os lotes de cada produto e ordena do maior para o menor. */
export function agregarPorProduto(lotes: ProdutoDoLote[]): ProdutoAgregado[] {
  const porProduto = new Map<string, ProdutoAgregado>();
  for (const lote of lotes) {
    const produto = lote.produto;
    if (!produto) continue;
    const atual = porProduto.get(produto.id);
    if (atual) {
      atual.quantidade += lote.quantidade_atual;
    } else {
      porProduto.set(produto.id, {
        id: produto.id,
        nome: produto.nome,
        sku: produto.sku,
        quantidade: lote.quantidade_atual,
      });
    }
  }
  return [...porProduto.values()].sort((x, y) => y.quantidade - x.quantidade);
}

/** Corta a lista acumulada em A/B/C pelos percentuais de `cortes`. */
export function classificarCurvaABC(
  agregados: ProdutoAgregado[],
  cortes: CortesABC,
): { itens: ItemABC[]; quantidade_total: number; resumo: ResumoABC } {
  const quantidade_total = agregados.reduce((soma, p) => soma + p.quantidade, 0);

  let acumulado = 0;
  const itens = agregados.map((p) => {
    acumulado += p.quantidade;
    const percentual = quantidade_total > 0 ? (acumulado / quantidade_total) * 100 : 0;
    const classe: ItemABC["classe"] = percentual <= cortes.a
      ? "A"
      : percentual <= cortes.b
      ? "B"
      : "C";
    return {
      produto_id: p.id,
      sku: p.sku,
      nome: p.nome,
      quantidade: p.quantidade,
      percentual_acumulado: Number(percentual.toFixed(2)),
      classe,
    };
  });

  const resumo: ResumoABC = {
    A: { itens: 0, quantidade: 0 },
    B: { itens: 0, quantidade: 0 },
    C: { itens: 0, quantidade: 0 },
  };
  for (const item of itens) {
    resumo[item.classe].itens += 1;
    resumo[item.classe].quantidade += item.quantidade;
  }

  return { itens, quantidade_total, resumo };
}
