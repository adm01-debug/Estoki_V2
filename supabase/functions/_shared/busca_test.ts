import { assertEquals } from "jsr:@std/assert@1";
import { filtroOr, limitar, sanitizarTermo } from "./busca.ts";

Deno.test("termo curto e recusado", () => {
  assertEquals(sanitizarTermo("a"), null);
  assertEquals(sanitizarTermo("ab"), "ab");
});

Deno.test("termo nao string e recusado", () => {
  assertEquals(sanitizarTermo(undefined), null);
  assertEquals(sanitizarTermo(42), null);
});

Deno.test("curingas e operadores do filtro sao removidos", () => {
  // `,` e `()` quebrariam o `or` do PostgREST; `%` viraria curinga.
  const t = sanitizarTermo("camisa, (azul) %100_gr");
  assertEquals(t?.includes(","), false);
  assertEquals(t?.includes("("), false);
  assertEquals(t?.includes("%"), false);
  assertEquals(t?.includes("_"), false);
  assertEquals(t, "camisa azul 100 gr");
});

Deno.test("termo e truncado no limite maximo", () => {
  const t = sanitizarTermo("x".repeat(500));
  assertEquals(t?.length, 120);
});

Deno.test("limitar aplica padrao, maximo e rejeita invalidos", () => {
  assertEquals(limitar(undefined), 20);
  assertEquals(limitar(0), 20);
  assertEquals(limitar("abc"), 20);
  assertEquals(limitar(500), 100);
  assertEquals(limitar(7.9), 7);
});

Deno.test("filtroOr restringe as colunas informadas", () => {
  assertEquals(filtroOr(["sku", "nome"], "abc"), "sku.ilike.%abc%,nome.ilike.%abc%");
});
