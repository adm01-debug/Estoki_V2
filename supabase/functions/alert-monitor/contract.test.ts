import { assertEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";
import { AlertMonitorSchema, validateInput } from "../_shared/schemas.ts";
import { linhaDoAlerta } from "./index.ts";

Deno.test("alert-monitor: aceita payload vazio", () => {
  const v = validateInput(AlertMonitorSchema, {});
  assertEquals(v.success, true);
});

Deno.test("alert-monitor: aceita severidade válida", () => {
  const v = validateInput(AlertMonitorSchema, { severidade: "critical", limite: 50 });
  assertEquals(v.success, true);
});

Deno.test("alert-monitor: rejeita severidade inválida", () => {
  const v = validateInput(AlertMonitorSchema, { severidade: "foo" });
  assertEquals(v.success, false);
});

Deno.test("alert-monitor: rejeita limite negativo", () => {
  const v = validateInput(AlertMonitorSchema, { limite: -1 });
  assertEquals(v.success, false);
});
// CT-089: a linha gravada precisa usar os valores que existem nos enums de
// producao. A versao anterior mandava "monitor_cron"/"critical"/"pendente" e uma
// coluna `metadata`: o INSERT era recusado e o vigia nunca alertava.
Deno.test("alert-monitor: linha do alerta usa enum e coluna que existem", () => {
  const linha = linhaDoAlerta("reorder-check", "parado ha 30h", { horas_atraso: 30 });
  assertEquals(linha.tipo, "sistema");
  assertEquals(linha.severidade, "critico");
  assertEquals(linha.status, "ativo");
  assertEquals(linha.dados_contexto, { funcao: "reorder-check", horas_atraso: 30 });
  assertEquals("metadata" in linha, false);
});
