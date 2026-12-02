// Testes do ExternalBridgeSchema: cleanup_telemetry nao pode aceitar prazo que apaga tudo.
// Executa via `deno test supabase/functions/_shared/external-bridge-schema_test.ts`.

import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { ExternalBridgeSchema } from "./schemas.ts";

Deno.test("cleanup_telemetry: recusa days_old negativo, 0 e string", () => {
  for (const days_old of [-1, 0, "30"]) {
    const r = ExternalBridgeSchema.safeParse({ action: "cleanup_telemetry", days_old });
    assert(!r.success, `days_old ${JSON.stringify(days_old)} deveria ser recusado`);
  }
});

Deno.test("cleanup_telemetry: aceita 30 e usa 7 como padrao", () => {
  const trinta = ExternalBridgeSchema.parse({ action: "cleanup_telemetry", days_old: 30 });
  assertEquals(trinta.action === "cleanup_telemetry" && trinta.days_old, 30);
  const padrao = ExternalBridgeSchema.parse({ action: "cleanup_telemetry" });
  assertEquals(padrao.action === "cleanup_telemetry" && padrao.days_old, 7);
});

Deno.test("query_telemetry: recusa limit nao numerico e aceita severity conhecida", () => {
  assert(!ExternalBridgeSchema.safeParse({ action: "query_telemetry", limit: "abc" }).success);
  assert(ExternalBridgeSchema.safeParse({ action: "query_telemetry", severity: "error" }).success);
  assert(!ExternalBridgeSchema.safeParse({ action: "query_telemetry", severity: "x" }).success);
});

Deno.test("action desconhecida nao passa na union", () => {
  assert(!ExternalBridgeSchema.safeParse({ action: "drop_everything" }).success);
});
