/**
 * Contract test do `webhook-receiver` (E-037).
 *
 * O receiver é o webhook genérico: o contrato dele é a recusa, não o formato —
 * `GenericPayloadSchema` aceita qualquer objeto, mas fecha em 100 KB. Sem esse teto,
 * um provedor mandando um dump de 20 MB ocupa a função inteira.
 *
 * O HTTP não é exercitado aqui porque a função registra o `serve()` do std, que o
 * harness ainda não captura (lacuna registrada no E-005).
 */
import { assertEquals } from "std/assert";

Deno.test("webhook-receiver: payload genérico passa", async () => {
  const { GenericPayloadSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput(GenericPayloadSchema, { message: "pedido.criado", id: 42 });
  assertEquals(v.success, true, JSON.stringify((v as { error?: unknown }).error ?? ""));
});

Deno.test("webhook-receiver: objeto vazio passa (o provedor manda o que quiser)", async () => {
  const { GenericPayloadSchema, validateInput } = await import("../_shared/schemas.ts");
  assertEquals(validateInput(GenericPayloadSchema, {}).success, true);
});

Deno.test("webhook-receiver: recusa payload acima de 100 KB", async () => {
  const { GenericPayloadSchema, validateInput } = await import("../_shared/schemas.ts");
  const enorme = { blob: "x".repeat(120_000) };
  assertEquals(validateInput(GenericPayloadSchema, enorme).success, false);
});
