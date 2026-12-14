import { assert, assertEquals, assertFalse, assertRejects } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { fakeSupabase } from "./testing/contract.ts";
import {
  HEADER_ASSINATURA,
  HEADER_TIMESTAMP,
  SegredoAusente,
  assinarHmacSha256,
  assinaturaRecusada,
  comparacaoConstante,
  exigirSegredo,
  mensagemAssinada,
  registrarEventoOuDuplicado,
  semSegredoConfigurado,
  verificarHmacSha256,
  FalhaEventoWebhook,
  type ClienteEventos,
  falhaPersistencia,
  markProcessed,
  recordEvent,
} from "./webhooks.ts";

const SEGREDO = "segredo-de-teste-nao-usado-em-producao";
const CORPO = JSON.stringify({ event: "pedido.criado", data: { id: "p-1" } });
const AGORA = 1_764_000_000;

async function pedidoAssinado(
  over: { corpo?: string; timestamp?: string; assinatura?: string; segredo?: string } = {}
) {
  const corpo = over.corpo ?? CORPO;
  const timestamp = over.timestamp ?? String(AGORA);
  const assinatura =
    over.assinatura ?? (await assinarHmacSha256(mensagemAssinada(timestamp, corpo), over.segredo ?? SEGREDO));
  const headers = new Headers({ "content-type": "application/json" });
  if (assinatura !== "") headers.set(HEADER_ASSINATURA, assinatura);
  if (timestamp !== "") headers.set(HEADER_TIMESTAMP, timestamp);
  return { req: new Request("https://exemplo.test/webhook", { method: "POST", headers, body: corpo }), corpo };
}

// --- exigirSegredo: o estado "sem segredo" tem de RECUSAR, nao liberar -----------------------
// O codigo antigo fazia `if (webhookSecret && provided !== webhookSecret)`: sem a env, nao havia
// autenticacao nenhuma. Estes dois testes sao o contrato oposto.
Deno.test("exigirSegredo lanca quando a env nao existe", () => {
  const nome = "SEGREDO_QUE_NAO_EXISTE_NESTE_TESTE";
  Deno.env.delete(nome);
  let lancou: unknown;
  try {
    exigirSegredo(nome);
  } catch (e) {
    lancou = e;
  }
  assert(lancou instanceof SegredoAusente, "ausencia de segredo e erro, nao liberacao");
  assertEquals((lancou as SegredoAusente).nomeEnv, nome);
});

Deno.test("exigirSegredo trata string vazia e espaco como ausente", () => {
  const nome = "SEGREDO_VAZIO_TESTE";
  for (const valor of ["", "   "]) {
    Deno.env.set(nome, valor);
    let lancou = false;
    try {
      exigirSegredo(nome);
    } catch {
      lancou = true;
    }
    assert(lancou, `"${valor}" nao pode valer como segredo configurado`);
  }
  Deno.env.set(nome, "valor-real");
  assertEquals(exigirSegredo(nome), "valor-real");
  Deno.env.delete(nome);
});

Deno.test("segredo ausente responde 503 e nomeia a variavel, nunca o valor", async () => {
  const res = semSegredoConfigurado(new Request("https://exemplo.test/x"), new SegredoAusente("WEBHOOK_SECRET"));
  assertEquals(res.status, 503);
  const corpo = await res.json();
  assertEquals(corpo.success, false);
  assertEquals(corpo.details?.variavel_ausente, "WEBHOOK_SECRET");
});

// --- comparacao em tempo constante -----------------------------------------------------------
Deno.test("comparacaoConstante compara valor, nao prefixo", () => {
  assert(comparacaoConstante("abc123", "abc123"));
  assertFalse(comparacaoConstante("abc123", "abc124"), "difere no ultimo byte");
  assertFalse(comparacaoConstante("abc123", "zbc123"), "difere no primeiro byte");
  assertFalse(comparacaoConstante("abc", "abc123"), "comprimento diferente");
  assertFalse(comparacaoConstante("", "x"));
  assert(comparacaoConstante("", ""));
});

// --- os 5 casos exigidos pela etapa E-029 ----------------------------------------------------
Deno.test("assinatura valida passa", async () => {
  const { req, corpo } = await pedidoAssinado();
  const r = await verificarHmacSha256(req, corpo, SEGREDO, { agoraSegundos: AGORA });
  assertEquals(r.ok, true);
});

Deno.test("assinatura invalida recusa", async () => {
  const { req, corpo } = await pedidoAssinado({ assinatura: "0".repeat(64) });
  const r = await verificarHmacSha256(req, corpo, SEGREDO, { agoraSegundos: AGORA });
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.motivo, "invalida");
});

