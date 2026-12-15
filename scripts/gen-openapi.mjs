#!/usr/bin/env node
/**
 * E-022 do PLANO_190: o contrato documentado precisa refletir o envelope real.
 *
 * O openapi.json (350 KB, editado a mao) declarava 200/400/401/429 e um
 * schema Error = { error, code?, details? } que nao bate com nenhuma
 * funcao. O openapi.json gerado por uma versao anterior deste script tambem
 * mentia: dizia `{ error: { code, message }, fields[], request_id }`, que nao
 * existe em lugar nenhum.
 *
 * A verdade esta em `_shared/envelope.ts`: `ErroEnvelope` e
 * `{ success: false, error: string, code: CodigosErro, details?: Record<string, string[]> }`,
 * onde `CodigosErro` sao as chaves de `CODIGOS`. Este gerador le a edge e
 * escreve o schema a partir dela:
 *  - components.schemas.Error e o ErroEnvelope real (454 respostas apontam para ele)
 *  - components.schemas.ValidationError e o mesmo envelope com `code` fixo e `details` obrigatorio
 *  - components.responses.ValidationError
 *  - garante 422 em todo path cujo metodo declare requestBody
 *  - `--check` tambem reprova drift: codigo novo em `CODIGOS` sem entrar no enum
 *  - e idempotente: rodar duas vezes nao muda o arquivo
 *
 * Uso:
 *   node scripts/gen-openapi.mjs            (simula e mostra o que muda)
 *   node scripts/gen-openapi.mjs --apply    (grava)
 *   node scripts/gen-openapi.mjs --check    (falha se estiver desatualizado)
 */
import { readFileSync, writeFileSync } from "node:fs";

const ARQ = "src/contracts/openapi.json";
const METODOS = ["get", "post", "put", "patch", "delete", "head", "options"];

const ENVELOPE = "supabase/functions/_shared/envelope.ts";

/**
 * Le as chaves de `CODIGOS` direto da edge. Sem essa leitura, o enum do contrato
 * vira uma copia que envelhece calada: a edge ganha um codigo novo e o cliente
 * que valida contra o openapi recusa a resposta legitima.
 */
export function codigosDoEnvelope(fonte = readFileSync(ENVELOPE, "utf8")) {
  const bloco = fonte.match(/export const CODIGOS = \{([\s\S]*?)\} as const;/);
  if (!bloco) throw new Error(`nao achei CODIGOS em ${ENVELOPE}`);
  const codigos = [...bloco[1].matchAll(/^ {2}([A-Z][A-Z0-9_]*):/gm)].map((m) => m[1]);
  if (codigos.length === 0) throw new Error(`CODIGOS sem chave em ${ENVELOPE}`);
  return codigos;
}

function erroEnvelope(codigos) {
  return {
    type: "object",
    required: ["success", "error", "code"],
    additionalProperties: false,
    description: "Envelope de erro real das Edge Functions (_shared/envelope.ts)",
    properties: {
      success: { type: "boolean", enum: [false] },
      error: {
        type: "string",
        description: "Mensagem legivel; nunca carrega nome de tabela nem causa interna",
      },
      code: {
        type: "string",
        enum: codigos,
        description:
          "Codigo estavel do envelope. INTERNAL_ERROR e DEPENDENCY_ERROR sao falha do servidor; os demais o front consegue tratar",
      },
      details: {
        type: "object",
        description: "Campo -> mensagens; so aparece em VALIDATION_ERROR",
        additionalProperties: { type: "array", items: { type: "string" } },
      },
    },
  };
}

function validationError(codigos) {
  const base = erroEnvelope(codigos);
  return {
    ...base,
    required: ["success", "error", "code", "details"],
    properties: {
      ...base.properties,
      code: { type: "string", enum: ["VALIDATION_ERROR"] },
      details: {
        type: "object",
        description: "Campo que falhou -> mensagens do zod",
        additionalProperties: { type: "array", items: { type: "string" } },
      },
    },
  };
}

const RESP_422 = {
  description:
    "JSON valido que viola o schema (envelope de validacao: success=false, code=VALIDATION_ERROR)",
  content: {
    "application/json": { schema: { $ref: "#/components/schemas/ValidationError" } },
  },
};

