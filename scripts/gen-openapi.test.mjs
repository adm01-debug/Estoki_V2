/**
 * Testes do gerador E-022. Roda com `node --test scripts/gen-openapi.test.mjs`
 * (o vitest do projeto so varre src/).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { codigosDoEnvelope, gerar, serializar } from "./gen-openapi.mjs";

function doc() {
  return {
    components: { schemas: {} },
    paths: {
      "/com-body": { post: { requestBody: {}, responses: { 200: {} } } },
      "/sem-body": { get: { responses: { 200: {} } } },
    },
  };
}

test("adiciona 422 so onde ha requestBody", () => {
  const d = doc();
  const r = gerar(d);
  assert.equal(r.adicionados, 1);
  assert.equal(r.comBody, 1);
  assert.ok(d.paths["/com-body"].post.responses["422"]);
  assert.equal(d.paths["/sem-body"].get.responses["422"], undefined);
});

test("cria os schemas do envelope", () => {
  const d = doc();
  gerar(d);
  assert.ok(d.components.schemas.Error);
  assert.ok(d.components.schemas.ValidationError);
  assert.ok(d.components.responses.ValidationError);
});

test("Error documenta o envelope real, nao o inventado antes", () => {
  const d = doc();
  gerar(d);
  const err = d.components.schemas.Error;
  assert.deepEqual(err.required, ["success", "error", "code"]);
  assert.deepEqual(err.properties.success.enum, [false]);
  assert.equal(err.additionalProperties, false);
  // `details` e mapa campo -> lista de mensagens; nao existe `fields` nem `request_id`.
  assert.equal(err.properties.details.additionalProperties.items.type, "string");
  assert.equal(err.properties.fields, undefined);
  assert.equal(err.properties.request_id, undefined);
});

test("remove FieldError: o envelope real nao tem array de field", () => {
  const d = doc();
  d.components.schemas.FieldError = { type: "object" };
  gerar(d);
  assert.equal(d.components.schemas.FieldError, undefined);
});

test("enum de code espelha CODIGOS da edge", () => {
  const codigos = codigosDoEnvelope();
  assert.ok(codigos.length >= 10, `CODIGOS leu ${codigos.length} codigos`);
  const d = doc();
  gerar(d);
  assert.deepEqual(d.components.schemas.Error.properties.code.enum, codigos);
  assert.deepEqual(d.components.schemas.ValidationError.properties.code.enum, ["VALIDATION_ERROR"]);
  assert.deepEqual(d.components.schemas.ValidationError.required, [
    "success",
    "error",
    "code",
    "details",
  ]);
});

test("openapi.json versionado declara todos os CODIGOS da edge", () => {
  // guarda contra drift: codigo novo em envelope.ts sem entrar no contrato quebra aqui,
  // sem depender de alguem lembrar de rodar o gerador.
  const doc = JSON.parse(readFileSync("src/contracts/openapi.json", "utf8"));
  assert.deepEqual(doc.components.schemas.Error.properties.code.enum, codigosDoEnvelope());
  assert.equal(doc.components.schemas.FieldError, undefined);
});

test("codigosDoEnvelope reprova fonte sem CODIGOS em vez de devolver lista vazia", () => {
  assert.throws(() => codigosDoEnvelope("export const OUTRA = {} as const;"), /CODIGOS/);
});

test("serializar mantem array de primitivo curto em linha unica", () => {
  const texto = serializar({ tags: ["Estoque"], enum: ["a", "b"] });
  assert.match(texto, /"tags": \["Estoque"\]/);
  assert.match(texto, /"enum": \["a", "b"\]/);
});

test("serializar expande array longo em vez de estourar a linha", () => {
  const longo = Array.from({ length: 40 }, (_, i) => `valor-${i}`);
  const texto = serializar({ itens: longo });
  assert.ok(texto.split("\n").length > 40);
});

test("e idempotente: a segunda passada nao muda nada", () => {
  const d = doc();
  gerar(d);
  const r = gerar(d);
  assert.equal(r.adicionados, 0);
  assert.equal(r.mudancas, 0);
});
