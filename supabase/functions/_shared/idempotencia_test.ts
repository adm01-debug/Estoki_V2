import { assertEquals, assert, assertThrows } from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  chaveIdempotencia,
  ehViolacaoDeUnicidade,
  numeroIdempotente,
} from "./idempotencia.ts";

Deno.test("sem header: devolve null e o chamador cai no numero legado", () => {
  const req = new Request("http://x", { method: "POST" });
  assertEquals(chaveIdempotencia(req), null);
  assertEquals(numeroIdempotente("PO", null), null);
});

Deno.test("com header: a chave vira o numero do documento", () => {
  const req = new Request("http://x", { headers: { "Idempotency-Key": "abc-123" } });
  assertEquals(chaveIdempotencia(req), "abc-123");
  assertEquals(numeroIdempotente("PO", "abc-123"), "PO-IDEM-abc-123");
});

Deno.test("chave com espacos em volta e aparada antes de ir para o indice", () => {
  const req = new Request("http://x", { headers: { "Idempotency-Key": "  abc  " } });
  assertEquals(chaveIdempotencia(req), "abc");
});

Deno.test("chave vazia e recusada em vez de fingir idempotencia", () => {
  const req = new Request("http://x", { headers: { "Idempotency-Key": "   " } });
  assertThrows(() => chaveIdempotencia(req), Error, "veio vazio");
});

Deno.test("chave acima de 128 caracteres e recusada", () => {
  const req = new Request("http://x", { headers: { "Idempotency-Key": "a".repeat(129) } });
  assertThrows(() => chaveIdempotencia(req), Error, "limite e 128");
});

Deno.test("unicidade: reconhece pelo codigo 23505 e pelo texto do Postgres", () => {
  assert(ehViolacaoDeUnicidade({ code: "23505", message: "duplicate key" }));
  assert(ehViolacaoDeUnicidade({ message: "duplicate key value violates unique constraint" }));
  assert(ehViolacaoDeUnicidade({ details: "Key (order_number)=(PO-IDEM-x) already exists." }));
  assert(!ehViolacaoDeUnicidade({ code: "42501", message: "permission denied" }));
  assert(!ehViolacaoDeUnicidade(null));
  assert(!ehViolacaoDeUnicidade("erro de string"));
});

Deno.test("duas chaves diferentes nunca colidem no numero", () => {
  assert(numeroIdempotente("PO", "a") !== numeroIdempotente("PO", "b"));
});