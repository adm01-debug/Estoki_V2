/**
 * Contract test HTTP real do `webhook-handler` (E-039).
 *
 * Este arquivo antes era um mock: redefinia o `WebhookSchema` localmente e chamava um
 * `mockProcess` que nunca tocava a função. Passava verde com a função quebrada.
 *
 * Agora exercita o handler de verdade: quem chega sem sessão recebe 401 antes de qualquer
 * validação de corpo — a guarda não depende do payload.
 */
import { assertEquals } from "std/assert";

import { expectSemSessao, servir } from "../_shared/testing/contract.ts";

const FN = new URL("./index.ts", import.meta.url).href;

Deno.test("webhook-handler: GET sem sessão é 401", async () => {
  const fn = await servir(FN);
  try {
    await expectSemSessao(await fn.get());
  } finally {
    await fn.parar();
  }
});

Deno.test("webhook-handler: POST sem sessão é 401", async () => {
  const fn = await servir(FN);
  try {
    await expectSemSessao(await fn.post({ event: "order.created", data: { id: "ORD-1" } }));
  } finally {
    await fn.parar();
  }
});

Deno.test("webhook-handler: corpo inválido sem sessão continua 401 (guarda antes do schema)", async () => {
  const fn = await servir(FN);
  try {
    const res = await fn.post({ nada: "a ver com o contrato" });
    await expectSemSessao(res);
    assertEquals((await res.json()).success, undefined);
  } finally {
    await fn.parar();
  }
});

// --- Contrato de schema (o que os 2 testes apagados tentavam provar com um zod local) ---
// Eles definiam o schema à mão; aqui é o `WebhookEventSchema` que a função de fato usa.

Deno.test("webhook-handler: evento vazio é recusado pelo WebhookEventSchema real", async () => {
  const { WebhookEventSchema, validateInput } = await import("../_shared/schemas.ts");
  assertEquals(validateInput(WebhookEventSchema, { event: "" }).success, false);
});

Deno.test("webhook-handler: evento acima de 200 caracteres é recusado", async () => {
  const { WebhookEventSchema, validateInput } = await import("../_shared/schemas.ts");
  assertEquals(validateInput(WebhookEventSchema, { event: "a".repeat(201) }).success, false);
});

Deno.test("webhook-handler: payload válido passa e `data` ganha default {}", async () => {
  const { WebhookEventSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput(WebhookEventSchema, { event: "order.created" });
  assertEquals(v.success, true);
  assertEquals((v as { data?: { data?: unknown } }).data?.data, {});
});

Deno.test("webhook-handler: event_id do emissor é aceito (detecta retry do mesmo evento)", async () => {
  const { WebhookEventSchema, validateInput } = await import("../_shared/schemas.ts");
  assertEquals(
    validateInput(WebhookEventSchema, { event: "order.created", event_id: "evt_abc" }).success,
    true,
  );
});
