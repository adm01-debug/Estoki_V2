/**
 * Regras puras da lista de separação (generate-pick-list).
 *
 * `estoque_posicao` NÃO tem `data_validade` (está em `lotes`) nem `codigo` (está em
 * `posicoes_estoque`): ordenar no PostgREST por essas colunas devolve erro e a edge
 * respondia 500 em FEFO e LOCATION. O select já traz as tabelas embutidas, então
 * filtro e ordenação acontecem aqui, em memória.
 */
export type SaldoPosicao = {
  created_at?: string | null;
  posicoes_estoque?: { codigo?: string | null; status?: string | null; warehouse_id?: string | null } | null;
  lotes?: { data_validade?: string | null; status?: string | null } | null;
  [chave: string]: unknown;
};

const POSICAO_INDISPONIVEL = "bloqueado";
const LOTE_INDISPONIVEL = "quarentena";

/** Saldo utilizável: posição não bloqueada, lote fora de quarentena e, se o pedido tem armazém, posição do mesmo armazém. */
export function saldoDisponivel<T extends SaldoPosicao>(saldos: T[], warehouseId: string | null): T[] {
  return saldos.filter((s) => {
    if (s.posicoes_estoque?.status === POSICAO_INDISPONIVEL) return false;
    if (s.lotes?.status === LOTE_INDISPONIVEL) return false;
    if (warehouseId && s.posicoes_estoque?.warehouse_id !== warehouseId) return false;
    return true;
  });
}

function comparaTexto(a: string | null | undefined, b: string | null | undefined): number {
  if (a == null && b == null) return 0;
  if (a == null) return 1; // sem valor vai para o fim
  if (b == null) return -1;
  return a < b ? -1 : a > b ? 1 : 0;
}

/** FIFO = created_at; FEFO = validade do lote (sem lote/validade por último); LOCATION = código da posição. Desempate por created_at. */
export function ordenarSaldos<T extends SaldoPosicao>(saldos: T[], estrategia: string): T[] {
  const chave = (s: T): string | null | undefined => {
    if (estrategia === "FEFO") return s.lotes?.data_validade;
    if (estrategia === "LOCATION") return s.posicoes_estoque?.codigo;
    return s.created_at;
  };
  return [...saldos].sort((a, b) =>
    comparaTexto(chave(a), chave(b)) || comparaTexto(a.created_at, b.created_at)
  );
}
