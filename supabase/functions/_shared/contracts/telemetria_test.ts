/** E-059 do PLANO_190 — telemetria por versao de contrato. */
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { defineContract } from "./registry.ts";
import {
  lerContagemContratos,
  limparContagemContratos,
  registrarVersaoAtendida,
  renderContagemContratos,
  versoesDepreciadasEmUso,
} from "./telemetria.ts";

const ContratoTeste = defineContract({
  nome: "funcao-teste",
  origemDaVersao: "header",
  versoes: [
    {
      versao: "1",
      schema: z.object({ a: z.string() }),
      status: "depreciada",
      sunset: "2027-01-01T00:00:00.000Z",
      upcast: () => ({ b: "x" }),
    },
    {
      versao: "2",
      schema: z.object({ b: z.string() }),
      status: "ativa",
    },
  ],
});

function versaoDa(versao: string) {
  return {
    versao: ContratoTeste.versoes.find((v) => v.versao === versao)!,
    origem: "header" as const,
  };
}

Deno.test("conta por funcao e versao, acumulando", () => {
  limparContagemContratos();
  const resolvido = versaoDa("1");
  registrarVersaoAtendida(ContratoTeste, resolvido);
  registrarVersaoAtendida(ContratoTeste, resolvido);
  registrarVersaoAtendida(ContratoTeste, { ...resolvido, versao: ContratoTeste.versoes[1] });

  assertEquals(lerContagemContratos(), [
    { funcao: "funcao-teste", versao: "1", total: 2 },
    { funcao: "funcao-teste", versao: "2", total: 1 },
  ]);
});

Deno.test("conta tambem a versao recusada (UNSUPPORTED_VERSION)", () => {
  limparContagemContratos();
  registrarVersaoAtendida(ContratoTeste, "9");
  assertEquals(lerContagemContratos(), [{ funcao: "funcao-teste", versao: "9", total: 1 }]);
});

Deno.test("versoes depreciadas com trafego sao a lista de alerta", () => {
  limparContagemContratos();
  const resolvido = versaoDa("1");
  registrarVersaoAtendida(ContratoTeste, resolvido);
  registrarVersaoAtendida(ContratoTeste, { ...resolvido, versao: ContratoTeste.versoes[1] });

  assertEquals(versoesDepreciadasEmUso(ContratoTeste), [
    { funcao: "funcao-teste", versao: "1", total: 1 },
  ]);
});

Deno.test("renderiza em formato Prometheus com HELP e TYPE uma vez", () => {
  limparContagemContratos();
  registrarVersaoAtendida(ContratoTeste, "1");
  const texto = renderContagemContratos();
  assertEquals(texto.match(/^# HELP estoki_contract_requests_total/gm)?.length, 1);
  assertEquals(texto.match(/^# TYPE estoki_contract_requests_total counter/gm)?.length, 1);
  assertEquals(
    texto.includes(
      'estoki_contract_requests_total{funcao="funcao-teste",versao="1"} 1',
    ),
    true,
  );
});

Deno.test("registry vazio nao quebra o render", () => {
  limparContagemContratos();
  assertEquals(renderContagemContratos().trim(), "");
});
