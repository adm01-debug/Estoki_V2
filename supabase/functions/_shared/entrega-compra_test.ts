import { assertEquals } from "std/assert";

import { entregaCompleta } from "./entrega-compra.ts";

const compra = [
  { product_id: "a", quantity: 10 },
  { produto_id: "b", quantidade: 5 },
];

Deno.test("entregaCompleta: soma as entregas da mesma compra", () => {
  assertEquals(
    entregaCompleta(compra, [
      { product_id: "a", received_quantity: 6 },
      { product_id: "a", received_quantity: 4 },
      { product_id: "b", received_quantity: 5 },
    ]),
    true,
  );
});

Deno.test("entregaCompleta: faltou peça, a compra continua aberta", () => {
  assertEquals(
    entregaCompleta(compra, [
      { product_id: "a", received_quantity: 10 },
      { product_id: "b", received_quantity: 4 },
    ]),
    false,
  );
});

Deno.test("entregaCompleta: compra sem itens ou sem produto identificado não fecha sozinha", () => {
  assertEquals(entregaCompleta([], []), false);
  assertEquals(entregaCompleta(null, []), false);
  assertEquals(entregaCompleta([{ nome: "Caneca", quantity: 1 }], []), false);
});
