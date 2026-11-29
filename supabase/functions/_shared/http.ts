/**
 * Fachada única de HTTP das Edge Functions (E-013/E-014 do PLANO_190).
 *
 * `envelope.ts` monta o corpo de erro; aqui ficam os leitores de requisição
 * que unem "ler entrada" + "validar" + "responder 422" numa chamada só, para
 * nenhuma função precisar repetir `req.json().catch(() => null)` seguido de
 * `validateInput` (o par que gerava 6 formatos de erro diferentes).
 *
 * Regra de status: 400 é requisição malformada (JSON ilegível, método errado,
 * arquivo grande demais); 422 é JSON válido que viola o schema.
 */
import type { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import {
  CODIGOS,
  corpoValidado,
  erro,
  type ResultadoCorpo,
  semValidacao,
  type ValidationDetails,
} from "./envelope.ts";

export * from "./envelope.ts";

export type Resultado<T> = ResultadoCorpo<T>;

/** Body JSON validado por schema. Alias de `corpoValidado` (nome do E-014). */
export function parseBody<T extends z.ZodTypeAny>(
  req: Request,
  schema: T,
  mensagem?: string,
): Promise<Resultado<z.infer<T>>> {
  return corpoValidado(req, schema, mensagem);
}

/**
 * Query string validada por schema.
 *
 *   const q = parseQuery(req, ListaSchema);
 *   if (!q.ok) return q.resposta;
 */
export function parseQuery<T extends z.ZodTypeAny>(
  req: Request,
  schema: T,
  mensagem = "Parâmetros inválidos",
): Resultado<z.infer<T>> {
  const url = new URL(req.url);
  const bruto: Record<string, string | string[]> = {};
  for (const chave of new Set(url.searchParams.keys())) {
    const valores = url.searchParams.getAll(chave);
    bruto[chave] = valores.length > 1 ? valores : valores[0];
  }

  const parsed = schema.safeParse(bruto);
  if (!parsed.success) {
    return { ok: false, resposta: semValidacao(req, parsed.error.flatten().fieldErrors, mensagem) };
  }
  return { ok: true, data: parsed.data as z.infer<T> };
}

/** Limite padrão de upload das funções multipart (10 MB). */
export const TAMANHO_MAXIMO_UPLOAD = 10 * 1024 * 1024;

export interface FormularioValidado {
  campos: Record<string, string>;
  arquivos: Map<string, File>;
}

export interface OpcoesMultipart {
  /** Campos de texto exigidos; ausente/vazio vira 422 com o nome do campo. */
  obrigatorios?: string[];
  /** MIME aceitos para os arquivos, ex.: ["application/pdf", "image/png"]. */
  tipos?: string[];
  /** Tamanho máximo por arquivo; 0 desliga a checagem. */
  tamanhoMaximo?: number;
}

/**
 * Lê `multipart/form-data` validando tamanho, MIME e campos obrigatórios.
 *
 * Arquivo grande demais responde 413 (não 422): o corpo é válido, o problema
 * é o tamanho. MIME fora da lista e campo ausente respondem 422.
 */
export async function parseMultipart(
  req: Request,
  opcoes: OpcoesMultipart = {},
): Promise<Resultado<FormularioValidado>> {
  const tipo = req.headers.get("content-type") ?? "";
  if (!tipo.includes("multipart/form-data")) {
    return {
      ok: false,
      resposta: erro(
        req,
        400,
        CODIGOS.INVALID_JSON,
        "Content-Type deve ser multipart/form-data",
      ),
    };
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return {
      ok: false,
      resposta: erro(req, 400, CODIGOS.INVALID_JSON, "Corpo multipart ilegível"),
    };
  }

  const campos: Record<string, string> = {};
  const arquivos = new Map<string, File>();
  const falhas: ValidationDetails = {};
  const limite = opcoes.tamanhoMaximo ?? TAMANHO_MAXIMO_UPLOAD;

  for (const [chave, valor] of form.entries()) {
    if (typeof valor === "string") {
      campos[chave] = valor;
      continue;
    }
    arquivos.set(chave, valor);
    if (limite > 0 && valor.size > limite) {
      return {
        ok: false,
        resposta: erro(
          req,
          413,
          CODIGOS.VALIDATION_ERROR,
          `Arquivo acima de ${Math.round(limite / 1024 / 1024)} MB`,
          { [chave]: [`tamanho máximo ${limite} bytes`] },
        ),
      };
    }
    if (opcoes.tipos?.length && valor.type && !opcoes.tipos.includes(valor.type)) {
      falhas[chave] = [`tipo ${valor.type} não aceito; use ${opcoes.tipos.join(", ")}`];
    }
  }

  for (const chave of opcoes.obrigatorios ?? []) {
    const presente = campos[chave]?.trim() || arquivos.has(chave);
    if (!presente) falhas[chave] = ["campo obrigatório"];
  }

  if (Object.keys(falhas).length) {
    return { ok: false, resposta: semValidacao(req, falhas, "Formulário inválido") };
  }

  return { ok: true, data: { campos, arquivos } };
}
