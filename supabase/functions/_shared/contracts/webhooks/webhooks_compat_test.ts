/**
 * Compatibilidade retroativa dos contratos de webhook, sobre os contratos REAIS.
 *
 * `registry_test.ts` ja prova a mecanica do registry (default, upcast em cadeia, headers de
 * depreciacao) com contratos de mentira declarados no proprio teste. O que faltava era provar que
 * os contratos publicados obedecem a essa mecanica: contrato real com v1 e v2 (`webhook-receiver`)
 * e o que acontece com emissor antigo no dia em que a v1 for descontinuada.
 *
 * O cenario de descontinuacao e simulado a partir das MESMAS versoes do contrato real, redeclaradas
 * com `status: "depreciada"`. Nao da para depreciar a v1 de verdade aqui: `versaoPadrao` e a mais
 * antiga ATIVA, entao depreciar a v1 em producao moveria o padrao para a v2 e todo emissor que nao
 * manda header passaria a ser recusado -- exatamente a quebra que o versionamento existe para
 * evitar. O teste prova o comportamento sem causa-la.
 */
import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

import {
  aplicarUpcasts,
  defineContract,
  HEADER_VERSAO_CONTRATO,
  headersDeVersao,
  obterVersaoObrigatoria,
  resolveVersion,
} from "../registry.ts";
import { WebhookReceiverV2Schema } from "../../schemas.ts";
import { ContratoWebhookReceiver, SOURCE_PADRAO_V1 } from "./webhook-receiver.v1.ts";

const URL_FN = "https://projeto.functions.supabase.co/functions/v1/webhook-receiver";

function post(headers: Record<string, string> = {}, url = URL_FN): Request {
  return new Request(url, { method: "POST", headers });
}

/** Payload que um emissor publicado antes da v2 manda: sem `source`, sem header de versao. */
const PAYLOAD_V1_LEGADO = { event: "pedido.criado", event_id: "evt-legado-1" };

Deno.test("webhook-receiver: emissor sem header continua na v1", () => {
  const r = resolveVersion(post(), ContratoWebhookReceiver);
  assertEquals(r.ok, true);
  if (!r.ok) return;
  assertEquals(r.data.versao.versao, "1");
  assertEquals(r.data.origem, "padrao");
});

Deno.test("webhook-receiver: payload legado passa no schema da v1", () => {
  const v1 = obterVersaoObrigatoria(ContratoWebhookReceiver, "1");
  assertEquals(v1.schema.safeParse(PAYLOAD_V1_LEGADO).success, true);
});

Deno.test("webhook-receiver: payload legado, depois do upcast, satisfaz a v2", () => {
  const v1 = obterVersaoObrigatoria(ContratoWebhookReceiver, "1");
  const dados = v1.schema.parse(PAYLOAD_V1_LEGADO);
  const canonico = aplicarUpcasts(ContratoWebhookReceiver, "1", dados);
  // E o ponto todo: o handler le so o formato canonico e nunca precisa de `if (versao === "1")`.
  assertEquals(WebhookReceiverV2Schema.safeParse(canonico).success, true);
});

Deno.test("webhook-receiver: o upcast preserva a origem que o handler usava antes do contrato", () => {
  const v1 = obterVersaoObrigatoria(ContratoWebhookReceiver, "1");
  const canonico = aplicarUpcasts<{ source: string; event: string; event_id?: string }>(
    ContratoWebhookReceiver,
    "1",
    v1.schema.parse(PAYLOAD_V1_LEGADO),
  );
  // Antes deste contrato, `index.ts` fazia `v.data.source ?? "webhook-receiver"`. Mudar este
  // literal reescreveria a chave de deduplicacao (source, external_id) dos eventos ja gravados.
  assertEquals(canonico.source, SOURCE_PADRAO_V1);
  assertEquals(canonico.source, "webhook-receiver");
  assertEquals(canonico.event, "pedido.criado");
  assertEquals(canonico.event_id, "evt-legado-1");
});

Deno.test("webhook-receiver: `source` declarado na v1 nao e sobrescrito pelo upcast", () => {
  const v1 = obterVersaoObrigatoria(ContratoWebhookReceiver, "1");
  const canonico = aplicarUpcasts<{ source: string }>(
    ContratoWebhookReceiver,
    "1",
    v1.schema.parse({ event: "pedido.criado", source: "mercado-livre" }),
  );
  assertEquals(canonico.source, "mercado-livre");
});

