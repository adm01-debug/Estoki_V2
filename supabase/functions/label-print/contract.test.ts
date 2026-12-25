// F689 — label-print e shipping-label validavam com GenericPayloadSchema ("e um objeto") e depois
<<<<<<< HEAD

// liam campos especificos do corpo. Aqui ficam os casos que antes passavam pela validacao e

// estouravam 500 no meio da function.

import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import {

  LabelPrintSchema,

  validateInput,

} from "../_shared/schemas.ts";

// `LabelPrintSchema` e uma uniao discriminada por `type`: o acesso a `data.quantity` so

// compila depois do cast para o membro da uniao (o TS nao estreita pelo literal do teste).

type LabelProduct = z.infer<typeof LabelPrintSchema> & {

  type: "product_label";

  data: { product_id: string; quantity?: number; template?: string };

};

const validarLabel = (corpo: unknown) =>

  validateInput<LabelProduct>(LabelPrintSchema, corpo);

Deno.test("label-print: etiqueta de produto passa e preserva os campos", () => {

  const v = validarLabel({

    type: "product_label",

    data: { product_id: "3f2504e0-4f89-41d3-9a0c-0305e82c3301", quantity: 3, template: "default" },

  });

  if (!v.success) throw new Error("payload valido foi recusado");

  assertEquals(v.data.data.quantity, 3);

  assertEquals(v.data.type, "product_label");

});

Deno.test("label-print: tipo desconhecido e recusado com 400 em vez de 500", () => {

  assertEquals(validarLabel({ type: "nao_existe", data: {} }).success, false);

});

Deno.test("label-print: sem data nao passa (antes virava TypeError no switch)", () => {

  assertEquals(validarLabel({ type: "product_label" }).success, false);

});

=======
// liam campos especificos do corpo. Aqui ficam os casos que antes passavam pela validacao e
// estouravam 500 no meio da function.
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import {
  LabelPrintSchema,
  ShippingLabelSchema,
  validateInput,
} from "../_shared/schemas.ts";

const validarLabel = (corpo: unknown) =>
  validateInput<z.infer<typeof LabelPrintSchema>>(LabelPrintSchema, corpo);
const validarEnvio = (corpo: unknown) =>
  validateInput<z.infer<typeof ShippingLabelSchema>>(ShippingLabelSchema, corpo);

Deno.test("label-print: etiqueta de produto passa e preserva os campos", () => {
  const v = validarLabel({
    type: "product_label",
    data: { product_id: "p1", quantity: 3, template: "default" },
  });
  if (!v.success) throw new Error("payload valido foi recusado");
  assertEquals(v.data.data.quantity, 3);
  assertEquals(v.data.type, "product_label");
});

Deno.test("label-print: tipo desconhecido e recusado com 400 em vez de 500", () => {
  assertEquals(validarLabel({ type: "nao_existe", data: {} }).success, false);
});

Deno.test("label-print: sem data nao passa (antes virava TypeError no switch)", () => {
  assertEquals(validarLabel({ type: "product_label" }).success, false);
});

Deno.test("shipping-label: order_id e carrier_id obrigatorios", () => {
  assertEquals(validarEnvio({ order_id: "o1" }).success, false);
  assertEquals(validarEnvio({ order_id: "o1", carrier_id: "c1" }).success, true);
});
>>>>>>> 0d8c92cb4 (fix(etiquetas): contract proprio no lugar do GenericPayloadSchema (F689, F688))