Deno.test("assinatura de OUTRO segredo recusa", async () => {
  const { req, corpo } = await pedidoAssinado({ segredo: "segredo-do-atacante" });
  const r = await verificarHmacSha256(req, corpo, SEGREDO, { agoraSegundos: AGORA });
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.motivo, "invalida");
});

Deno.test("assinatura ausente recusa", async () => {
  const { req, corpo } = await pedidoAssinado({ assinatura: "" });
  const r = await verificarHmacSha256(req, corpo, SEGREDO, { agoraSegundos: AGORA });
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.motivo, "ausente");
});

Deno.test("assinatura expirada recusa (anti-replay)", async () => {
  // Assinatura legitima, mas de 10 min atras: reenviar a requisicao antiga nao funciona.
  const { req, corpo } = await pedidoAssinado({ timestamp: String(AGORA - 600) });
  const r = await verificarHmacSha256(req, corpo, SEGREDO, { agoraSegundos: AGORA });
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.motivo, "expirada");
});

Deno.test("timestamp no futuro alem da tolerancia tambem recusa", async () => {
  const { req, corpo } = await pedidoAssinado({ timestamp: String(AGORA + 600) });
  const r = await verificarHmacSha256(req, corpo, SEGREDO, { agoraSegundos: AGORA });
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.motivo, "expirada");
});

Deno.test("timestamp ausente ou nao numerico recusa", async () => {
  const semTs = await pedidoAssinado({ timestamp: "" });
  const r1 = await verificarHmacSha256(semTs.req, semTs.corpo, SEGREDO, { agoraSegundos: AGORA });
  assertEquals(r1.ok, false);
  if (!r1.ok) assertEquals(r1.motivo, "timestamp_ausente");

  const tsRuim = await pedidoAssinado({ timestamp: "ontem" });
  const r2 = await verificarHmacSha256(tsRuim.req, tsRuim.corpo, SEGREDO, { agoraSegundos: AGORA });
  assertEquals(r2.ok, false);
  if (!r2.ok) assertEquals(r2.motivo, "timestamp_invalido");
});

// --- a assinatura cobre o corpo, nao so o timestamp ------------------------------------------
Deno.test("corpo trocado depois de assinar recusa", async () => {
  const { req } = await pedidoAssinado();
  const adulterado = JSON.stringify({ event: "pedido.criado", data: { id: "p-999" } });
  const r = await verificarHmacSha256(req, adulterado, SEGREDO, { agoraSegundos: AGORA });
  assertEquals(r.ok, false);
  if (!r.ok) assertEquals(r.motivo, "invalida");
});

Deno.test("mesmo timestamp com corpo diferente gera assinatura diferente", async () => {
  const a = await assinarHmacSha256(mensagemAssinada(String(AGORA), '{"a":1}'), SEGREDO);
  const b = await assinarHmacSha256(mensagemAssinada(String(AGORA), '{"a":2}'), SEGREDO);
  assertFalse(comparacaoConstante(a, b));
  assertEquals(a.length, 64, "HMAC-SHA256 em hex tem 64 caracteres");
});

Deno.test("prefixo estilo sha256= e aceito quando declarado", async () => {
  const timestamp = String(AGORA);
  const hex = await assinarHmacSha256(mensagemAssinada(timestamp, CORPO), SEGREDO);
  const req = new Request("https://exemplo.test/webhook", {
    method: "POST",
    headers: { [HEADER_ASSINATURA]: `sha256=${hex.toUpperCase()}`, [HEADER_TIMESTAMP]: timestamp },
    body: CORPO,
  });
  const r = await verificarHmacSha256(req, CORPO, SEGREDO, { agoraSegundos: AGORA, prefixo: "sha256=" });
  assertEquals(r.ok, true, "maiusculas e prefixo declarado nao invalidam");
});

Deno.test("recusa responde 401 com o motivo, sem o detalhe", async () => {
  const res = assinaturaRecusada(new Request("https://exemplo.test/x"), {
    motivo: "invalida",
    detalhe: "assinatura não corresponde ao corpo",
  });
  assertEquals(res.status, 401);
  const corpo = await res.json();
  assertEquals(corpo.success, false);
  assertEquals(corpo.code, "UNAUTHORIZED");
  assertEquals(corpo.details?.motivo, "invalida");
  assertFalse(
    JSON.stringify(corpo).includes("não corresponde ao corpo"),
    "o detalhe fica no log, nao na resposta"
  );
});