Deno.test("webhook-receiver: a v2 recusa payload sem `source` -- que e a razao da versao existir", () => {
  const v2 = obterVersaoObrigatoria(ContratoWebhookReceiver, "2");
  assertEquals(v2.schema.safeParse(PAYLOAD_V1_LEGADO).success, false);
  assertEquals(
    v2.schema.safeParse({ ...PAYLOAD_V1_LEGADO, source: "mercado-livre" }).success,
    true,
  );
});

Deno.test("webhook-receiver: emissor que pede a v2 pelo header recebe a v2", () => {
  const r = resolveVersion(
    post({ [HEADER_VERSAO_CONTRATO]: "2" }),
    ContratoWebhookReceiver,
  );
  assertEquals(r.ok, true);
  if (!r.ok) return;
  assertEquals(r.data.versao.versao, "2");
  assertEquals(r.data.origem, "header");
});

Deno.test("webhook-receiver: emissor que pede a v2 pelo sufixo do path recebe a v2", () => {
  const r = resolveVersion(post({}, `${URL_FN}-v2`), ContratoWebhookReceiver);
  assertEquals(r.ok, true);
  if (!r.ok) return;
  assertEquals(r.data.versao.versao, "2");
});

Deno.test("webhook-receiver: versao que nao existe e 400 UNSUPPORTED_VERSION, nao 422", async () => {
  const r = resolveVersion(
    post({ [HEADER_VERSAO_CONTRATO]: "3" }),
    ContratoWebhookReceiver,
  );
  assertEquals(r.ok, false);
  if (r.ok) return;
  assertEquals(r.resposta.status, 400);
  const corpo = await r.resposta.json();
  assertEquals(corpo.success, false);
  assertEquals(corpo.code, "UNSUPPORTED_VERSION");
});

// --- O dia em que a v1 for descontinuada -------------------------------------------------------

/** Mesmas versoes do contrato real, com a v1 depreciada: o estado futuro, sem causa-lo hoje. */
const ContratoComV1Depreciada = defineContract({
  nome: "webhook-receiver-sunset-simulado",
  origemDaVersao: ContratoWebhookReceiver.origemDaVersao,
  versoes: [
    {
      ...obterVersaoObrigatoria(ContratoWebhookReceiver, "1"),
      status: "depreciada",
      sunset: "2099-01-01T00:00:00.000Z",
    },
    obterVersaoObrigatoria(ContratoWebhookReceiver, "2"),
  ],
});

Deno.test("sunset: emissor na v1 depreciada CONTINUA aceito, nao recusado", () => {
  const r = resolveVersion(
    post({ [HEADER_VERSAO_CONTRATO]: "1" }),
    ContratoComV1Depreciada,
  );
  assertEquals(r.ok, true);
  if (!r.ok) return;
  assertEquals(r.data.versao.versao, "1");
  // O payload legado continua valido: depreciada nao e removida.
  assertEquals(r.data.versao.schema.safeParse(PAYLOAD_V1_LEGADO).success, true);
});

Deno.test("sunset: a resposta da v1 depreciada avisa o emissor com Deprecation, Sunset e Link", () => {
  const v1 = obterVersaoObrigatoria(ContratoComV1Depreciada, "1");
  const h = headersDeVersao(v1);
  assertEquals(h[HEADER_VERSAO_CONTRATO], "1");
  assertEquals(h["Deprecation"], "true");
  // RFC 8594: `Sunset` e HTTP-date, nao ISO -- emissor que faz parse de data quebra com ISO.
  assertEquals(h["Sunset"], "Thu, 01 Jan 2099 00:00:00 GMT");
  assertEquals(h["Link"].includes('rel="deprecation"'), true);
});

Deno.test("sunset: com a v1 depreciada, o padrao anda para a v2", () => {
  assertEquals(ContratoComV1Depreciada.versaoPadrao, "2");
  // E por isso que a v1 real segue ativa: mover o padrao recusaria todo emissor sem header, que
  // manda payload v1. A descontinuacao so acontece depois de migrar os emissores.
  assertEquals(ContratoWebhookReceiver.versaoPadrao, "1");
});

Deno.test("sunset: o upcast da v1 continua funcionando depois de depreciada", () => {
  const v1 = obterVersaoObrigatoria(ContratoComV1Depreciada, "1");
  const canonico = aplicarUpcasts(
    ContratoComV1Depreciada,
    "1",
    v1.schema.parse(PAYLOAD_V1_LEGADO),
  );
  assertEquals(WebhookReceiverV2Schema.safeParse(canonico).success, true);
});
