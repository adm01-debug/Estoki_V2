import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { alertasDeVersaoDepreciada } from "./versoes.ts";

const AGORA = new Date("2026-12-25T12:00:00.000Z");
const janela = [
  { versao: "1", status: "depreciada", sunset: "2027-01-20T00:00:00.000Z" },
  { versao: "2", status: "ativa" },
];

Deno.test("versao depreciada longe do sunset vira aviso", () => {
  const [a] = alertasDeVersaoDepreciada(
    "stripe-webhook",
    [{ versao: "1", total: 3 }],
    janela,
    AGORA,
  );
  assertEquals(a.severidade, "aviso");
  assertEquals(a.dados.dias_para_sunset, 26);
  assertEquals(a.dados.total_24h, 3);
});

Deno.test("a menos de 7 dias do sunset vira critico", () => {
  const [a] = alertasDeVersaoDepreciada(
    "stripe-webhook",
    [{ versao: "1", total: 1 }],
    [{ versao: "1", status: "depreciada", sunset: "2026-12-28T00:00:00.000Z" }],
    AGORA,
  );
  assertEquals(a.severidade, "critico");
});

Deno.test("versao que passou do sunset e continua recebendo e critico com texto proprio", () => {
  const [a] = alertasDeVersaoDepreciada(
    "stripe-webhook",
    [{ versao: "1", total: 9 }],
    [{ versao: "1", status: "depreciada", sunset: "2026-12-20T00:00:00.000Z" }],
    AGORA,
  );
  assertEquals(a.severidade, "critico");
  assertEquals(a.dados.vencida, true);
  assertEquals(a.mensagem.includes("passou do Sunset"), true);
});

Deno.test("versao ativa nao alerta", () => {
  assertEquals(
    alertasDeVersaoDepreciada("stripe-webhook", [{ versao: "2", total: 5 }], janela, AGORA),
    [],
  );
});

Deno.test("versao depreciada sem trafego nao alerta", () => {
  assertEquals(
    alertasDeVersaoDepreciada("stripe-webhook", [{ versao: "1", total: 0 }], janela, AGORA),
    [],
  );
});

Deno.test("versao fora do contrato nao alerta", () => {
  assertEquals(
    alertasDeVersaoDepreciada("stripe-webhook", [{ versao: "9", total: 4 }], janela, AGORA),
    [],
  );
});
