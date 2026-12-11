import { assertEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";
import { codigosUnicos, encontrarSkusNaoCadastrados } from "./nfe.ts";

Deno.test("codigosUnicos remove duplicatas", () => {
  assertEquals(codigosUnicos(["A1", "A1", "B2"]), ["A1", "B2"]);
});

Deno.test("encontrarSkusNaoCadastrados: todos cadastrados -> lista vazia", () => {
  const faltantes = encontrarSkusNaoCadastrados(["A1", "B2"], ["A1", "B2", "C3"]);
  assertEquals(faltantes, []);
});

Deno.test("encontrarSkusNaoCadastrados: aponta so os ausentes, sem duplicar", () => {
  const faltantes = encontrarSkusNaoCadastrados(
    ["A1", "B2", "B2", "ZZ-FORA"],
    ["A1", "B2"],
  );
  assertEquals(faltantes, ["ZZ-FORA"]);
});

Deno.test("encontrarSkusNaoCadastrados: catalogo vazio -> todos faltam", () => {
  const faltantes = encontrarSkusNaoCadastrados(["A1", "B2"], []);
  assertEquals(faltantes, ["A1", "B2"]);
});
