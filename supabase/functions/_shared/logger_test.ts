// F339: excecao nao tratada num handler envolto por withLogging deve sair como
// 500 com CORS e JSON — antes ela escapava do Deno.serve.
import { assertEquals, assertNotEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { withLogging } from "./logger.ts";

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
