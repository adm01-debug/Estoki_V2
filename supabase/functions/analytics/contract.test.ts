import { assertEquals, assertNotEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";

const VALID_UUID = "550e8400-e29b-41d4-a716-446655440000";

Deno.test("Contract Test: analytics - evento unico continua aceito", async () => {
  const { AnalyticsEventSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput<AnalyticsEventoUnico>(AnalyticsEventSchema, {
    event: "inventory:low_stock_alert",
    properties: { sku: "ABC-1" },
    session_id: "session_1",
  });
  assertEquals(v.success, true);
});

Deno.test("Contract Test: F218 - lote do front (flush de 5s) e aceito", async () => {
  const { AnalyticsLoteSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput<AnalyticsLote>(AnalyticsLoteSchema, {
    events: [
      {
        category: "user",
        action: "login",
        label: "senha",
        value: 1,
        metadata: { origem: "web" },
        timestamp: new Date().toISOString(),
        userId: VALID_UUID,
        sessionId: "session_1",
      },
      {
        category: "performance",
        action: "page_load",
        timestamp: new Date().toISOString(),
      },
    ],
  });
  assertEquals(v.success, true);
  if (v.success) assertEquals(v.data.events.length, 2);
});

Deno.test("Contract Test: F218 - lote vazio e recusado", async () => {
  const { AnalyticsLoteSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput<AnalyticsLote>(AnalyticsLoteSchema, { events: [] });
  assertEquals(v.success, false);
});

Deno.test("Contract Test: F218 - evento do front sem category/action e recusado", async () => {
  const { AnalyticsLoteSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput<AnalyticsLote>(AnalyticsLoteSchema, {
    events: [{ timestamp: new Date().toISOString() }],
  });
  assertEquals(v.success, false);
});

Deno.test("Contract Test: F218 - userId invalido derruba o lote", async () => {
  const { AnalyticsLoteSchema, validateInput } = await import("../_shared/schemas.ts");
  const v = validateInput<AnalyticsLote>(AnalyticsLoteSchema, {
    events: [{
      category: "user",
      action: "login",
      timestamp: new Date().toISOString(),
      userId: "nao-e-uuid",
    }],
  });
  assertNotEquals(v.success, true);
});
