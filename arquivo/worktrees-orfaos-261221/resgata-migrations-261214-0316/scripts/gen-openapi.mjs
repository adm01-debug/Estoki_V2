#!/usr/bin/env node
/**
 * E-022 do PLANO_190: o contrato documentado precisa refletir o envelope real.
 *
 * O openapi.json (350 KB, editado a mao) declarava 200/400/401/429 e um
 * schema Error = { error, code?, details? } que nao bate com nenhuma
 * funcao. Depois do E-013/E-019 toda funcao responde 422 com
 * { error: { code, message }, fields[], request_id }.
 *
 * Este gerador:
 *  - cria components.schemas.ValidationError e FieldError
 *  - cria components.responses.ValidationError
 *  - garante 422 em todo path cujo metodo declare requestBody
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

const FIELD_ERROR = {
  type: "object",
  required: ["path"],
  properties: {
    path: { type: "string", description: "Campo que falhou na validacao" },
    code: { type: "string", description: "Codigo do zod, ex.: too_small" },
    message: { type: "string" },
  },
};

const VALIDATION_ERROR = {
  type: "object",
  required: ["error"],
  properties: {
    error: {
      type: "object",
      required: ["code", "message"],
      properties: {
        code: { type: "string", example: "validation_error" },
        message: { type: "string", example: "Payload invalido" },
      },
    },
    fields: { type: "array", items: { $ref: "#/components/schemas/FieldError" } },
    details: {
      type: "object",
      description: "Mapa campo -> mensagens (compatibilidade com validateInput)",
      additionalProperties: { type: "array", items: { type: "string" } },
    },
    request_id: { type: "string", description: "Correlaciona com o log da funcao" },
  },
};

const RESP_422 = {
  description: "JSON valido que viola o schema (envelope de validacao)",
  content: {
    "application/json": { schema: { $ref: "#/components/schemas/ValidationError" } },
  },
};

function metodos(objeto) {
  return METODOS.filter((m) => objeto[m] && typeof objeto[m] === "object");
}

export function gerar(doc) {
  const componentes = (doc.components ??= {});
  componentes.schemas ??= {};
  componentes.responses ??= {};

  let mudancas = 0;
  const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  if (!igual(componentes.schemas.FieldError, FIELD_ERROR)) {
    componentes.schemas.FieldError = FIELD_ERROR;
    mudancas += 1;
  }
  if (!igual(componentes.schemas.ValidationError, VALIDATION_ERROR)) {
    componentes.schemas.ValidationError = VALIDATION_ERROR;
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
    writeFileSync(ARQ, `${JSON.stringify(doc, null, 2)}\n`);
    console.log(`gravado ${ARQ}`);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) principal();
