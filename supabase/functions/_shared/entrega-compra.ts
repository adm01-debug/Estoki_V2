export interface ItemRecebido {
  product_id: string | null;
  received_quantity: number | null;
  produtos?: { sku: string | null } | null;
}

export interface ItemDaCompra {
  produtoId: string | null;
  sku: string | null;
  quantidade: number;
}

const texto = (valor: unknown) => (typeof valor === "string" && valor.trim() ? valor.trim() : null);

/** A tela de compras grava `sku`; importações antigas gravam o id do produto. */
export function lerItensDaCompra(itens: unknown): ItemDaCompra[] {
  return ((Array.isArray(itens) ? itens : []) as Array<Record<string, unknown>>).map((item) => ({
    produtoId: texto(item.product_id ?? item.produto_id ?? item.productId),
    sku: texto(item.sku),
    quantidade: Number(item.quantity ?? item.quantidade ?? item.expected_quantity ?? NaN),
  }));
}

/**
 * A ordem de compra só fecha quando tudo o que foi pedido chegou, somando todas as entregas dela.
 * Item sem produto ou ordem sem itens não dá para conferir: fica aberta, para alguém decidir.
 */
export function entregaCompleta(itensDaCompra: unknown, recebidos: ItemRecebido[]): boolean {
  const itens = lerItensDaCompra(itensDaCompra);
  if (itens.length === 0) return false;

  const chegou = new Map<string, number>();
  const idPorSku = new Map<string, string>();
  for (const { product_id, received_quantity, produtos } of recebidos) {
    if (!product_id) continue;
    chegou.set(product_id, (chegou.get(product_id) ?? 0) + Number(received_quantity ?? 0));
    if (produtos?.sku) idPorSku.set(produtos.sku, product_id);
  }

  const pedido = new Map<string, number>();
  for (const { produtoId, sku, quantidade } of itens) {
    const produto = produtoId ?? idPorSku.get(sku ?? "");
    if (!produto || !Number.isFinite(quantidade)) return false;
    pedido.set(produto, (pedido.get(produto) ?? 0) + quantidade);
  }
  return [...pedido].every(([produto, quantidade]) => (chegou.get(produto) ?? 0) >= quantidade);
}
