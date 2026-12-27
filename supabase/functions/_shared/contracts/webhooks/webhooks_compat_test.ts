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
import { CONTRATOS_WEBHOOK } from "./index.ts";
import { ContratoShippingTrackWebhook, normalizarStatus } from "./shipping-track-webhook.v1.ts";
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

// --- shipping-track-webhook: v1 de texto livre -> v2 de vocabulario fechado --------------------

Deno.test("shipping-track: emissor sem header continua na v1 de texto livre", () => {
  const r = resolveVersion(post(), ContratoShippingTrackWebhook);
  assertEquals(r.ok, true);
  if (!r.ok) return;
  assertEquals(r.data.versao.versao, "1");
  assertEquals(r.data.origem, "padrao");
});

Deno.test("shipping-track: o upcast normaliza o vocabulario que a transportadora manda", () => {
  const casos: ReadonlyArray<[string, string]> = [
    ["Em Trânsito", "em_transito"],
    ["EM TRANSITO", "em_transito"],
    ["  in transit  ", "em_transito"],
    ["Saiu para entrega", "saiu_para_entrega"],
    ["out_for_delivery", "saiu_para_entrega"],
    ["Entregue", "entregue"],
    ["delivered", "entregue"],
    ["Objeto postado", "postado"],
    ["cancelled", "cancelado"],
  ];
  for (const [cru, esperado] of casos) {
    assertEquals(normalizarStatus(cru), esperado, `status "${cru}"`);
  }
});

Deno.test("shipping-track: status que ninguem reconhece vira `desconhecido`, nao um status de entrega", () => {
  // Inventar "em_transito" aqui seria gravar entrega falsa em `shipments.current_status`.
  assertEquals(normalizarStatus("aguardando pagamento do frete"), "desconhecido");
  assertEquals(normalizarStatus(""), "desconhecido");
});

Deno.test("shipping-track: upcast preserva o texto cru em `status_original`", () => {
  const v1 = obterVersaoObrigatoria(ContratoShippingTrackWebhook, "1");
  const canonico = aplicarUpcasts<{ status: string; status_original?: string }>(
    ContratoShippingTrackWebhook,
    "1",
    v1.schema.parse({ tracking_number: "BR123", status: "Em Trânsito" }),
  );
  assertEquals(canonico.status, "em_transito");
  assertEquals(canonico.status_original, "Em Trânsito");
});

Deno.test("shipping-track: a v2 recusa texto livre -- que e a razao da versao existir", () => {
  const v2 = obterVersaoObrigatoria(ContratoShippingTrackWebhook, "2");
  assertEquals(
    v2.schema.safeParse({ tracking_number: "BR123", status: "Em Trânsito" }).success,
    false,
  );
  assertEquals(
    v2.schema.safeParse({ tracking_number: "BR123", status: "em_transito" }).success,
    true,
  );
});

// --- Regras que valem para TODO contrato de webhook -------------------------------------------

/**
 * Payload representativo da versao MAIS ANTIGA de cada contrato que tem mais de uma versao. Serve
 * para provar que o `upcast` produz algo que a versao seguinte de fato aceita -- `defineContract`
 * exige que o upcast EXISTA, mas nao confere o que ele devolve. Sem isto, um upcast que esquece um
 * campo obrigatorio da versao seguinte passa batido e o handler roda sobre dado que o schema
 * canonico recusaria.
 */
const PAYLOAD_MAIS_ANTIGO: ReadonlyMap<string, unknown> = new Map<string, unknown>([
  ["webhook-receiver", PAYLOAD_V1_LEGADO],
  ["shipping-track-webhook", { tracking_number: "BR123456789BR", status: "Em Trânsito" }],
]);

Deno.test("todo contrato: a versao padrao esta ativa e e a mais antiga ativa", () => {
  for (const contrato of CONTRATOS_WEBHOOK) {
    const padrao = obterVersaoObrigatoria(contrato, contrato.versaoPadrao);
    assertEquals(padrao.status, "ativa", `${contrato.nome}: padrao depreciado`);
    const maisAntigaAtiva = contrato.versoes.find((v) => v.status === "ativa");
    assertEquals(
      contrato.versaoPadrao,
      maisAntigaAtiva?.versao,
      `${contrato.nome}: padrao nao e a mais antiga ativa`,
    );
  }
});

