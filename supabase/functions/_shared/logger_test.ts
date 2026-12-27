// F339: excecao nao tratada num handler envolto por withLogging deve sair como
// 500 com CORS e JSON — antes ela escapava do Deno.serve.
import { assertEquals, assertNotEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { semSessao } from "./envelope.ts";
import { redact, withLogging } from "./logger.ts";

// F695: `redact` so olhava o primeiro nivel, entao PII aninhada (cpf/cnpj de
// dentro de `user`, de item de array, de objeto dentro de array) ia inteira
// para o log. Estes testes falham na versao shallow.
Deno.test("redact: campo sensivel no primeiro nivel continua redigido", () => {
  const out = redact({ password: "segredo", nome: "Ana" });
  assertEquals(out.password, "[REDACTED]");
  assertEquals(out.nome, "Ana");
});

Deno.test("redact: PII dentro de objeto aninhado (F695)", () => {
  const out = redact({ user: { cpf: "12345678900", nome: "Ana" } }) as {
    user: Record<string, unknown>;
  };
  assertEquals(out.user.cpf, "[REDACTED]");
  assertEquals(out.user.nome, "Ana");
});

Deno.test("redact: PII dentro de objeto de array (F695)", () => {
  const out = redact({ clientes: [{ cnpj: "11222333000144" }, { cnpj: "55666777000188" }] }) as {
    clientes: Record<string, unknown>[];
  };
  assertEquals(out.clientes[0].cnpj, "[REDACTED]");
  assertEquals(out.clientes[1].cnpj, "[REDACTED]");
});

Deno.test("redact: PII dentro de array aninhado em objeto (F695)", () => {
  const out = redact({ resposta: { itens: [{ authorization: "Bearer x" }] } }) as {
    resposta: { itens: Record<string, unknown>[] };
  };
  assertEquals(out.resposta.itens[0].authorization, "[REDACTED]");
});

Deno.test("redact: primitivos, null e array de primitivos preservados", () => {
  const out = redact({ a: 1, b: null, c: ["x", "y"], d: true, e: undefined });
  assertEquals(out.a, 1);
  assertEquals(out.b, null);
  assertEquals(out.c, ["x", "y"]);
  assertEquals(out.d, true);
  assertEquals("e" in out, true);
});

Deno.test("redact: estrutura profunda para de descer e nao vaza (F695)", () => {
  let fundo: Record<string, unknown> = { cpf: "12345678900" };
  for (let i = 0; i < 12; i++) fundo = { nivel: fundo };
  const out = JSON.stringify(redact({ raiz: fundo }));
  assertEquals(out.includes("12345678900"), false);
});

Deno.test("redact: estrutura ciclica nao estoura (F695)", () => {
  const a: Record<string, unknown> = { nome: "a" };
  a.self = a;
  const out = redact({ raiz: a });
  assertEquals(typeof out, "object");
});

Deno.test("withLogging: excecao vira 500 com CORS e JSON (F339)", async () => {
  const handler = withLogging("teste", () => {
    throw new Error("boom interno");
  });
  const res = await handler(
    new Request("https://exemplo.test/fn", { headers: { Origin: "https://app.exemplo.test" } }),
  );
  assertEquals(res.status, 500);
  assertNotEquals(res.headers.get("access-control-allow-origin"), null);
  assertEquals(res.headers.get("content-type")?.includes("application/json"), true);
  const corpo = await res.json();
  assertEquals(typeof corpo, "object");
  assertNotEquals(corpo, null);
});

Deno.test("withLogging: resposta normal continua passando", async () => {
  const handler = withLogging("teste", () => Promise.resolve(new Response("ok", { status: 200 })));
  const res = await handler(new Request("https://exemplo.test/fn"));
  assertEquals(res.status, 200);
  assertEquals(await res.text(), "ok");
  assertNotEquals(res.headers.get("x-request-id"), null);
});

// Sem header de entrada o id é sorteado: log, header e corpo do erro têm de receber o mesmo.
Deno.test("withLogging: request_id do corpo do erro é o mesmo do log e do header", async () => {
  const linhas: string[] = [];
  const original = console.log;
  console.log = (linha: string) => void linhas.push(linha);
  try {
    const handler = withLogging("teste", (r) => Promise.resolve(semSessao(r)));
    const res = await handler(new Request("https://exemplo.test/fn"));
    const corpo = await res.json();
    assertEquals(corpo.request_id, res.headers.get("x-request-id"));
    assertEquals(corpo.request_id, JSON.parse(linhas[0]).requestId);
  } finally {
    console.log = original;
  }
});
