// Testes de resumir(): o log de integracao nao pode carregar PII do consumidor final.
// Executa via `deno test supabase/functions/_shared/integration-log_test.ts`.

import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { resumir } from "./integration-log.ts";

Deno.test("resumir: pedido iFood nao vaza nome, telefone nem endereco", () => {
  const pedido = {
    id: "ifood-123",
    orders: [
      {
        order_id: "ped-1",
        customer: { name: "Maria Silva", phone: "+5511999990000", document: "12345678900" },
        deliveryAddress: { street: "Rua das Flores", number: "10", complement: "ap 42" },
        items: [{ name: "Pizza", quantity: 1 }],
      },
    ],
  };

  const resumo = resumir(pedido);
  const serializado = JSON.stringify(resumo);

  for (const proibido of ["Maria", "999990000", "Rua das Flores", "12345678900", "ap 42"]) {
    assert(!serializado.includes(proibido), `resumo vazou ${proibido}`);
  }
  assertEquals(resumo.ok, true);
  assertEquals(resumo.item_count, 1);
  assertEquals(resumo.external_ids, ["ifood-123", "ped-1"]);
});

Deno.test("resumir: array conta itens e colhe ids", () => {
  const resumo = resumir([{ ItemCode: "SKU-1" }, { ItemCode: "SKU-2" }]);
  assertEquals(resumo.item_count, 2);
  assertEquals(resumo.external_ids, ["SKU-1", "SKU-2"]);
});

Deno.test("resumir: corpo com error marca ok=false", () => {
  const resumo = resumir({ error: "unauthorized" });
  assertEquals(resumo.ok, false);
  assertEquals(resumo.item_count, null);
});
