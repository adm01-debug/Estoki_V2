/**
 * Lê todas as linhas de uma consulta PostgREST em páginas.
 *
 * O PostgREST do Supabase corta a resposta em `max_rows` (1000 por padrão) mesmo com
 * `.limit(20000)`: o resultado vinha truncado sem erro. A consulta recebe o intervalo
 * `[de, ate]` e deve ter `.order(...)` estável para as páginas não se sobreporem.
 */
export interface PaginaLida<T> {
  data: T[] | null;
  error: unknown;
}

export async function lerTodas<T>(
  pagina: (de: number, ate: number) => PromiseLike<PaginaLida<T>>,
  tamanho = 1000,
  maximo = 100000,
): Promise<T[]> {
  const todas: T[] = [];
  for (let de = 0; de < maximo; de += tamanho) {
    const { data, error } = await pagina(de, de + tamanho - 1);
    if (error) throw error;
    const linhas = data ?? [];
    todas.push(...linhas);
    if (linhas.length < tamanho) break;
  }
  return todas;
}
