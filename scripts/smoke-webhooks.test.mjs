/**
 * Teste unitario do smoke (E-046): o script sobe um `fetch` falso e prova que ele acusa falha
 * quando a resposta sai do esperado — um smoke que passa em tudo nao serve para nada.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { CASOS, executarSmoke, verificarCaso } from "./smoke-webhooks.mjs";

const caso = CASOS[1];

function fetchRespondendo(status, corpo = "") {
  return async () => new Response(corpo, { status });
}

test("passa quando o status esta na lista esperada", async () => {
  const r = await verificarCaso(caso, "http://x", "k", fetchRespondendo(400, "{}"));
  assert.equal(r.ok, true);
  assert.equal(r.status, 400);
});

test("falha quando o status nao esta na lista esperada", async () => {
  const r = await verificarCaso(caso, "http://x", "k", fetchRespondendo(500, "boom"));
  assert.equal(r.ok, false);
  assert.match(r.motivo, /esperado/);
});

test("falha quando o corpo nao traz o codigo esperado", async () => {
  const comCodigo = CASOS.find((c) => c.esperaCorpo);
  const r = await verificarCaso(comCodigo, "http://x", "k", fetchRespondendo(400, '{"error":"x"}'));
  assert.equal(r.ok, false);
  assert.match(r.motivo, /UNSUPPORTED_VERSION/);
});

test("falha quando nao ha resposta (funcao fora do ar)", async () => {
  const r = await verificarCaso(caso, "http://x", "k", async () => {
    throw new Error("ECONNREFUSED");
  });
  assert.equal(r.ok, false);
  assert.match(r.motivo, /sem resposta/);
});

test("envia a chave publica nos headers", async () => {
  let recebidos = {};
  await verificarCaso(caso, "http://x", "abc", async (_url, init) => {
    recebidos = init.headers;
    return new Response("", { status: 400 });
  });
  assert.equal(recebidos.apikey, "abc");
  assert.equal(recebidos.Authorization, "Bearer abc");
});

test("executa todos os casos configurados", async () => {
  const resultados = await executarSmoke({
    base: "http://x",
    chave: "k",
    fetchImpl: async (url) => {
      const esperado = url.endsWith("stripe-webhook") ? '{"code":"UNSUPPORTED_VERSION"}' : "{}";
      return new Response(esperado, { status: 400 });
    },
  });
  assert.equal(resultados.length, CASOS.length);
  assert.equal(
    resultados.every((r) => r.ok),
    true
  );
});

test("404 da plataforma vira mensagem de funcao nao publicada", async () => {
  const r = await verificarCaso(caso, "http://x", "k", fetchRespondendo(404, "{}"));
  assert.equal(r.ok, false);
  assert.match(r.motivo, /nao publicada/);
});
