import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { resolverDataAtivo } from "./desafios.ts";

const AGORA = new Date("2026-12-22T01:30:00.000Z"); // 21:30 em Brasilia (ainda dia 21)

Deno.test("usa a data local pedida pelo app no lugar do dia UTC", () => {
  assertEquals(resolverDataAtivo({ data: "2026-12-21" }, AGORA), "2026-12-21");
});

Deno.test("aceita data com espacos em volta", () => {
  assertEquals(resolverDataAtivo({ data: " 2026-12-21 " }, AGORA), "2026-12-21");
});

Deno.test("sem corpo cai no dia UTC (chamada de cron)", () => {
  assertEquals(resolverDataAtivo(null, AGORA), "2026-12-22");
  assertEquals(resolverDataAtivo({}, AGORA), "2026-12-22");
});

Deno.test("formato invalido cai no dia UTC", () => {
  assertEquals(resolverDataAtivo({ data: "21/12/2026" }, AGORA), "2026-12-22");
  assertEquals(resolverDataAtivo({ data: "2026-12-21T00:00:00Z" }, AGORA), "2026-12-22");
  assertEquals(resolverDataAtivo({ data: 20261221 }, AGORA), "2026-12-22");
  assertEquals(resolverDataAtivo("2026-12-21", AGORA), "2026-12-22");
});

Deno.test("data que nao existe no calendario cai no dia UTC", () => {
  assertEquals(resolverDataAtivo({ data: "2026-02-30" }, AGORA), "2026-12-22");
  assertEquals(resolverDataAtivo({ data: "2026-13-01" }, AGORA), "2026-12-22");
});
