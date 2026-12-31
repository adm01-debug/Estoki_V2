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

Deno.test("entregaCompleta: compra feita na tela traz só o código do produto", () => {
  const daTela = [{ sku: "CAN-1", quantity: 10, unitPrice: 2 }];
  const linha = (q: number) => [
    { product_id: "a", received_quantity: q, produtos: { sku: "CAN-1" } },
  ];
  assertEquals(entregaCompleta(daTela, linha(10)), true);
  assertEquals(entregaCompleta(daTela, linha(9)), false);
  assertEquals(
    entregaCompleta([{ product_id: "a", quantity: 6 }, { sku: "CAN-1", quantity: 5 }], linha(10)),
    false,
  );
});
