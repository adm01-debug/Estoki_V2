/**
 * Garante que os contratos de webhook existem, sao estritos e recusam campo desconhecido.
 *
 * Sem isto, o `.strict()` some de um schema num refactor e ninguem percebe: a funcao continua
 * respondendo 200 e gravando evento pela metade. O teste olha o COMPORTAMENTO (parse), nao o texto
 * do schema.
 */
import { assertEquals } from "std/assert";

import { validateInput } from "../../schemas.ts";
import { contratoDeWebhook, CONTRATOS_WEBHOOK } from "./index.ts";

Deno.test("contratos de webhook: todo contrato declara a versao 1 ativa", () => {
  assertEquals(CONTRATOS_WEBHOOK.length > 0, true);
  for (const contrato of CONTRATOS_WEBHOOK) {
    assertEquals(contrato.versoes.length > 0, true, `${contrato.nome} sem versao`);
    assertEquals(contrato.versaoPadrao, "1", `${contrato.nome} com versao padrao inesperada`);
    const v1 = contrato.versoes.find((v) => v.versao === "1");
    assertEquals(v1?.status, "ativa", `${contrato.nome} v1 nao esta ativa`);
  }
});

Deno.test("contratos de webhook: nomes unicos e localizaveis por nome", () => {
  const nomes = CONTRATOS_WEBHOOK.map((c) => c.nome);
  assertEquals(new Set(nomes).size, nomes.length);
  for (const nome of nomes) assertEquals(contratoDeWebhook(nome)?.nome, nome);
});

const ESTRITOS: Array<[string, Record<string, unknown>]> = [
  ["webhook-handler", { event: "pedido.criado", campo_inventado: true }],
  ["carrier-webhooks", { carrier: "jadlog", event: "tracking.updated", campo_inventado: 1 }],
  [
    "stripe-webhook",
    {
      id: "evt_1",
      object: "event",
      type: "invoice.paid",
      created: 1,
      data: { object: {} },
      livemode: false,
      campo_inventado: "x",
    },
  ],
];

for (const [nome, payload] of ESTRITOS) {
  Deno.test(`contrato ${nome}: campo desconhecido no envelope e recusado`, () => {
    const contrato = contratoDeWebhook(nome);
    if (!contrato) throw new Error(`contrato ${nome} ausente do indice`);
    const v = validateInput(contrato.versoes[0].schema, payload);
    assertEquals(v.success, false, `${nome} aceitou campo desconhecido`);
  });
}

Deno.test("webhook-handler: envelope minimo passa e data ganha default", () => {
  const contrato = contratoDeWebhook("webhook-handler");
  if (!contrato) throw new Error("contrato webhook-handler ausente");
  const v = validateInput(contrato.versoes[0].schema, { event: "pedido.criado" });
  assertEquals(v.success, true);
});

Deno.test("carrier-webhooks: status fora do enum e recusado", () => {
  const contrato = contratoDeWebhook("carrier-webhooks");
  if (!contrato) throw new Error("contrato carrier-webhooks ausente");
  const v = validateInput(contrato.versoes[0].schema, {
    carrier: "jadlog",
    event: "tracking.updated",
    status: "status_que_nao_existe",
  });
  assertEquals(v.success, false);
});