Deno.test("registrarEventoOuDuplicado: insere e devolve duplicado=false quando o insert passa", async () => {
  const { client, calls } = fakeSupabase({
    webhook_events: { data: { id: "evt-1" }, error: null },
  });
  const r = await registrarEventoOuDuplicado(client, {
    source: "webhook-handler",
    externalId: "ext-1",
    eventType: "pedido.criado",
    payload: { id: "p-1" },
  });
  assertEquals(r, { duplicado: false, id: "evt-1" });
  assertEquals(calls[0]?.tabela, "webhook_events");
  assertEquals(calls[0]?.op, "insert");
});

Deno.test("registrarEventoOuDuplicado: 23505 (UNIQUE source+external_id) vira duplicado=true", async () => {
  const { client } = fakeSupabase({
    webhook_events: { data: null, error: { code: "23505", message: "duplicate key" } },
  });
  const r = await registrarEventoOuDuplicado(client, {
    source: "webhook-handler",
    externalId: "ext-1",
    eventType: "pedido.criado",
    payload: {},
  });
  assertEquals(r, { duplicado: true, id: null });
});

Deno.test("registrarEventoOuDuplicado: outro erro do banco propaga (nao vira duplicado silencioso)", async () => {
  const { client } = fakeSupabase({
    webhook_events: { data: null, error: { code: "42501", message: "permission denied" } },
  });
  await assertRejects(() =>
    registrarEventoOuDuplicado(client, {
      source: "webhook-handler",
      externalId: "ext-1",
      eventType: "pedido.criado",
      payload: {},
    })
  );
});

const ID_1 = "11111111-1111-4111-8111-111111111111";
const ID_2 = "22222222-2222-4222-8222-222222222222";

/** Cliente com fila de respostas por rpc, para o caso de duas chamadas seguidas. */
function filaRpc(respostas: Array<{ data: unknown; error: { message: string } | null }>) {
  const chamadas: Array<{ nome: string; args?: Record<string, unknown> }> = [];
  const cliente: ClienteEventos = {
    rpc(nome, args) {
      chamadas.push({ nome, args });
      const proxima = respostas.shift() ?? { data: null, error: null };
      return Promise.resolve(proxima);
    },
  };
  return { cliente, chamadas };
}

Deno.test("recordEvent insere e devolve o id com duplicado=false", async () => {
  const fake = fakeSupabase({
    "rpc:webhook_event_registrar": { data: { id: ID_1, duplicado: false }, error: null },
  });
  const r = await recordEvent(fake.client, {
    source: "stripe",
    externalId: "evt_1",
    eventType: "payment_intent.succeeded",
    payload: { a: 1 },
    signatureValid: true,
  });
  assertEquals(r, { id: ID_1, duplicado: false });

  // Os argumentos vao com os nomes que a funcao do banco espera, e `version` cai no default.
  const chamada = fake.calls.find((c) => c.tabela === "rpc:webhook_event_registrar");
  assert(chamada, "recordEvent tem de chamar a rpc webhook_event_registrar");
  const args = chamada.args[0] as Record<string, unknown>;
  assertEquals(args.p_source, "stripe");
  assertEquals(args.p_external_id, "evt_1");
  assertEquals(args.p_version, "v1");
  assertEquals(args.p_signature_valid, true);
});

Deno.test("recordEvent detecta duplicado e devolve o id da linha ORIGINAL, sem erro", async () => {
  // Mesma rpc, duas respostas: a 1a insere (id novo), a 2a e o replay (mesmo id, duplicado).
  const { cliente, chamadas } = filaRpc([
    { data: { id: ID_1, duplicado: false }, error: null },
    { data: { id: ID_1, duplicado: true }, error: null },
  ]);
  const entrada = { source: "stripe", externalId: "evt_1", payload: { a: 1 } };

  const primeira = await recordEvent(cliente, entrada);
  const replay = await recordEvent(cliente, { ...entrada, payload: { a: 999 } });

  assertEquals(primeira, { id: ID_1, duplicado: false });
  assertEquals(replay, { id: ID_1, duplicado: true }, "replay devolve o id original, nao erro");
  assertEquals(chamadas.length, 2);
});

Deno.test("external_id nulo nao colide: dois eventos sem id da MESMA origem entram", async () => {
  // Nulos sao DISTINTOS no UNIQUE(source, external_id) — por isso o banco nunca reporta
  // duplicado aqui, e as duas linhas nascem com ids diferentes.
  const { cliente } = filaRpc([
    { data: { id: ID_1, duplicado: false }, error: null },
    { data: { id: ID_2, duplicado: false }, error: null },
  ]);
  const a = await recordEvent(cliente, { source: "generico", payload: { n: 1 } });
  const b = await recordEvent(cliente, { source: "generico", externalId: null, payload: { n: 2 } });

  assertEquals(a.duplicado, false);
  assertEquals(b.duplicado, false);
  assertFalse(a.id === b.id, "sem external_id, cada evento e uma linha nova");
});

