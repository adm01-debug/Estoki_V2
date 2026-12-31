interface ItemRecebido {
  product_id: string | null;
  received_quantity: number | null;
}

/**
 * A ordem de compra só fecha quando tudo o que foi pedido chegou, somando todas as entregas dela.
 * Item sem produto ou ordem sem itens não dá para conferir: fica aberta, para alguém decidir.
 */
export function entregaCompleta(itensDaCompra: unknown, recebidos: ItemRecebido[]): boolean {
  const itens = (Array.isArray(itensDaCompra) ? itensDaCompra : []) as Array<
    Record<string, unknown>
  >;
  if (itens.length === 0) return false;

  const pedido = new Map<string, number>();
  for (const item of itens) {
    const produto = item.product_id ?? item.produto_id ?? item.productId;
    const quantidade = Number(item.quantity ?? item.quantidade ?? item.expected_quantity);
    if (typeof produto !== "string" || !Number.isFinite(quantidade)) return false;
    pedido.set(produto, (pedido.get(produto) ?? 0) + quantidade);
  }

  const chegou = new Map<string, number>();
  for (const { product_id, received_quantity } of recebidos) {
    if (product_id) {
      chegou.set(product_id, (chegou.get(product_id) ?? 0) + Number(received_quantity ?? 0));
    }
  }
  return [...pedido].every(([produto, quantidade]) => (chegou.get(produto) ?? 0) >= quantidade);
}
