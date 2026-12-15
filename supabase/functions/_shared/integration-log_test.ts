import { assertEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";
import { registrarRodadaCron } from "./integration-log.ts";

interface Gravado {
  integration: string;
  action: string;
  status: string;
  response: Record<string, unknown>;
}

function clienteFalso(destino: Gravado[], falhar = false) {
  return {
    from(tabela: string) {
      assertEquals(tabela, "integration_logs");
      return {
        insert: (valor: Record<string, unknown>) => {
          if (falhar) throw new Error("banco fora");
          destino.push(valor as unknown as Gravado);
          return Promise.resolve({ error: null });
        },
      };
    },
  };
}

Deno.test("registrarRodadaCron grava success com o detalhe da rodada", async () => {
  const destino: Gravado[] = [];
  await registrarRodadaCron(clienteFalso(destino), "calculate-kpis", {
    ok: true,
    detalhe: { triagens_dia: 12 },
  });
  assertEquals(destino.length, 1);
  assertEquals(destino[0].integration, "calculate-kpis");
  assertEquals(destino[0].action, "run");
  assertEquals(destino[0].status, "success");
  assertEquals(destino[0].response, { ok: true, triagens_dia: 12 });
});

Deno.test("registrarRodadaCron grava error com a mensagem", async () => {
  const destino: Gravado[] = [];
  await registrarRodadaCron(clienteFalso(destino), "relatorios-agendados-enviar", {
    ok: false,
    erro: "gateway 502",
  });
  assertEquals(destino[0].status, "error");
  assertEquals(destino[0].response, { ok: false, error: "gateway 502" });
});

Deno.test("registrarRodadaCron nunca lanca quando o insert falha", async () => {
  await registrarRodadaCron(clienteFalso([], true), "calculate-kpis", { ok: true });
});
