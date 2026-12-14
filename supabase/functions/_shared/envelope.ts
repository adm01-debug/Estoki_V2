/**
 * Envelope único de erro das Edge Functions (E-013/E-014 do PLANO_190).
 *
 * Antes: cada função respondia 400 com `{ success, error, details }` ou com
 * `{ error }` cru, e exceção interna virava 400 — o front não distinguia
 * "você digitou errado" de "o servidor quebrou". Agora:
 *
 *   422 VALIDATION_ERROR → body não passou no schema; `details` traz o campo
 *   422 INVALID_JSON     → body não é JSON legível
 *   405 METHOD_NOT_ALLOWED → método fora do contrato (header `Allow`)
 *   404 NOT_FOUND, 500 INTERNAL_ERROR → exceção não tratada; a mensagem real
 *     só vai para o log, nunca para o cliente (evita vazar nome de tabela).
 *
 * Erro de negócio esperado dentro do `try` deve ser lançado como `ErroPublico`.
 */
import type { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "./cors.ts";
import { ErroExterno } from "./fetch-resiliente.ts";
import { requestIdFrom } from "./logger.ts";

export const CODIGOS = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  INVALID_JSON: "INVALID_JSON",
  METHOD_NOT_ALLOWED: "METHOD_NOT_ALLOWED",
  NOT_FOUND: "NOT_FOUND",
  INTERNAL_ERROR: "INTERNAL_ERROR",
  /** Dependência externa (banco, RPC, terceiro) falhou — não é culpa do body. */
  DEPENDENCY_ERROR: "DEPENDENCY_ERROR",
  /** Sem sessão: o token não é de um usuário real (ou não veio). */
  UNAUTHORIZED: "UNAUTHORIZED",
  /** Sessão válida, papel insuficiente. Distinto de UNAUTHORIZED de propósito:
   *  o front mostra "sem permissão", não manda o usuário logar de novo. */
  FORBIDDEN: "FORBIDDEN",
  /** A rota existe e está publicada, mas a capacidade não foi construída. Existe para que um
   *  endpoint inacabado diga a verdade em vez de responder `success: true` com o eco do corpo —
   *  que é o que faz o front comemorar uma ação que nunca aconteceu. */
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
} as const;

export type CodigoErro = (typeof CODIGOS)[keyof typeof CODIGOS];

export type ValidationDetails = Record<string, string[]>;

export interface ErroEnvelope {
  success: false;
  error: string;
  code: CodigoErro;
  details?: ValidationDetails;
}

/** Monta o corpo do erro. Puro: não toca em rede, dá para testar isolado. */
export function montarErro(
  code: CodigoErro,
  error: string,
  details?: ValidationDetails | Record<string, unknown>,
): ErroEnvelope {
  const limpos = details && Object.keys(details).length ? details : undefined;
  return limpos
    ? ({ success: false, error, code, details: limpos } as ErroEnvelope)
    : { success: false, error, code };
}

export function erro(
  req: Request,
  status: number,
  code: CodigoErro,
  mensagem: string,
  details?: ValidationDetails | Record<string, unknown>,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(montarErro(code, mensagem, details)), {
    status,
    headers: {
      ...getCorsHeaders(req),
      "Content-Type": "application/json",
      // Rastreabilidade mesmo em funcao que nao usa withLogging.
      "x-request-id": requestIdFrom(req),
      ...extraHeaders,
    },
  });
}

/** 401: não há sessão de usuário nem chamada interna. */
export function semSessao(req: Request, mensagem = "Sessão obrigatória"): Response {
  return erro(req, 401, CODIGOS.UNAUTHORIZED, mensagem);
}

/**
 * 501: a rota está no ar mas a capacidade não existe. Use em endpoint publicado e inacabado, em vez
 * de devolver `success: true`: um eco com sucesso faz o front dar a ação por feita.
 * `details.falta` descreve, em uma linha, o que precisa ser construído.
 */
export function naoImplementado(req: Request, mensagem: string, falta?: string): Response {
  return erro(
    req,
    501,
    CODIGOS.NOT_IMPLEMENTED,
    mensagem,
    falta ? { falta } : undefined,
  );
}

/** 403: a sessão existe, o papel não basta. `details.papeis_exigidos` diz o que falta. */
export function semPermissao(
  req: Request,
  papeisExigidos: readonly string[],
  mensagem = "Permissão insuficiente",
): Response {
  return erro(req, 403, CODIGOS.FORBIDDEN, mensagem, {
    papeis_exigidos: [...papeisExigidos],
  });
}

