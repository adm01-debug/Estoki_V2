import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { lerCarrier, nomeSegredoCarrier } from "./resolver-carrier.ts";

Deno.test("lerCarrier: le o campo carrier do corpo valido", () => {
  assertEquals(lerCarrier(JSON.stringify({ carrier: "correios", event: "entregue" })), "correios");
});

Deno.test("lerCarrier: tira espaco nas bordas", () => {
  assertEquals(lerCarrier(JSON.stringify({ carrier: "  jadlog  " })), "jadlog");
});

Deno.test("lerCarrier: corpo que nao e JSON devolve vazio", () => {
  assertEquals(lerCarrier("isto nao e json"), "");
});

Deno.test("lerCarrier: JSON valido mas sem campo carrier devolve vazio", () => {
  assertEquals(lerCarrier(JSON.stringify({ event: "entregue" })), "");
});

Deno.test("lerCarrier: carrier que nao e string devolve vazio", () => {
  assertEquals(lerCarrier(JSON.stringify({ carrier: 123 })), "");
});

Deno.test("lerCarrier: JSON que nao e objeto (array, numero) devolve vazio", () => {
  assertEquals(lerCarrier(JSON.stringify([1, 2, 3])), "");
  assertEquals(lerCarrier("42"), "");
});

Deno.test("nomeSegredoCarrier: normaliza para MAIUSCULO com underscore", () => {
  assertEquals(nomeSegredoCarrier("correios"), "CARRIER_WEBHOOK_SECRET_CORREIOS");
  assertEquals(nomeSegredoCarrier("Jadlog"), "CARRIER_WEBHOOK_SECRET_JADLOG");
});

Deno.test("nomeSegredoCarrier: caracteres fora de A-Z0-9 viram underscore (nao sonda env var arbitraria)", () => {
  assertEquals(nomeSegredoCarrier("meli-br"), "CARRIER_WEBHOOK_SECRET_MELI_BR");
  assertEquals(nomeSegredoCarrier("a/../../b"), "CARRIER_WEBHOOK_SECRET_A_______B");
});
