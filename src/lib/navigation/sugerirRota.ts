/**
 * Sugestao de rota para o 404 (U-034).
 *
 * Nao existe fonte unica de rotas no repo (o routeMeta de U-025 nao foi criado),
 * entao o chamador passa a lista de paths que conhece — hoje `getAllNavItems()`
 * do menu lateral, que cobre as rotas alcancaveis pela navegacao.
 */

/** Distancia de edicao (Levenshtein) entre duas strings. */
export function distanciaEdicao(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let anterior = Array.from({ length: b.length + 1 }, (_, i) => i);

  for (let i = 1; i <= a.length; i++) {
    const atual: number[] = [i];
    for (let j = 1; j <= b.length; j++) {
      const custo = a[i - 1] === b[j - 1] ? 0 : 1;
      atual[j] = Math.min(atual[j - 1] + 1, anterior[j] + 1, anterior[j - 1] + custo);
    }
    anterior = atual;
  }

  return anterior[b.length];
}

/**
 * Devolve o path conhecido mais parecido com `tentado`, ou `null` quando
 * nenhum candidato esta perto o bastante para valer a sugestao.
 */
export function sugerirRota(tentado: string, conhecidos: string[]): string | null {
  const alvo = normalizar(tentado);
  if (!alvo) return null;

  let melhor: { path: string; distancia: number } | null = null;

  for (const candidato of conhecidos) {
    const comparavel = normalizar(candidato);
    if (!comparavel) continue;
    const distancia = distanciaEdicao(alvo, comparavel);
    if (!melhor || distancia < melhor.distancia) melhor = { path: candidato, distancia };
  }

  if (!melhor) return null;

  // Tolerancia proporcional ao tamanho: ~1 erro a cada 3 caracteres, no maximo 4.
  const limite = Math.min(4, Math.max(1, Math.floor(alvo.length / 3)));
  return melhor.distancia <= limite ? melhor.path : null;
}

function normalizar(path: string): string {
  return path.trim().toLowerCase().replace(/\/+$/, "");
}
