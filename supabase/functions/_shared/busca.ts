// Normalizacao de termo de busca usada por search-products e search-orders.
export const TERMO_MIN = 2;
export const TERMO_MAX = 120;

export function sanitizarTermo(bruto: unknown): string | null {
  if (typeof bruto !== "string") return null;
  // `,` e `(` quebrariam o filtro `or` do PostgREST; `%` e `_` sao curingas do ILIKE.
  const limpo = bruto.replace(/[,()%_\\]/g, " ").replace(/\s+/g, " ").trim();
  if (limpo.length < TERMO_MIN) return null;
  return limpo.slice(0, TERMO_MAX);
}

export function limitar(valor: unknown, padrao = 20, max = 100): number {
  const n = Number(valor);
  if (!Number.isFinite(n) || n <= 0) return padrao;
  return Math.min(Math.trunc(n), max);
}

/** Monta o filtro `or` do PostgREST restrito as colunas informadas. */
export function filtroOr(colunas: string[], termo: string): string {
  return colunas.map((c) => `${c}.ilike.%${termo}%`).join(",");
}
