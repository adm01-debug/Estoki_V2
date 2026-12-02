// Testes de readUpstream: falha de terceiro nao pode virar sucesso.
// Executa via `deno test supabase/functions/_shared/upstream_test.ts`.

import { assertEquals, assertRejects } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { readUpstream, UpstreamError } from "./upstream.ts";

Deno.test("readUpstream: 200 devolve o JSON", async () => {
  const resp = new Response(JSON.stringify({ ItemCode: "SKU-1" }), { status: 200 });
  const body = await readUpstream(resp, "get_item") as { ItemCode: string };
  assertEquals(body.ItemCode, "SKU-1");
});

Deno.test("readUpstream: 200 com corpo vazio devolve null", async () => {
  const body = await readUpstream(new Response(null, { status: 204 }), "confirm_order");
  assertEquals(body, null);
});

Deno.test("readUpstream: 401 lanca UpstreamError com status e corpo", async () => {
  const resp = new Response("token invalido", { status: 401 });
  const err = await assertRejects(
    () => readUpstream(resp, "get_items"),
    UpstreamError,
  );
  assertEquals(err.status, 401);
  assertEquals(err.body, "token invalido");
  assertEquals(err.etapa, "get_items");
});

Deno.test("readUpstream: 500 trunca o corpo em 500 chars", async () => {
  const resp = new Response("x".repeat(2000), { status: 500 });
  const err = await assertRejects(() => readUpstream(resp, "create_order"), UpstreamError);
  assertEquals(err.status, 500);
  assertEquals(err.body.length, 500);
});
