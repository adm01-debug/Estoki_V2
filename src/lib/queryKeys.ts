/**
 * Fabrica de chaves de query (etapa E-189 do PLANO_190).
 *
 * O que existia: 203 `queryKey: ["..."]` literais espalhados por `src/`, cada um repetido a mao
 * na definicao e na invalidacao. Isso cria dois problemas que ja estao no codigo:
 *
 * 1. `invalidateQueries()` sem argumento em `WMSStatusBadge.tsx:26` — o botao "sincronizar" do
 *    header refazia TODAS as queries do app (203 chaves), inclusive as de tela que o usuario nem
 *    esta vendo. Sem uma lista de raizes nao havia como invalidar so o dominio de estoque.
 * 2. Renomear uma chave exige achar todos os literais; um esquecido vira cache que nunca e
 *    invalidado — a tela mostra numero velho e ninguem entende por que.
 *
 * Escopo desta etapa: a fabrica nasce com as raizes do WMS, que e o que a invalidacao em massa
 * precisava distinguir. As 203 telas migram para `chaves.*` conforme forem tocadas — migrar todas
 * de uma vez seria um refactor de 200 arquivos sem mudar comportamento, e este arquivo e o lugar
 * onde a chave passa a ter um dono. Cada raiz aqui tem de bater com o literal usado na tela: o
 * teste `queryKeys.test.ts` lê os literais do repositorio e reprova raiz que ninguem usa.
 */

/**
 * Raizes de query do dominio de estoque/WMS, exatamente como o codigo as grava hoje.
 *
 * Prefixo entra, sufixo nao: `lotes-list` e `etiquetas-lotes` compartilham a raiz `lotes`? Nao —
 * o PostgREST/TanStack compara por igualdade no primeiro elemento do array. Por isso a lista e dos
 * literais reais, e `ehChaveWms` casa por raiz **ou por prefixo com hifen**, que e o que faz
 * `lotes-list` cair em `lotes`.
 */
export const RAIZES_WMS = [
  "estoque-posicoes",
  "estoque-seguranca",
  "estoque-seguranca-sem-giro",
  "produtos",
  "produtos-busca",
  "produtos-previsao",
  "produtos-sync-estado",
  "produtos-para-lote",
  "produto-historico",
  "produto-por-id",
  "lotes-list",
  "lotes-para-triagem",
  "lotes-rotacao",
  "lote-trilha",
  "etiquetas-lotes",
  "kanban-lotes",
  "qualidade-lotes",
  "posicao-detalhe",
  "posicoes-select",
  "recebimentos",
  "picking-tasks",
  "putaway-tasks",
  "tarefas",
  "tarefas-operadores",
  "ondas-list",
  "romaneios",
  "romaneios-em-transito",
  "romaneio-cliente",
  "triagens",
  "armazem",
  "armazens",
  "armazens-para-pedido",
  "armazem-indicadores",
  "inventario-config",
  "automacoes-reposicao",
] as const;

export type RaizWms = (typeof RAIZES_WMS)[number];

/**
 * Chaves do dominio de estoque. A fabrica e o dono da chave: a tela importa daqui em vez de repetir
 * o literal na definicao e na invalidacao.
 */
export const chaves = {
  estoquePosicoes: {
    todas: ["estoque-posicoes"] as const,
    lista: (filtros?: Record<string, unknown>) => ["estoque-posicoes", filtros ?? {}] as const,
    detalhe: (posicaoId: string) => ["posicao-detalhe", posicaoId] as const,
  },
  produtos: {
    todas: ["produtos"] as const,
    busca: (termo: string) => ["produtos-busca", termo] as const,
  },
  lotes: {
    lista: ["lotes-list"] as const,
    porProduto: (produtoId: string) => ["produtos-para-lote", produtoId] as const,
    trilha: (loteId: string) => ["lote-trilha", loteId] as const,
  },
  recebimentos: {
    todas: ["recebimentos"] as const,
  },
  picking: {
    todas: ["picking-tasks"] as const,
  },
  putaway: {
    todas: ["putaway-tasks"] as const,
  },
  ondas: {
    lista: ["ondas-list"] as const,
  },
  romaneios: {
    todas: ["romaneios"] as const,
  },
  triagens: {
    todas: ["triagens"] as const,
  },
  armazens: {
    todas: ["armazens"] as const,
  },
} as const;

/**
 * Predicado de `invalidateQueries` que atinge so o dominio de estoque.
 *
 * Usado no lugar de `invalidateQueries()` sem filtro: o botao de sincronizar do header passa a
 * refazer apenas as consultas de estoque, em vez das 203 do app. Tela que o usuario esta vendo e
 * nao e de estoque (financeiro, relatorios, CRM) deixa de recarregar sem motivo.
 */
export function ehChaveWms(queryKey: readonly unknown[]): boolean {
  const raiz = queryKey[0];
  if (typeof raiz !== "string") return false;
  if ((RAIZES_WMS as readonly string[]).includes(raiz)) return true;
  // Variante com sufixo (`lotes-list` ja esta na lista; isto cobre `estoque-seguranca-algo`).
  return RAIZES_WMS.some((r) => raiz.startsWith(`${r}-`));
}
