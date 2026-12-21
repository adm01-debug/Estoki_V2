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
