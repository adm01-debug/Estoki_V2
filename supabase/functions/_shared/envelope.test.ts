// E-013 — contrato do envelope de erro das edge functions.
import { assert, assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  ErroPublico,
  metodoNaoPermitido,
  montarErro,
  semValidacao,
} from "./envelope.ts";

const req = (body?: string) =>
  new Request("http://localhost/fn", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });

const corpo = async (r: Response) => await r.json();

Deno.test("montarErro devolve success:false, codigo e sem details vazio", () => {
  assertEquals(montarErro(CODIGOS.INTERNAL_ERROR, "x"), {
    success: false,
    error: "x",
    code: "INTERNAL_ERROR",
  });
  assertEquals(montarErro(CODIGOS.VALIDATION_ERROR, "y", {}).details, undefined);
});

Deno.test("semValidacao responde 422 com details por campo", async () => {
  const r = semValidacao(req("{}"), { email: ["Invalid email"] });
  assertEquals(r.status, 422);
  const b = await corpo(r);
  assertEquals(b.success, false);
  assertEquals(b.code, "VALIDATION_ERROR");
  assertEquals(b.details.email, ["Invalid email"]);
});

Deno.test("erro interno é 500, nunca 400, e não vaza a mensagem", async () => {
  const r = erroInterno(req("{}"), new Error("relation produtos does not exist"), "x");
  assertEquals(r.status, 500);
  const b = await corpo(r);
  assertEquals(b.code, "INTERNAL_ERROR");
  assert(!String(b.error).includes("produtos"), "nome de tabela vazou para o cliente");
});

Deno.test("ErroPublico mantém status e mensagem", async () => {
  const r = erroInterno(
    req("{}"),
    new ErroPublico("Produto não encontrado", 404, "NOT_FOUND"),
    "x",
  );
  assertEquals(r.status, 404);
  assertEquals((await corpo(r)).error, "Produto não encontrado");
});

Deno.test("metodoNaoPermitido responde 405 com header Allow", () => {
  const r = metodoNaoPermitido(req("{}"), ["POST"]);
  assertEquals(r.status, 405);
  assertEquals(r.headers.get("Allow"), "POST");
});

Deno.test("corpoValidado: JSON inválido é 422 INVALID_JSON", async () => {
  const schema = z.object({ a: z.string() });
  const out = await corpoValidado(req("{ nao e json"), schema);
  assert(out.ok === false);
  assertEquals(out.resposta.status, 422);
  assertEquals((await corpo(out.resposta)).code, "INVALID_JSON");
});

Deno.test("corpoValidado: campo ausente é 422 com o campo em details", async () => {
  const schema = z.object({ a: z.string().min(1) });
  const out = await corpoValidado(req("{}"), schema);
  assert(out.ok === false);
  const b = await corpo(out.resposta);
  assertEquals(out.resposta.status, 422);
  assert(Array.isArray(b.details.a) && b.details.a.length > 0);
});

Deno.test("corpoValidado: body válido devolve o dado tipado", async () => {
  const schema = z.object({ a: z.string(), n: z.number().default(3) });
  const out = await corpoValidado(req(JSON.stringify({ a: "ok" })), schema);
  assert(out.ok === true);
  assertEquals(out.data, { a: "ok", n: 3 });
});

Deno.test("erro() carrega CORS na resposta", () => {
  const r = erro(req("{}"), 400, CODIGOS.VALIDATION_ERROR, "y");
  assert(r.headers.get("Access-Control-Allow-Origin"));
  assertEquals(r.headers.get("Content-Type"), "application/json");
});

Deno.test("erro() devolve x-request-id para correlacionar com o log", () => {
  const r = erro(req("{}"), 400, CODIGOS.VALIDATION_ERROR, "y");
  assert(r.headers.get("x-request-id"));
});

Deno.test("erro() reaproveita o x-request-id que veio do cliente", () => {
  const inbound = new Request("http://localhost/f", {
    method: "POST",
    headers: { "x-request-id": "abc-123" },
  });
  const r = erro(inbound, 400, CODIGOS.VALIDATION_ERROR, "y");
  assertEquals(r.headers.get("x-request-id"), "abc-123");
});

// O front lê `request_id` do corpo (src/lib/edge/invoke.ts): o header não serve, porque o CORS
// não o expõe ao navegador.
Deno.test("erro() devolve request_id no corpo, igual ao header", async () => {
  const r = erro(req("{}"), 403, CODIGOS.FORBIDDEN, "y");
  const b = await corpo(r);
  assert(b.request_id);
  assertEquals(b.request_id, r.headers.get("x-request-id"));
});