Deno.test("recordEvent passa external_id null quando a origem nao manda", async () => {
  const fake = fakeSupabase({
    "rpc:webhook_event_registrar": { data: { id: ID_1, duplicado: false }, error: null },
  });
  await recordEvent(fake.client, { source: "generico", payload: {} });
  const args = fake.calls.find((c) => c.tabela === "rpc:webhook_event_registrar")!
    .args[0] as Record<string, unknown>;
  assertEquals(args.p_external_id, null, "undefined viraria 'nao enviado' no PostgREST");
  assertEquals(args.p_signature_valid, null);
});

Deno.test("recordEvent lanca FalhaEventoWebhook quando o banco recusa", async () => {
  const { cliente } = filaRpc([{ data: null, error: { message: "permission denied" } }]);
  const e = await assertRejects(
    () => recordEvent(cliente, { source: "stripe", payload: {} }),
    FalhaEventoWebhook
  );
  assertEquals(e.operacao, "registrar");
  assertFalse(e.message.includes("payload"), "a mensagem nao carrega o corpo do evento");
});

Deno.test("recordEvent lanca quando a rpc devolve sucesso sem id", async () => {
  // Aceitar sem id faria o chamador responder 200 por um evento que nao existe na tabela.
  const { cliente } = filaRpc([{ data: { duplicado: false }, error: null }]);
  await assertRejects(
    () => recordEvent(cliente, { source: "stripe", payload: {} }),
    FalhaEventoWebhook
  );
});

Deno.test("markProcessed marca processado e devolve tentativas incrementadas", async () => {
  const fake = fakeSupabase({
    "rpc:webhook_event_marcar_processado": {
      data: { id: ID_1, encontrado: true, status: "processado", tentativas: 1 },
      error: null,
    },
  });
  const r = await markProcessed(fake.client, ID_1, { status: "processado" });
  assertEquals(r, { id: ID_1, encontrado: true, status: "processado", tentativas: 1 });

  const args = fake.calls.find((c) => c.tabela === "rpc:webhook_event_marcar_processado")!
    .args[0] as Record<string, unknown>;
  assertEquals(args.p_id, ID_1);
  assertEquals(args.p_status, "processado");
  assertEquals(args.p_erro, null, "sem erro vai null, nao undefined");
});

Deno.test("markProcessed marca erro com a mensagem e tentativas crescendo", async () => {
  const { cliente, chamadas } = filaRpc([
    { data: { id: ID_1, encontrado: true, status: "erro", tentativas: 1 }, error: null },
    { data: { id: ID_1, encontrado: true, status: "erro", tentativas: 2 }, error: null },
  ]);
  const primeira = await markProcessed(cliente, ID_1, {
    status: "erro",
    erro: "transportadora devolveu 500",
  });
  const segunda = await markProcessed(cliente, ID_1, { status: "erro", erro: "falhou de novo" });

  assertEquals(primeira.status, "erro");
  assertEquals(primeira.tentativas, 1);
  assertEquals(segunda.tentativas, 2, "tentativas so cresce; o incremento e do banco");
  assertEquals(
    (chamadas[0].args as Record<string, unknown>).p_erro,
    "transportadora devolveu 500"
  );
});

Deno.test("markProcessed com id inexistente devolve encontrado=false, sem lancar", async () => {
  const { cliente } = filaRpc([{ data: { id: null, encontrado: false }, error: null }]);
  const r = await markProcessed(cliente, ID_2, { status: "ignorado" });
  assertEquals(r, { id: null, encontrado: false });
});

Deno.test("markProcessed lanca FalhaEventoWebhook quando o banco recusa", async () => {
  const { cliente } = filaRpc([{ data: null, error: { message: "deadlock detected" } }]);
  const e = await assertRejects(
    () => markProcessed(cliente, ID_1, { status: "processado" }),
    FalhaEventoWebhook
  );
  assertEquals(e.operacao, "marcar");
});

Deno.test("falhaPersistencia responde 503 sem vazar a causa do banco", async () => {
  const res = falhaPersistencia(
    new Request("https://exemplo.test/webhook"),
    new FalhaEventoWebhook("registrar", "permission denied for table webhook_events")
  );
  assertEquals(res.status, 503);
  const corpo = await res.json();
  assertEquals(corpo.success, false);
  assertEquals(corpo.code, "DEPENDENCY_ERROR");
  assertEquals(corpo.details?.operacao, "registrar");
  assertFalse(
    JSON.stringify(corpo).includes("permission denied"),
    "a mensagem do Postgres fica no log, nao na resposta"
  );
});
