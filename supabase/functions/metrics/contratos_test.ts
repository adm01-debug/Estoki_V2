import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { agregarContratos, funcaoDaOrigem, normalizarVersao } from "./contratos.ts";

Deno.test("normaliza a versao para o formato do header", () => {
  assertEquals(normalizarVersao("v1"), "1");
  assertEquals(normalizarVersao(" 2 "), "2");
  assertEquals(normalizarVersao(""), "desconhecida");
  assertEquals(normalizarVersao(null), "desconhecida");
});

Deno.test("origem conhecida vira a funcao que a atende", () => {
  assertEquals(funcaoDaOrigem("stripe"), "stripe-webhook");
  assertEquals(funcaoDaOrigem("melhor-envio"), "melhor-envio");
  assertEquals(funcaoDaOrigem(null), "desconhecido");
});

Deno.test("agrupa por funcao e versao", () => {
  assertEquals(
    agregarContratos([
      { source: "stripe", version: "v1" },
      { source: "stripe", version: "v1" },
      { source: "stripe", version: "v2" },
      { source: "melhor-envio", version: null },
    ]),
    [
      { funcao: "melhor-envio", versao: "desconhecida", total: 1 },
      { funcao: "stripe-webhook", versao: "1", total: 2 },
      { funcao: "stripe-webhook", versao: "2", total: 1 },
    ],
  );
});

Deno.test("lista vazia nao inventa serie", () => {
  assertEquals(agregarContratos([]), []);
});