export function semValidacao(
  req: Request,
  details: ValidationDetails | Record<string, unknown>,
  mensagem = "Dados inválidos",
): Response {
  return erro(req, 422, CODIGOS.VALIDATION_ERROR, mensagem, details);
}

export function metodoNaoPermitido(req: Request, permitidos: string[]): Response {
  return erro(req, 405, CODIGOS.METHOD_NOT_ALLOWED, "Método não permitido", undefined, {
    Allow: permitidos.join(", "),
  });
}

export function naoEncontrado(req: Request, mensagem = "Recurso não encontrado"): Response {
  return erro(req, 404, CODIGOS.NOT_FOUND, mensagem);
}

/** Erro de negócio deliberado: a mensagem é segura para o cliente. */
export class ErroPublico extends Error {
  status: number;
  codigo: CodigoErro;

  constructor(mensagem: string, status = 400, codigo: CodigoErro = CODIGOS.VALIDATION_ERROR) {
    super(mensagem);
    this.name = "ErroPublico";
    this.status = status;
    this.codigo = codigo;
  }
}

function ehDesenvolvimento(): boolean {
  const ambiente = Deno.env.get("ENVIRONMENT") ?? Deno.env.get("DENO_ENV") ?? "";
  return ambiente === "development" || ambiente === "dev";
}

/**
 * Resposta para exceção não tratada: 500 para qualquer falha inesperada.
 * `ErroPublico` escapa dessa regra e responde com o próprio status.
 *
 * `ErroExterno` (falha de terceiro, de `fetchExterno`) também escapa: 504 quando foi timeout e
 * 502 nas demais (5xx ou rede). Antes caía em 500, e um provedor lento ficava indistinguível de bug
 * nosso — nem o log nem o front sabiam se era para tentar de novo.
 */
export function erroInterno(req: Request, error: unknown, funcao: string): Response {
  if (error instanceof ErroPublico) {
    return erro(req, error.status, error.codigo, error.message);
  }

  if (error instanceof ErroExterno) {
    const status = error.status === 504 ? 504 : 502;
    console.error(`[${funcao}] terceiro ${error.servico} respondeu ${error.status}:`, error.detalhe);
    return erro(
      req,
      status,
      CODIGOS.DEPENDENCY_ERROR,
      `${error.servico} indisponível no momento`,
      { servico: error.servico, status_externo: [String(error.status)] },
    );
  }

  console.error(`[${funcao}] erro não tratado:`, error);
  const detalhe = error instanceof Error ? error.message : String(error);
  return erro(
    req,
    500,
    CODIGOS.INTERNAL_ERROR,
    ehDesenvolvimento() ? detalhe : "Erro interno ao processar a solicitação",
  );
}

export type ResultadoCorpo<T> = { ok: true; data: T } | { ok: false; resposta: Response };

/**
 * Lê e valida o body JSON em uma chamada.
 *
 *   const parsed = await corpoValidado(req, MeuSchema);
 *   if (!parsed.ok) return parsed.resposta;
 *   const { campo } = parsed.data;
 */
export async function corpoValidado<T extends z.ZodTypeAny>(
  req: Request,
  schema: T,
  mensagem = "Dados inválidos",
): Promise<ResultadoCorpo<z.infer<T>>> {
  let raw: unknown;
  try {
    raw = await req.json();
  } catch {
    return {
      ok: false,
      resposta: erro(req, 422, CODIGOS.INVALID_JSON, "Corpo da requisição não é JSON válido"),
    };
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, resposta: semValidacao(req, parsed.error.flatten().fieldErrors, mensagem) };
  }

  return { ok: true, data: parsed.data as z.infer<T> };
}

/**
 * Valida a query string (`?a=1&b=2`) no envelope único.
 *
 *   const q = await consultaValidada(req, FiltroSchema);
 *   if (!q.ok) return q.resposta;
 */
export function consultaValidada<T extends z.ZodTypeAny>(
  req: Request,
  schema: T,
  mensagem = "Parâmetros inválidos",
): ResultadoCorpo<z.infer<T>> {
  const bruto = Object.fromEntries(new URL(req.url).searchParams.entries());
  const parsed = schema.safeParse(bruto);
  if (!parsed.success) {
    return { ok: false, resposta: semValidacao(req, parsed.error.flatten().fieldErrors, mensagem) };
  }
  return { ok: true, data: parsed.data as z.infer<T> };
}

/**
 * Mensagem legivel de um `catch`. Os handlers rodam com `useUnknownInCatchVariables`
 * do Deno, entao `error.message` direto nao compila (TS18046) — 49 funcoes tinham
 * esse erro e nunca eram typechecadas (F340).
 */
export function mensagemDeErro(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
