/**
 * Contract test do `carrier-webhooks` (E-035).
 *
 * Aqui o contrato é o schema: `CarrierWebhookSchema` é `.strict()`, então um campo novo
 * enviado pela transportadora é recusado com 422 em vez de entrar pela metade. O HTTP não
 * é exercitado porque a função registra o `serve()` do std, que o harness ainda não captura.
 */
import { assertEquals } from "std/assert";

const BASE = { carrier: "jadlog", event: "tracking.updated" };

Deno.test("carrier-webhooks: payload mínimo passa no schema", async () => {
  const { CarrierWebhookSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput(CarrierWebhookSchema, { ...BASE });
  assertEquals(v.success, true, JSON.stringify((v as { error?: unknown }).error ?? ""));
});

Deno.test("carrier-webhooks: aceita tracking_code, status e occurred_at", async () => {
  const { CarrierWebhookSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput(CarrierWebhookSchema, {
    ...BASE,
    tracking_code: "JD123456789BR",
    occurred_at: "2026-12-26T10:00:00-03:00",
  });
  assertEquals(v.success, true, JSON.stringify((v as { error?: unknown }).error ?? ""));
});

Deno.test("carrier-webhooks: recusa carrier com caractere proibido", async () => {
  const { CarrierWebhookSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput(CarrierWebhookSchema, { ...BASE, carrier: "jad log!" });
  assertEquals(v.success, false);
});

Deno.test("carrier-webhooks: recusa evento com espaço", async () => {
  const { CarrierWebhookSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput(CarrierWebhookSchema, { ...BASE, event: "tracking updated" });
  assertEquals(v.success, false);
});

Deno.test("carrier-webhooks: .strict() recusa campo que a transportadora inventou", async () => {
  const { CarrierWebhookSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput(CarrierWebhookSchema, { ...BASE, campo_novo_do_provedor: "x" });
  assertEquals(v.success, false);
});
