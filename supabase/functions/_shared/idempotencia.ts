/**
 * Idempotencia de requisicao (F185).
 *
 * Problema: as funcoes que criam documento geravam o identificador com `Date.now()`
 * (`create-purchase-order/index.ts:21`, e o mesmo padrao em mais 11). Duas consequencias:
 *
 *   1. retry do cliente -- timeout de rede, botao clicado duas vezes, novo deploy do front --
 *      criava um SEGUNDO documento. Nada no servidor ligava a segunda tentativa a primeira;
 *   2. `Date.now()` tem resolucao de 1 ms: duas requisicoes no mesmo milissegundo geravam o
 *      MESMO numero e a segunda batia no UNIQUE de `order_number`.
 *
 * Desenho: o cliente manda `Idempotency-Key` (o padrao de mercado, o mesmo header que
 * `_shared/erp.ts` ja repassa ao ERP). A chave e OPCIONAL -- sem ela o comportamento antigo
 * continua, para nao quebrar chamador que nao manda o header. Quando vem, a chave vira o
 * proprio identificador do documento, que ja tem indice unico no banco: o segundo caminho nao
 * cria nada, apenas devolve o primeiro.
 *
 * Sem tabela nem migration: a unicidade que o documento ja tem faz o trabalho.
 */

/** Header canonico. `Headers` normaliza para minusculo. */
export const CABECALHO_IDEMPOTENCIA = "idempotency-key";

/** Limite conservador: a chave vai para o indice do numero do documento. */
const TAMANHO_MAXIMO_CHAVE = 128;

/**
 * Chave enviada pelo cliente, ou `null` quando ele nao mandou.
 *
 * Chave invalida (vazia, longa demais, so espacos) e LANCADA: aceitar em silencio uma chave
 * ruim seria fingir idempotencia que nao existe. Quem chama converte em erro publico.
 */
export function chaveIdempotencia(req: Request): string | null {
  const bruta = req.headers.get(CABECALHO_IDEMPOTENCIA);
  if (bruta === null) return null;
  const chave = bruta.trim();
  if (chave.length === 0) {
    throw new Error("Idempotency-Key veio vazio: mande a chave ou omita o header");
  }
  if (chave.length > TAMANHO_MAXIMO_CHAVE) {
    throw new Error(
      `Idempotency-Key com ${chave.length} caracteres: o limite e ${TAMANHO_MAXIMO_CHAVE}`,
    );
  }
  return chave;
}

/**
 * Numero do documento derivado da chave, ou `null` quando nao ha chave.
 *
 * O segmento `IDEM` separa dos numeros legados (`PO-<epoch>`), entao registro antigo continua
 * valido e a origem fica legivel no historico.
 */
export function numeroIdempotente(prefixo: string, chave: string | null): string | null {
  if (chave === null) return null;
  return `${prefixo}-IDEM-${chave}`;
}

/**
 * Verdadeiro quando o INSERT bateu em violacao de unicidade -- o documento ja existia com este
 * numero, ou seja, a requisicao e um replay da original.
 *
 * O codigo do Postgres e 23505; o client do Supabase tambem entrega o texto. Checar os dois
 * evita depender de detalhe de versao do client.
 */
export function ehViolacaoDeUnicidade(erro: unknown): boolean {
  if (!erro || typeof erro !== "object") return false;
  const e = erro as { code?: unknown; message?: unknown; details?: unknown };
  if (e.code === "23505") return true;
  // O Postgres as vezes entrega so `details` ("Key (order_number)=(...) already exists.") e
  // as vezes so `message`, dependendo de quem serializou o erro. Os dois entram na busca.
  const texto = `${e.message ?? ""} ${e.details ?? ""}`.toLowerCase();
  return (
    texto.includes("duplicate key") ||
    texto.includes("23505") ||
    texto.includes("already exists")
  );
}