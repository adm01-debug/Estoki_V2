import { assertEquals } from "https://deno.land/std@0.203.0/assert/mod.ts";
import { registrarAcaoIntegracao, registrarRodadaCron } from "./integration-log.ts";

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

// F675: antes o insert ficava so no fim do caminho feliz e a coluna `status` nunca era preenchida.
Deno.test("registrarAcaoIntegracao grava sucesso com status=success", async () => {
  const linhas: Record<string, unknown>[] = [];
  const client = {
    from: (tabela: string) => {
      linhas.push({ _tabela: tabela });
      return {
        insert: (valor: Record<string, unknown>) => {
          linhas[linhas.length - 1] = { ...linhas[linhas.length - 1], ...valor };
          return Promise.resolve({});
        },
      };
    },
  };
  await registrarAcaoIntegracao(client, {
    integracao: "mercado_livre",
    acao: "get_order",
    ok: true,
    resumo: { ok: true, item_count: 1, external_ids: ["ML-1"] },
  });
  assertRegistro(linhas, "success", "mercado_livre", "get_order");
});

Deno.test("registrarAcaoIntegracao grava falha com status=error e upstream_status", async () => {
  const linhas: Record<string, unknown>[] = [];
  const client = {
    from: () => ({
      insert: (valor: Record<string, unknown>) => {
        linhas.push(valor);
        return Promise.resolve({});
      },
    }),
  };
  await registrarAcaoIntegracao(client, {
    integracao: "sap_b1",
    acao: "update_stock",
    ok: false,
    upstreamStatus: 502,
    erro: "SAP fora do ar",
  });
  assertRegistro(linhas, "error", "sap_b1", "update_stock");
  const resposta = linhas[0].response as Record<string, unknown>;
  if (resposta.error !== "SAP fora do ar") throw new Error(`erro nao gravado: ${resposta.error}`);
  if (resposta.upstream_status !== 502) throw new Error("upstream_status nao gravado");
});

Deno.test("registrarAcaoIntegracao nao lanca quando o insert falha", async () => {
  const client = {
    from: () => ({
      insert: () => Promise.reject(new Error("sem conexao")),
    }),
  };
  await registrarAcaoIntegracao(client, { integracao: "ifood", acao: "get_orders", ok: false });
});

function assertRegistro(
  linhas: Record<string, unknown>[],
  status: string,
  integracao: string,
  acao: string,
) {
  if (linhas.length !== 1) throw new Error(`esperava 1 linha, veio ${linhas.length}`);
  const l = linhas[0];
  if (l.status !== status) throw new Error(`status=${l.status}`);
  if (l.integracao !== undefined && l.integracao !== integracao) throw new Error("integracao errada");
  if (l.integration !== integracao) throw new Error(`integration=${l.integration}`);
  if (l.action !== acao) throw new Error(`action=${l.action}`);
  if (l._tabela !== undefined && l._tabela !== "integration_logs") throw new Error("tabela errada");
}
