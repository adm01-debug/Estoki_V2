/**
 * Contract test do `shipping-track-webhook` (E-038).
 *
 * Mesmo contrato do receiver (`GenericPayloadSchema`) mais o teto de 100 KB: a assinatura
 * HMAC é verificada antes, e o corpo não é tipado de propósito — cada transportadora manda
 * um formato. O que precisa ser estável é o limite de tamanho.
 *
 * O HTTP não é exercitado aqui porque a função registra o `serve()` do std, que o harness
 * ainda não captura (lacuna registrada no E-005).
 */
import { assertEquals } from "std/assert";

Deno.test("shipping-track-webhook: payload de rastreio passa", async () => {
  const { GenericPayloadSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput(GenericPayloadSchema, {
    tracking_code: "JD123456789BR",
    status: "em_transito",
    occurred_at: "2026-12-26T10:00:00-03:00",
  });
  assertEquals(v.success, true, JSON.stringify((v as { error?: unknown }).error ?? ""));
});

Deno.test("shipping-track-webhook: recusa payload acima de 100 KB", async () => {
  const { GenericPayloadSchema, validateInput } = await import("../_shared/schemas.ts");
  assertEquals(validateInput(GenericPayloadSchema, { blob: "y".repeat(120_000) }).success, false);
});
