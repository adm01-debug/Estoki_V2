import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { periodicidadeEmDias, proximoEnvio } from "./relatorios.ts";

const DESDE = new Date("2026-12-21T12:00:00.000Z");

Deno.test("proximoEnvio: frequencias conhecidas avancam 1, 7 e 30 dias", () => {
  assertEquals(proximoEnvio("diario", DESDE), "2026-12-22T12:00:00.000Z");
  assertEquals(proximoEnvio("semanal", DESDE), "2026-12-28T12:00:00.000Z");
  assertEquals(proximoEnvio("mensal", DESDE), "2027-01-20T12:00:00.000Z");
});

// Regressao: "diaria" (como a linha esta gravada em producao) nao e uma frequencia conhecida.
// Devolver null deixava `proximo_envio` NULL e o cron reenviava o relatorio de hora em hora.
Deno.test("proximoEnvio: frequencia desconhecida nunca devolve null, vale 1 dia", () => {
  assertEquals(periodicidadeEmDias("diaria"), null);
  assertEquals(proximoEnvio("diaria", DESDE), "2026-12-22T12:00:00.000Z");
  assertEquals(proximoEnvio("", DESDE), "2026-12-22T12:00:00.000Z");
});
