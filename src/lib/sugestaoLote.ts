/**
 * Ordenacao de consumo de lotes (regra de dominio "Consumo de lote FIFO, FEFO e LIFO").
 * FEFO pega antes o lote que vence primeiro; lote sem validade vai para o fim.
 * FIFO pega o recebido primeiro; LIFO o recebido por ultimo.
 */
export type EstrategiaConsumo = "FEFO" | "FIFO" | "LIFO";

export interface LoteConsumivel {
  id: string;
  data_validade?: string | null;
  data_recebimento?: string | null;
}

const MILISSEGUNDOS_POR_DIA = 1000 * 3600 * 24;

function tempo(valor?: string | null): number | null {
  if (!valor) return null;
  const ms = new Date(valor).getTime();
  return Number.isNaN(ms) ? null : ms;
}

/** Estrategia padrao: item com validade gira por FEFO, sem validade por FIFO. */
export function estrategiaDeConsumo(lotes: LoteConsumivel[]): EstrategiaConsumo {
  return lotes.some((l) => tempo(l.data_validade) !== null) ? "FEFO" : "FIFO";
}

export function diasParaVencer(
  dataValidade?: string | null,
  hoje: Date = new Date()
): number | null {
  const ms = tempo(dataValidade);
  if (ms === null) return null;
  return Math.ceil((ms - hoje.getTime()) / MILISSEGUNDOS_POR_DIA);
}

/**
 * Ordena os lotes na ordem em que devem ser consumidos. Somente leitura: devolve um
 * novo array para nao alterar a lista original da tela.
 */
export function ordenarLotesParaConsumo<T extends LoteConsumivel>(
  lotes: T[],
  estrategia: EstrategiaConsumo = estrategiaDeConsumo(lotes)
): T[] {
  const chave = {
    FEFO: (l: T) => tempo(l.data_validade) ?? Number.POSITIVE_INFINITY,
    FIFO: (l: T) => tempo(l.data_recebimento) ?? Number.POSITIVE_INFINITY,
    LIFO: (l: T) => -(tempo(l.data_recebimento) ?? Number.POSITIVE_INFINITY),
  }[estrategia];

  return [...lotes].sort((a, b) => {
    const diff = chave(a) - chave(b);
    if (diff !== 0) return diff;
    return a.id.localeCompare(b.id);
  });
}

/** Lote que a rotacao manda consumir primeiro (null quando nao ha lote). */
export function loteSugerido<T extends LoteConsumivel>(
  lotes: T[],
  estrategia?: EstrategiaConsumo
): T | null {
  return ordenarLotesParaConsumo(lotes, estrategia)[0] ?? null;
}
