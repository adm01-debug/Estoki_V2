/**
 * E-023 do PLANO_190: cliente tipado que lê o corpo do erro.
 *
 * Antes, nenhum ponto do front lia `error.context`, então o campo
 * `details`/`fields` do envelope 422 (E-013) nunca chegava à tela — o
 * usuário via só "Failed to send a request to the Edge Function".
 */
import { supabase } from "@/integrations/supabase/client";

export interface CampoInvalido {
  path: string;
  code?: string;
  message?: string;
}

export interface CorpoErroEdge {
  error?: string | { code?: string; message?: string };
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

  constructor(
    functionName: string,
    mensagem: string,
    status?: number,
    requestId?: string,
    details?: Record<string, unknown>
  ) {
    super(mensagem);
    this.name = "EdgeHttpError";
    this.functionName = functionName;
    this.status = status;
    this.requestId = requestId;
    this.details = details;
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
async function lerCorpo(erro: unknown): Promise<{ corpo: CorpoErroEdge | null; status?: number }> {
  const contexto = (erro as { context?: unknown })?.context;
  if (!contexto || typeof (contexto as Response).json !== "function") return { corpo: null };
  const resposta = contexto as Response;
  try {
    return { corpo: (await resposta.json()) as CorpoErroEdge, status: resposta.status };
  } catch {
    return { corpo: null, status: resposta.status };
  }
}

/**
 * Invoca uma edge function e lança erro tipado quando ela responde erro.
 * Sucesso devolve o corpo já desserializado.
 */
export async function invokeFn<
  TIn extends Record<string, unknown> | FormData = Record<string, unknown>,
  TOut = unknown,
>(name: string, body?: TIn): Promise<TOut> {
  const { data, error } = await supabase.functions.invoke(name, { body });
  if (!error) return data as TOut;

  const { corpo, status } = await lerCorpo(error);
  const campos = normalizarCampos(corpo);
  const requestId = corpo?.request_id;
  const mensagem = mensagemDoCorpo(corpo);

  // Só 422 é erro de campo. Um 503 (ex.: carrier-track sem credencial) traz `details` informativo
  // e cairia em EdgeValidationError, escondendo `status` e o motivo de quem chamou.
  if ((status === undefined || status === 422) && campos.length > 0) {
    throw new EdgeValidationError(campos, mensagem ?? "Payload inválido", requestId);
  }

  throw new EdgeHttpError(
    name,
    mensagem ?? (error as Error)?.message ?? `Falha ao chamar ${name}`,
    status,
    requestId,
    corpo?.details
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
  if (erro instanceof EdgeHttpError) {
    const id = erro.requestId ? ` (ref. ${erro.requestId})` : "";
    return `${erro.message}${id}`;
  }
  return erro instanceof Error ? erro.message : "Erro inesperado";
}
