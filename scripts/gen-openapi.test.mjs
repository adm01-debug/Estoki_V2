/**
 * Testes do gerador E-022. Roda com `node --test scripts/gen-openapi.test.mjs`
 * (o vitest do projeto so varre src/).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { gerar } from "./gen-openapi.mjs";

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
  assert.ok(d.components.schemas.ValidationError);
  assert.ok(d.components.schemas.FieldError);
  assert.ok(d.components.responses.ValidationError);
});

test("declara request_id e fields no schema", () => {
  const d = doc();
  gerar(d);
  const props = Object.keys(d.components.schemas.ValidationError.properties);
  for (const p of ["error", "fields", "request_id"]) assert.ok(props.includes(p), p);
});

test("e idempotente: a segunda passada nao muda nada", () => {
  const d = doc();
  gerar(d);
  const r = gerar(d);
  assert.equal(r.adicionados, 0);
  assert.equal(r.mudancas, 0);
});
