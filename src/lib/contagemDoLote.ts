export interface LoteContado {
  status?: string | null;
  quantidade_atual?: number | null;
  /** Coluna da 20270105100000: `undefined` no banco de antes, nula até alguém contar. */
  quantidade_conferida?: number | null;
}

/**
 * Quantas peças o conferente contou, ou `null` se o lote ainda não foi conferido.
 *
 * `quantidade_atual` é o saldo: a nota importada nasce com zero e a separação o reduz. Comparar o
 * saldo com o pedido acusa falta em lote que ninguém contou. Só vale como contagem no lote já
 * conferido antes da coluna existir, porque era nele que a tela gravava o número.
 */
export function contagemDoLote(lote: LoteContado): number | null {
  if (typeof lote.quantidade_conferida === "number") return lote.quantidade_conferida;
  return lote.status === "conferido" || lote.status === "divergencia"
    ? (lote.quantidade_atual ?? 0)
    : null;
}
