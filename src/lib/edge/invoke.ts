/**
 * E-023 do PLANO_190: cliente tipado que lê o corpo do erro.
 *
 * Antes, nenhum ponto do front lia `error.context`, então o campo
 * `details`/`fields` do envelope 422 (E-013) nunca chegava à tela — o
 * usuário via só "Failed to send a request to the Edge Function".
 */
import { supabase } from "@/integrations/supabase/client";
import {
  CODIGO_VERSAO_NAO_SUPORTADA,
  ehVersaoNaoSuportada,
  HEADER_VERSAO_CONTRATO,
  versaoDoContrato,
} from "./contracts";

export interface CampoInvalido {
  path: string;
  code?: string;
  message?: string;
}

export interface CorpoErroEdge {
  error?: string | { code?: string; message?: string };
  /** Mensagem legível no nível do corpo. O 429 do rate limit manda `error: "rate_limited"` +
   *  `message`, e `error` sozinho é o código, não a frase. */
  message?: string;
  details?: Record<string, string[]>;
  fields?: CampoInvalido[];
  request_id?: string;
  /** Campos extras que a função manda junto do erro (ex.: `mode`/`motivo` do carrier-track). */
  [extra: string]: unknown;
}

/** 422: JSON válido que viola o schema. Traz os campos para o formulário. */
export class EdgeValidationError extends Error {
  readonly fields: CampoInvalido[];
  readonly requestId?: string;

  constructor(fields: CampoInvalido[], mensagem = "Payload inválido", requestId?: string) {
    super(mensagem);
    this.name = "EdgeValidationError";
    this.fields = fields;
    this.requestId = requestId;
  }
}

/** Qualquer outro status de erro devolvido pela função. */
export class EdgeHttpError extends Error {
  readonly status?: number;
  readonly requestId?: string;
  readonly functionName: string;
  /** Corpo de erro inteiro: `details` carrega os campos extras que a função devolveu. */
  readonly details?: Record<string, unknown>;
  /** `error.code` do envelope, quando a função manda um (ex.: `UNSUPPORTED_VERSION`). */
  readonly code?: string;

  constructor(
    functionName: string,
    mensagem: string,
    status?: number,
    requestId?: string,
    details?: Record<string, unknown>,
    code?: string
  ) {
    super(mensagem);
    this.name = "EdgeHttpError";
    this.functionName = functionName;
    this.status = status;
    this.requestId = requestId;
    this.details = details;
    this.code = code;
  }
}

/** 429: a função recusa por excesso de chamadas num intervalo. Traz quanto esperar. */
export class EdgeRateLimitError extends Error {
  readonly functionName: string;
  readonly retryAfterSegundos?: number;
  readonly requestId?: string;

  constructor(
    functionName: string,
    mensagem: string,
    retryAfterSegundos?: number,
    requestId?: string
  ) {
    super(mensagem);
    this.name = "EdgeRateLimitError";
    this.functionName = functionName;
    this.retryAfterSegundos = retryAfterSegundos;
    this.requestId = requestId;
  }
}

function mensagemDoCorpo(corpo: CorpoErroEdge | null): string | undefined {
  const e = corpo?.error;
  if (typeof e === "string") return e;
  return e?.message;
}

/** Converte `details` (mapa) ou `fields` (lista) no mesmo formato. */
export function normalizarCampos(corpo: CorpoErroEdge | null): CampoInvalido[] {
  if (!corpo) return [];
  if (Array.isArray(corpo.fields) && corpo.fields.length > 0) return corpo.fields;
  const details = corpo.details ?? {};
  return Object.entries(details).map(([path, mensagens]) => ({
    path,
    message: Array.isArray(mensagens) ? mensagens.join("; ") : String(mensagens),
  }));
}

/** Lê o corpo JSON de uma resposta de erro sem estourar se não for JSON. */
async function lerCorpo(
  erro: unknown
): Promise<{ corpo: CorpoErroEdge | null; status?: number; retryAfter?: number }> {
  const contexto = (erro as { context?: unknown })?.context;
  if (!contexto || typeof (contexto as Response).json !== "function") return { corpo: null };
  const resposta = contexto as Response;
  const retryAfter = segundosDoRetryAfter(resposta);
  try {
    return {
      corpo: (await resposta.json()) as CorpoErroEdge,
      status: resposta.status,
      retryAfter,
    };
  } catch {
    return { corpo: null, status: resposta.status, retryAfter };
  }
}

