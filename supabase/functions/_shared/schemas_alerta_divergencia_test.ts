// Executa via `deno test --config supabase/functions/deno.json --allow-all --node-modules-dir=none supabase/functions/_shared/schemas_alerta_divergencia_test.ts`.
import { assertEquals } from "https://deno.land/std@0.208.0/assert/mod.ts";
import { AlertaDivergenciaFornecedorSchema, validateInput } from "./schemas.ts";

Deno.test("alerta-divergencia: corpo vazio vale como 'todos os fornecedores'", () => {
  const r = validateInput(AlertaDivergenciaFornecedorSchema, {});
  assertEquals(r.success, true);
  if (r.success) assertEquals(r.data.fornecedor, undefined);
});

Deno.test("alerta-divergencia: aceita o fornecedor escolhido e mantem os campos extras da tela", () => {
  const r = validateInput<{ fornecedor?: string; divergencias?: unknown[] }>(
    AlertaDivergenciaFornecedorSchema,
    { fornecedor: "  Acme Brindes ", divergencias: [{ lote: "L-1" }], metricas: { total: 1 } },
  );
  assertEquals(r.success, true);
  if (r.success) {
    assertEquals(r.data.fornecedor, "Acme Brindes");
    assertEquals(r.data.divergencias, [{ lote: "L-1" }]);
  }
});

Deno.test("alerta-divergencia: fornecedor vazio e recusado", () => {
  const r = validateInput(AlertaDivergenciaFornecedorSchema, { fornecedor: "   " });
  assertEquals(r.success, false);
});

Deno.test("alerta-divergencia: fornecedor longo demais e recusado", () => {
  const r = validateInput(AlertaDivergenciaFornecedorSchema, { fornecedor: "x".repeat(161) });
  assertEquals(r.success, false);
});