function metodos(objeto) {
  return METODOS.filter((m) => objeto[m] && typeof objeto[m] === "object");
}

export function gerar(doc, codigos = codigosDoEnvelope()) {
  const componentes = (doc.components ??= {});
  componentes.schemas ??= {};
  componentes.responses ??= {};

  let mudancas = 0;
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  // `fields` e `request_id` nunca existiram no envelope; `FieldError` sai com eles.
  if (componentes.schemas.FieldError !== undefined) {
    delete componentes.schemas.FieldError;
    mudancas += 1;
  }
  if (!igual(componentes.schemas.Error, erroEnvelope(codigos))) {
    componentes.schemas.Error = erroEnvelope(codigos);
    mudancas += 1;
  }
  if (!igual(componentes.schemas.ValidationError, validationError(codigos))) {
    componentes.schemas.ValidationError = validationError(codigos);
    mudancas += 1;
  }
  if (!igual(componentes.responses.ValidationError, RESP_422)) {
    componentes.responses.ValidationError = RESP_422;
    mudancas += 1;
  }

  let comBody = 0;
  let adicionados = 0;
  for (const [caminho, item] of Object.entries(doc.paths ?? {})) {
    if (!item || typeof item !== "object") continue;
    for (const metodo of metodos(item)) {
      const op = item[metodo];
      if (!op.requestBody) continue;
      comBody += 1;
      if (op.responses?.["422"]) continue;
      op.responses ??= {};
      op.responses["422"] = { $ref: "#/components/responses/ValidationError" };
      adicionados += 1;
    }
  }
  return { mudancas, comBody, adicionados };
}

/**
 * `JSON.stringify(doc, null, 2)` expande todo array em uma linha por item. O openapi.json
 * foi escrito a mao com arrays curtos na mesma linha (`"tags": ["Estoque"]`, `"enum": [...]`)
 * e reformatar tudo gerava 212 linhas de churn de puro espaco a cada `--apply`. Serializa
 * mantendo array de primitivo curto em linha unica; o diff fica so no que mudou de verdade.
 */
export function serializar(valor, nivel = 0) {
  const pad = "  ".repeat(nivel);
  const filhoPad = "  ".repeat(nivel + 1);
  const primitivo = (v) => v === null || ["string", "number", "boolean"].includes(typeof v);

  if (primitivo(valor)) return JSON.stringify(valor);

  if (Array.isArray(valor)) {
    if (valor.length === 0) return "[]";
    if (valor.every(primitivo)) {
      const linha = `[${valor.map((v) => JSON.stringify(v)).join(", ")}]`;
      if (linha.length + pad.length <= 100) return linha;
    }
    const itens = valor.map((v) => `${filhoPad}${serializar(v, nivel + 1)}`);
    return `[\n${itens.join(",\n")}\n${pad}]`;
  }

  const chaves = Object.keys(valor);
  if (chaves.length === 0) return "{}";
  const itens = chaves.map(
    (k) => `${filhoPad}${JSON.stringify(k)}: ${serializar(valor[k], nivel + 1)}`
  );
  return `{\n${itens.join(",\n")}\n${pad}}`;
}

function principal() {
  const args = process.argv.slice(2);
  const aplicar = args.includes("--apply");
  const checar = args.includes("--check");
  const doc = JSON.parse(readFileSync(ARQ, "utf8"));
  const { mudancas, comBody, adicionados } = gerar(doc);

  if (checar) {
    const total = mudancas + adicionados;
    if (total > 0) {
      console.error(`DESATUALIZADO: ${adicionados} respostas 422 e ${mudancas} schemas para gerar`);
      process.exit(1);
    }
    console.log("openapi.json em dia");
    return;
  }

  console.log(
    `${aplicar ? "APLICADO" : "SIMULACAO"} — ${adicionados} respostas 422 em ${comBody} operacoes com body; ${mudancas} schemas`
  );
  if (aplicar && mudancas + adicionados > 0) {
    writeFileSync(ARQ, `${serializar(doc)}\n`);
    console.log(`gravado ${ARQ}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) principal();
