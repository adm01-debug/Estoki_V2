/**
 * Cliente HTTP resiliente para chamadas a APIs de terceiros (F182/F183).
 *
 * Antes: 40 funcoes chamavam `fetch` cru sem timeout e 8 delas devolviam o corpo
 * de erro da API de terceiro como se fosse resultado valido. Um provedor lento
 * travava a function ate o limite da plataforma (150s) e o cliente ficava sem
 * resposta nenhuma.
 *
 * Regra:
 * - timeout padrao de 10s, abortado por `AbortController`;
 * - `res.ok === false` vira `ErroExterno` com o status e um trecho do corpo,
 *   para a function responder 502 (falha de terceiro) em vez de 2xx;
 * - o token nunca vai para o log (o corpo do erro e truncado em 500 chars).
 *
 * Complementa `erp.ts` (que ja tem breaker + retry + idempotencia): aqui e o
 * cliente simples, sem breaker, para APIs nao-ERP (OpenAI, Correios, Slack...).
 */

export class ErroExterno extends Error {
  servico: string;
  status: number;
  detalhe: string;

  constructor(servico: string, status: number, detalhe: string) {
    super(`${servico} respondeu ${status}`);
    this.name = "ErroExterno";
    this.servico = servico;
    this.status = status;
    this.detalhe = detalhe;
  }
}

export interface OpcoesFetchExterno extends RequestInit {
  /** Nome do servico, usado no erro e no log. Ex.: "openai", "correios". */
  servico: string;
  /** Tempo maximo em ms. Padrao 10_000. */
  timeoutMs?: number;
  /** Rejeitar quando `res.ok` for false. Padrao true. */
  falharEmErroHttp?: boolean;
}

const TIMEOUT_PADRAO_MS = 10_000;
const TRECHO_CORPO = 500;

/**
 * `fetch` com timeout e checagem de status.
 *
 *   const res = await fetchExterno(url, { servico: "openai", method: "POST", body });
 *   const data = await res.json();
 */
export async function fetchExterno(url: string, opcoes: OpcoesFetchExterno): Promise<Response> {
  const { servico, timeoutMs = TIMEOUT_PADRAO_MS, falharEmErroHttp = true, ...init } = opcoes;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: init.signal ?? ctrl.signal });
  } catch (err) {
    const abortado = err instanceof Error && err.name === "AbortError";
    throw new ErroExterno(
      servico,
      abortado ? 504 : 502,
      abortado ? `sem resposta em ${timeoutMs}ms` : String(err),
    );
  } finally {
    clearTimeout(timer);
  }

  if (falharEmErroHttp && !res.ok) {
    const corpo = await res.text().catch(() => "");
    throw new ErroExterno(servico, res.status, corpo.slice(0, TRECHO_CORPO));
  }

  return res;
}

/** `fetch` externo + `json()` numa chamada. */
export async function fetchExternoJson<T = unknown>(
  url: string,
  opcoes: OpcoesFetchExterno,
): Promise<T> {
  const res = await fetchExterno(url, opcoes);
  try {
    return (await res.json()) as T;
  } catch {
    throw new ErroExterno(opcoes.servico, res.status, "resposta nao e JSON");
  }
}