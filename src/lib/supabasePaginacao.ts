/**
 * Leitura paginada do Supabase para calculo agregado no cliente.
 *
 * Um `.limit(500)` solto numa consulta sem `.order()` devolve um subconjunto arbitrario, que pode
 * mudar entre dois cliques: serve para listar na tela, nao para somar. Onde o resultado alimenta
 * denominador, contagem ou gravacao, o conjunto tem de ser completo e determinístico — e e isso
 * que este helper faz: paginas de 500 linhas ordenadas, concatenadas ate a tabela acabar.
 */
export const PAGINA_SUPABASE = 500;

/** 40 paginas = 20.000 linhas por consulta: teto para o laco nao ficar sem fim. */
export const MAX_PAGINAS_SUPABASE = 40;

type RespostaPagina<T> = PromiseLike<{
  data: T[] | null;
  error: { message: string } | null;
}>;

export interface ResultadoPaginado<T> {
  linhas: T[];
  /** `true` quando o teto de paginas foi atingido, ou seja: o conjunto esta incompleto. */
  truncado: boolean;
}

/**
 * Chama `consulta(de, ate)` em paginas de {@link PAGINA_SUPABASE} linhas ate vir uma pagina
 * incompleta. A consulta precisa estar ordenada (`.order(...)`) para as paginas nao se repetirem
 * nem se perderem. Erro de qualquer pagina e lancado: calculo sobre dado faltando mente.
 */
export async function buscarPaginado<T>(
  consulta: (de: number, ate: number) => RespostaPagina<T>
): Promise<ResultadoPaginado<T>> {
  const linhas: T[] = [];

  for (let pagina = 0; pagina < MAX_PAGINAS_SUPABASE; pagina++) {
    const de = pagina * PAGINA_SUPABASE;
    const { data, error } = await consulta(de, de + PAGINA_SUPABASE - 1);
    if (error) throw error;

    const lote = data ?? [];
    linhas.push(...lote);
    if (lote.length < PAGINA_SUPABASE) return { linhas, truncado: false };
  }

  return { linhas, truncado: true };
}
