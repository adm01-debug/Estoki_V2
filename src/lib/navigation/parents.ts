/**
 * Pai logico de cada rota, para o Voltar quando NAO ha historico dentro do app
 * (aba aberta direto num deep link, ou primeira tela da sessao).
 *
 * Subir um segmento da URL (`/a/b/c` -> `/a/b`) acerta nas rotas de detalhe
 * (`/triagem/:id` -> `/triagem`), mas erra em duas familias registradas:
 * `/recebimento/conferencia/:id` subiria para `/recebimento/conferencia`, que
 * nao existe (`src/routes/wmsRoutes.tsx:131` so registra com `:id`), e
 * `/admin/<algo>` subiria para `/admin`, que nao e rota nenhuma. Nos dois casos
 * o Voltar levava a uma rota inexistente.
 */

/** Destino do Voltar: para onde ir e a chave i18n do rotulo, quando conhecida. */
export interface DestinoVoltar {
  caminho: string;
  /** Chave i18n do rotulo do destino; `null` quando o destino nao tem rotulo conhecido. */
  chaveRotulo: string | null;
}

/** Fallback global do Voltar quando nao ha historico nem pai calculavel. */
export const ROTA_PAI_PADRAO = "/dashboard";

/**
 * Prefixo -> pai declarado. Ordem importa: o primeiro prefixo que casar vence,
 * entao o mais especifico vem antes.
 */
const PAIS_DECLARADOS: ReadonlyArray<{
  prefixo: string;
  caminho: string;
  chaveRotulo: string;
}> = [
  {
    prefixo: "/recebimento/conferencia",
    caminho: "/recebimento",
    chaveRotulo: "navegacao.destinos.recebimento",
  },
  { prefixo: "/admin", caminho: ROTA_PAI_PADRAO, chaveRotulo: "navegacao.destinos.dashboard" },
];

/** Rotulo conhecido das rotas de topo que viram pai por subida de segmento. */
const ROTULOS_DE_TOPO: Readonly<Record<string, string>> = {
  "/": "navegacao.destinos.inicio",
  "/dashboard": "navegacao.destinos.dashboard",
  "/recebimento": "navegacao.destinos.recebimento",
  "/triagem": "navegacao.destinos.triagem",
  "/estoque": "navegacao.destinos.estoque",
  "/inventario": "navegacao.destinos.inventario",
  "/inventory": "navegacao.destinos.inventario",
  "/clientes": "navegacao.destinos.clientes",
  "/armazens": "navegacao.destinos.armazens",
  "/pedidos": "navegacao.destinos.pedidos",
};

/**
 * Resolve o destino do Voltar para um pathname. Usa, em ordem: pai declarado
 * por prefixo, subida de um segmento da URL, `fallback`.
 */
export function resolverDestinoVoltar(
  pathname: string,
  fallback: string = ROTA_PAI_PADRAO
): DestinoVoltar {
  const declarado = PAIS_DECLARADOS.find(
    (entrada) => pathname === entrada.prefixo || pathname.startsWith(`${entrada.prefixo}/`)
  );
  if (declarado) {
    return { caminho: declarado.caminho, chaveRotulo: declarado.chaveRotulo };
  }

  const segmentos = pathname.split("/").filter(Boolean);
  const caminho = segmentos.length > 1 ? `/${segmentos.slice(0, -1).join("/")}` : fallback;

  return { caminho, chaveRotulo: ROTULOS_DE_TOPO[caminho] ?? null };
}
