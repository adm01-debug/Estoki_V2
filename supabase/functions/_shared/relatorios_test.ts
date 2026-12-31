import {
  assertEquals,
  assertStringIncludes,
} from "https://deno.land/std@0.224.0/assert/mod.ts";
import {
  inicioDoPeriodo,
  montarHtmlRelatorio,
  periodicidadeEmDias,
  proximoEnvio,
} from "./relatorios.ts";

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

Deno.test("inicioDoPeriodo: cobre um dia, sete ou trinta conforme a frequencia", () => {
  assertEquals(inicioDoPeriodo("diario", DESDE), "2026-12-20T12:00:00.000Z");
  assertEquals(inicioDoPeriodo("semanal", DESDE), "2026-12-14T12:00:00.000Z");
  assertEquals(inicioDoPeriodo("mensal", DESDE), "2026-11-21T12:00:00.000Z");
  assertEquals(inicioDoPeriodo("diaria", DESDE), "2026-12-20T12:00:00.000Z");
});

// Os formatos abaixo sao os que `reports` devolve de verdade. Todos viravam "Sem dados".
Deno.test("e-mail de estoque: mostra os totais e a curva ABC", () => {
  const html = montarHtmlRelatorio("Estoque", "estoque", {
    total_produtos: 1200,
    valor_total_estimado: null,
    por_curva_abc: { A: { produtos: 10, quantidade: 1500 } },
  });
  assertStringIncludes(html, '<th align="left">Total produtos</th><td>1.200</td>');
  assertStringIncludes(html, "<td>A</td><td>10</td><td>1.500</td>");
  // Sem preco de custo o valor nao aparece; zero seria mentira.
  assertEquals(html.includes("Valor total"), false);
  assertEquals(html.includes("Sem dados"), false);
});

Deno.test("e-mail de movimentacao: resumo primeiro, lista sem codigo interno", () => {
  const html = montarHtmlRelatorio("Mov", "movimentacao", {
    movements: [
      {
        sku: "CAN-1",
        nome: "Caneca <b>",
        id: "u1",
        product_id: "u2",
        type: "in",
        quantity: 5,
        created_at: "2026-12-21T12:00:00+00:00",
      },
    ],
    summary: { total: 1, by_type: { in: { movimentos: 1, quantidade: 5 } } },
  });
  assertEquals(html.indexOf("Por tipo") < html.indexOf("Movimentações</h3>"), true);
  assertStringIncludes(html, "<td>CAN-1</td><td>Caneca &lt;b&gt;</td><td>Entrada</td><td>5</td>");
  assertStringIncludes(html, "21/12/2026, 09:00:00");
  assertEquals(html.includes("u1") || html.includes("u2"), false);
});

Deno.test("e-mail de validade e de expedicao: datas e contagem simples", () => {
  const validade = montarHtmlRelatorio("V", "validade", {
    expired: [{ numero_lote: "L1", data_validade: "2026-12-01" }],
    expiring_soon: [],
    total_expired: 1,
  });
  assertStringIncludes(validade, "<td>L1</td><td>01/12/2026</td>");
  const expedicao = montarHtmlRelatorio("E", "expedicao", {
    total_shipments: 3,
    by_carrier: { Loggi: 3 },
  });
  assertStringIncludes(expedicao, "<td>Loggi</td><td>3</td>");
});

Deno.test("e-mail: corta lista longa avisando, e so diz sem dados quando nao ha nada", () => {
  const linhas = Array.from({ length: 60 }, (_, n) => ({ sku: `S${n}` }));
  assertStringIncludes(montarHtmlRelatorio("X", "x", linhas), "Mostrando 50 de 60 linhas.");
  for (const vazio of [null, {}, [], { movements: [] }]) {
    assertStringIncludes(montarHtmlRelatorio("X", "x", vazio), "Sem dados para o periodo.");
  }
});