/**
 * Quanto esperar num 429. `_shared/rate-limit.ts:rateLimitResponse` manda o número no header
 * `Retry-After` e no corpo (`retry_after_seconds`); o header vem primeiro porque continua legível
 * quando o corpo do erro não é JSON.
 */
function segundosDoRetryAfter(resposta: Response): number | undefined {
  const header = resposta.headers.get("Retry-After");
  if (header) {
    const n = Number.parseInt(header, 10);
    if (Number.isFinite(n) && n >= 0) return n;
  }
  return undefined;
}

/**
 * Invoca uma edge function e lança erro tipado quando ela responde erro.
 * Sucesso devolve o corpo já desserializado.
 */
export async function invokeFn<
  TIn extends Record<string, unknown> | FormData = Record<string, unknown>,
  TOut = unknown,
>(name: string, body?: TIn): Promise<TOut> {
  const versao = versaoDoContrato(name);
  const { data, error } = await supabase.functions.invoke(name, {
    body,
    ...(versao ? { headers: { [HEADER_VERSAO_CONTRATO]: versao } } : {}),
  });
  if (!error) return data as TOut;

  const { corpo, status, retryAfter } = await lerCorpo(error);
  const campos = normalizarCampos(corpo);
  const requestId = corpo?.request_id;
  const mensagem = mensagemDoCorpo(corpo);

  // 429 antes de qualquer outra leitura: o corpo de rate limit não tem `details` de campo, e sem
  // este ramo a tela mostrava só "Too many requests. Try again later." sem dizer por quanto tempo.
  if (status === 429) {
    const doCorpo = Number(corpo?.retry_after_seconds);
    const texto =
      typeof corpo?.message === "string" && corpo.message.trim()
        ? corpo.message
        : (mensagem ?? "Muitas chamadas em pouco tempo.");
    throw new EdgeRateLimitError(
      name,
      texto,
      Number.isFinite(doCorpo) ? doCorpo : retryAfter,
      requestId
    );
  }

  // Só 422 é erro de campo. Um 503 (ex.: carrier-track sem credencial) traz `details` informativo
  // e cairia em EdgeValidationError, escondendo `status` e o motivo de quem chamou.
  if ((status === undefined || status === 422) && campos.length > 0) {
    throw new EdgeValidationError(campos, mensagem ?? "Payload inválido", requestId);
  }

  const codigo = typeof corpo?.error === "object" ? corpo.error?.code : undefined;

  // 400 UNSUPPORTED_VERSION: o front pediu uma versao que a funcao nao fala mais. Sem esta frase o
  // usuario via so o codigo cru e o suporte demorava a ligar os pontos com o deploy.
  if (ehVersaoNaoSuportada(codigo)) {
    throw new EdgeHttpError(
      name,
      `A versão ${versao ?? "do contrato"} de ${name} não é mais aceita pelo servidor. Atualize a página.`,
      status,
      requestId,
      corpo?.details,
      CODIGO_VERSAO_NAO_SUPORTADA
    );
  }

  throw new EdgeHttpError(
    name,
    mensagem ?? (error as Error)?.message ?? `Falha ao chamar ${name}`,
    status,
    requestId,
    corpo?.details,
    codigo
  );
}

/**
 * Converte os campos do erro em chamadas de `setError` do react-hook-form.
 * Devolve quantos campos foram aplicados no formulário.
 */
export function fieldErrorsToForm(
  fields: CampoInvalido[],
  setError: (nome: string, erro: { type: string; message: string }) => void
): number {
  let aplicados = 0;
  for (const campo of fields) {
    const nome = campo.path.split(".")[0];
    if (!nome) continue;
    setError(nome, { type: "server", message: campo.message ?? "Valor inválido" });
    aplicados += 1;
  }
  return aplicados;
}

/** Mensagem pronta para toast quando o erro não é de campo. */
export function mensagemParaUsuario(erro: unknown): string {
  if (erro instanceof EdgeValidationError) return erro.message;
  if (erro instanceof EdgeRateLimitError) {
    const espera =
      erro.retryAfterSegundos && erro.retryAfterSegundos > 0
        ? ` Tente de novo em ${erro.retryAfterSegundos}s.`
        : " Tente de novo em instantes.";
    return `${erro.message}${espera}`;
  }
  if (erro instanceof EdgeHttpError) {
    const id = erro.requestId ? ` (ref. ${erro.requestId})` : "";
    return `${erro.message}${id}`;
  }
  return erro instanceof Error ? erro.message : "Erro inesperado";
}
