/**
 * Mesma regra de `src/lib/contagemDoLote.ts`: quantas pecas o conferente contou, ou `null` se o
 * lote ainda nao foi conferido. O saldo (`quantidade_atual`) so vale como contagem no lote ja
 * conferido antes de existir `quantidade_conferida` (20270105100000).
 */
export function contagemDoLote(lote: {
  status?: string | null;
  quantidade_atual?: number | null;
  quantidade_conferida?: number | null;
}): number | null {
  if (typeof lote.quantidade_conferida === "number") return lote.quantidade_conferida;
  return lote.status === "conferido" || lote.status === "divergencia"
    ? (lote.quantidade_atual ?? 0)
    : null;
}
