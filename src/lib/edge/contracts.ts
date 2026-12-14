/**
 * E-061 do PLANO_190: o front passa a dizer qual versao do contrato do webhook quer consumir.
 *
 * O registry da edge (`_shared/contracts/registry.ts`, ADR 0003) negocia a versao pelo header
 * `X-Estoki-Contract-Version`: sem o header a funcao assume a versao mais antiga ativa e devolve a
 * versao na versao mais nova que souber falar, o que quebra em silencio quando a antiga sai de cena.
 * Pedir a versao que o codigo entende transforma isso em 400 `UNSUPPORTED_VERSION` visivel.
 *
 * A lista abaixo espelha `CONTRATOS_CLIENTE`; `src/lib/edge/__tests__/contracts.test.ts` compara as
 * duas e falha quando alguem sobe a versao so de um lado.
 */

/** Header lido por `resolveVersion` na edge. Precisa ser identico a `HEADER_VERSAO_CONTRATO`. */
export const HEADER_VERSAO_CONTRATO = "X-Estoki-Contract-Version";

/** Codigo do 400 quando a versao pedida nao existe mais na funcao. */
export const CODIGO_VERSAO_NAO_SUPORTADA = "UNSUPPORTED_VERSION";

/**
 * Versao do contrato que cada funcao de webhook consome hoje.
 * Funcao fora do mapa nao recebe header — a funcao nao negocia versao e o header seria ignorado.
 */
export const CONTRATOS_CLIENTE: Readonly<Record<string, string>> = {
  "stripe-webhook": "1",
};

/** Header a enviar para `nome`, ou `undefined` quando a funcao nao negocia versao. */
export function versaoDoContrato(nome: string): string | undefined {
  return CONTRATOS_CLIENTE[nome];
}

/** O erro 400 do registry: a funcao nao fala mais a versao que o front pediu. */
export function ehVersaoNaoSuportada(codigo: unknown): boolean {
  return codigo === CODIGO_VERSAO_NAO_SUPORTADA;
}
