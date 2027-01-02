export interface LoteContado {
  status?: string | null;
  quantidade_atual?: number | null;
  /** Coluna da 20270105100000: `undefined` no banco de antes, nula até alguém contar. */
  quantidade_conferida?: number | null;
  /** Coluna da 20270114000000 (E314): lote de prova (conferência de teste) não é estoque nem relatório. */
  eh_teste?: boolean | null;
}

/**
 * Quantas peças o conferente contou, ou `null` se o lote ainda não foi conferido.
 *
 * `quantidade_atual` é o saldo: a nota importada nasce com zero e a separação o reduz. Comparar o
 * saldo com o pedido acusa falta em lote que ninguém contou. Só vale como contagem no lote já
 * conferido antes da coluna existir, porque era nele que a tela gravava o número.
 */
/**
 * E314: lote de prova fica fora de saldo e relatório sem ser apagado.
 *
 * A tela lê `lotes` direto pelo PostgREST, e a policy de SELECT da tabela não filtra `eh_teste` —
 * só o `get_multi_warehouse_dashboard` filtra no banco. Todo relatório que soma ou lista lote por
 * leitura direta passa por aqui antes de agrupar.
 */
export function loteDeProva(lote: { eh_teste?: boolean | null }): boolean {
  return lote.eh_teste === true;
}

/** E314: tira as linhas ligadas a lote de prova (embed `lote:lotes(eh_teste)`); sem lote segue contando. */
export function semLoteDeProva<T>(linhas: readonly T[]): T[] {
  return linhas.filter((l) => !loteDeProva((l as { lote?: LoteContado | null }).lote ?? {}));
}

export function contagemDoLote(lote: LoteContado): number | null {
  if (typeof lote.quantidade_conferida === "number") return lote.quantidade_conferida;
  return lote.status === "conferido" || lote.status === "divergencia"
    ? (lote.quantidade_atual ?? 0)
    : null;
}
