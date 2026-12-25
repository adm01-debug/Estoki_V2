import { assertEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";
import { registrarDesfecho, registrarRodadaCron } from "./integration-log.ts";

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

// F675: as 6 `integration-*` so gravavam a trilha no caminho de sucesso; recusa de credencial,
// timeout e 5xx do ERP/marketplace nao apareciam em /admin/automacoes.
Deno.test("registrarDesfecho grava success com o resumo da resposta", async () => {
  const destino: Gravado[] = [];
  await registrarDesfecho(clienteFalso(destino), {
    integration: "mercado_livre",
    action: "list_items",
    ok: true,
    response: { ok: true, item_count: 2, external_ids: ["MLB1", "MLB2"] },
  });
  assertEquals(destino.length, 1);
  assertEquals(destino[0].integration, "mercado_livre");
  assertEquals(destino[0].action, "list_items");
  assertEquals(destino[0].status, "success");
});

Deno.test("registrarDesfecho grava error com a acao que falhou", async () => {
  const destino: Gravado[] = [];
  await registrarDesfecho(clienteFalso(destino), {
    integration: "sap_b1",
    action: "update_stock",
    ok: false,
    erro: "401 Unauthorized",
  });
  assertEquals(destino[0].status, "error");
  assertEquals(destino[0].action, "update_stock");
  assertEquals(destino[0].response, { ok: false, error: "401 Unauthorized" });
});

Deno.test("registrarDesfecho nunca lanca quando o insert falha", async () => {
  await registrarDesfecho(clienteFalso([], true), {
    integration: "ifood",
    action: "get_order",
    ok: false,
    erro: "boom",
  });
});