Deno.test("todo contrato: upcast de versao nao canonica entrega algo que a proxima aceita", () => {
  const multiVersao = CONTRATOS_WEBHOOK.filter((c) => c.versoes.length > 1).map((c) => c.nome);
  // Trava a cobertura: contrato que ganhar uma v2 sem entrar em PAYLOAD_MAIS_ANTIGO reprova aqui,
  // em vez de passar sem ser exercitado.
  assertEquals(
    multiVersao.sort(),
    [...PAYLOAD_MAIS_ANTIGO.keys()].sort(),
    "contrato com mais de uma versao sem payload de amostra em PAYLOAD_MAIS_ANTIGO",
  );

  for (const contrato of CONTRATOS_WEBHOOK) {
    if (contrato.versoes.length < 2) continue;
    const primeira = contrato.versoes[0];
    const payload = PAYLOAD_MAIS_ANTIGO.get(contrato.nome);
    const parsed = primeira.schema.safeParse(payload);
    assertEquals(parsed.success, true, `${contrato.nome}: amostra nao passa na propria versao`);
    if (!parsed.success) continue;

    const canonico = aplicarUpcasts(contrato, primeira.versao, parsed.data);
    const schemaCanonico = obterVersaoObrigatoria(contrato, contrato.versaoCanonica).schema;
    const final = schemaCanonico.safeParse(canonico);
    assertEquals(
      final.success,
      true,
      `${contrato.nome}: upcast v${primeira.versao} nao satisfaz a canonica v${contrato.versaoCanonica}: ${
        final.success ? "" : JSON.stringify(final.error.flatten().fieldErrors)
      }`,
    );
  }
});

Deno.test("todo contrato: descontinuar a versao mais antiga avisa o emissor e nao o recusa", () => {
  for (const contrato of CONTRATOS_WEBHOOK) {
    if (contrato.versoes.length < 2) continue;
    const primeira = contrato.versoes[0];

    const simulado = defineContract({
      nome: `${contrato.nome}-sunset-simulado`,
      origemDaVersao: contrato.origemDaVersao,
      versoes: [
        { ...primeira, status: "depreciada", sunset: "2099-01-01T00:00:00.000Z" },
        ...contrato.versoes.slice(1),
      ],
    });

    // 1. o emissor antigo continua aceito
    const r = resolveVersion(post({ [HEADER_VERSAO_CONTRATO]: primeira.versao }), simulado);
    assertEquals(r.ok, true, `${contrato.nome}: v${primeira.versao} depreciada recusou o emissor`);
    if (!r.ok) continue;
    const payload = PAYLOAD_MAIS_ANTIGO.get(contrato.nome);
    assertEquals(
      r.data.versao.schema.safeParse(payload).success,
      true,
      `${contrato.nome}: payload antigo deixou de passar depois de depreciar`,
    );

    // 2. e avisado
    const h = headersDeVersao(obterVersaoObrigatoria(simulado, primeira.versao));
    assertEquals(h["Deprecation"], "true", `${contrato.nome}: sem Deprecation`);
    assertEquals(h["Sunset"], "Thu, 01 Jan 2099 00:00:00 GMT", `${contrato.nome}: Sunset fora da RFC 8594`);
    assertEquals(h["Link"].includes('rel="deprecation"'), true, `${contrato.nome}: sem Link`);

    // 3. o padrao anda para a proxima ativa -- por isso a v1 real segue ativa em producao
    assertEquals(
      simulado.versaoPadrao,
      contrato.versoes[1].versao,
      `${contrato.nome}: padrao nao andou ao depreciar a mais antiga`,
    );
  }
});

Deno.test("todo contrato: versao inexistente e 400 UNSUPPORTED_VERSION em qualquer webhook", async () => {
  for (const contrato of CONTRATOS_WEBHOOK) {
    const r = resolveVersion(post({ [HEADER_VERSAO_CONTRATO]: "999" }), contrato);
    assertEquals(r.ok, false, `${contrato.nome}: aceitou versao 999`);
    if (r.ok) continue;
    assertEquals(r.resposta.status, 400, `${contrato.nome}: versao desconhecida nao deu 400`);
    const corpo = await r.resposta.json();
    assertEquals(corpo.code, "UNSUPPORTED_VERSION", `${contrato.nome}: code errado`);
  }
});

/**
 * Contrato de versao unica nao e descuido: cada um tem motivo escrito no proprio arquivo, e versao
 * inventada so para ter v2 e churn -- pelo registry, `upcast` de v1 para v2 tem de produzir algo
 * que a v2 aceite, e exigir campo NOVO (tracking_code, event_id) nao tem default seguro: o upcast
 * teria de inventar o dado. Lista congelada com o motivo de cada um.
 */
const UMA_VERSAO_SO: ReadonlyMap<string, string> = new Map([
  ["carrier-webhooks", "fechar `tracking_code` exige campo que o upcast teria de inventar"],
  ["stripe-webhook", "nenhum evento real foi aceito antes do contrato: nao ha emissor antigo"],
  ["webhook-handler", "fechar `event_id` exige id que o upcast teria de inventar"],
  ["webhook-replay", "corpo e so `event_id` uuid em `.strict()`: nao ha formato a corrigir"],
]);

Deno.test("todo contrato: versao unica so com motivo escrito", () => {
  const unicas = CONTRATOS_WEBHOOK.filter((c) => c.versoes.length === 1).map((c) => c.nome).sort();
  assertEquals(
    unicas,
    [...UMA_VERSAO_SO.keys()].sort(),
    `contrato de versao unica sem motivo em UMA_VERSAO_SO: ${unicas.join(", ")}`,
  );
  for (const [nome, motivo] of UMA_VERSAO_SO) {
    assertEquals(motivo.length > 25, true, `motivo curto demais para ${nome}`);
  }
});
