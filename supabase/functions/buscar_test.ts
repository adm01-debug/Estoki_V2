import { assertEquals } from "https://deno.land/std@0.208.0/assert/mod.ts";
import { filtroOr, limitar, sanitizarTermo, TERMO_MAX } from "./_shared/busca.ts";

Deno.test("busca: termo curto ou vazio e recusado", () => {
  for (const bad of [undefined, null, 42, {}, [], "", "a", " a ", "  "]) {
    assertEquals(sanitizarTermo(bad), null, `aceitou ${JSON.stringify(bad)}`);
  }
});

Deno.test("busca: metacaractere do PostgREST nao passa para o filtro or", () => {
  // `,` e `(` quebrariam o or= ; `%` e `_` sao curinga do ILIKE.
  const r = sanitizarTermo("a,b(c)%d_e\\f")!;
  assertEquals(/[,()%_\\]/.test(r), false);
  assertEquals(r, "a b c d e f");
});

Deno.test("busca: termo e truncado no maximo", () => {
  const r = sanitizarTermo("x".repeat(500))!;
  assertEquals(r.length, TERMO_MAX);
});

Deno.test("busca: filtro or cobre exatamente as colunas pedidas", () => {
  assertEquals(filtroOr(["sku", "nome"], "pilha"), "sku.ilike.%pilha%,nome.ilike.%pilha%");
});

Deno.test("busca: limite sempre entre 1 e 100, com padrao fora da faixa", () => {
  assertEquals(limitar(undefined), 20);
  assertEquals(limitar(0), 20);
  assertEquals(limitar(-5), 20);
  assertEquals(limitar("abc"), 20);
  assertEquals(limitar(NaN), 20);
  assertEquals(limitar(5), 5);
  assertEquals(limitar(7.9), 7);
  assertEquals(limitar(1000), 100);
  assertEquals(limitar("30"), 30);
});

Deno.test("busca: fuzz de 300 termos nunca devolve filtro injetavel", () => {
  const sujeira = [",", "(", ")", "%", "_", "\\", "or", "and", "eq.", "~", "*", "'", "\"", ";", "--"];
  for (let i = 0; i < 300; i++) {
    const termo = "ab" + sujeira[i % sujeira.length].repeat(1 + (i % 3)) + (i % 2 ? "pilha" : "");
    const r = sanitizarTermo(termo);
    if (r === null) continue;
    assertEquals(/[,()%_\\]/.test(r), false, `cenario ${i}: ${JSON.stringify(r)}`);
  }
});
