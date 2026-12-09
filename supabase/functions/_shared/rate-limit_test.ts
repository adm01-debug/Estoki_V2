import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { RateLimitPresets, rateLimit, rateLimitResponse } from "./rate-limit.ts";

// O `store` do limitador e global no modulo e NAO e reiniciado entre testes: cada teste usa uma
// `key` propria para nao herdar balde de outro.
const pedido = (ip: string) =>
  new Request("https://exemplo.test/x", { method: "POST", headers: { "x-real-ip": ip } });

Deno.test("preset ia barra a partir da 16a chamada no mesmo minuto", () => {
  const req = pedido("10.0.0.1");
  const resultados = [];
  for (let i = 0; i < 17; i++) {
    resultados.push(rateLimit(req, { key: "teste-ia-teto", ...RateLimitPresets.ia }).ok);
  }
  assertEquals(RateLimitPresets.ia.max, 15);
  assertEquals(
    resultados.filter((ok) => ok).length,
    15,
    "exatamente 15 passam; a 16a e a 17a sao barradas"
  );
  assertEquals(resultados[14], true, "a 15a ainda passa");
  assertEquals(resultados[15], false, "a 16a e barrada");
});

// Este e o ponto da mudanca em ai-assistant e scanner-ocr: o limitador identifica o cliente pelo
// IP, entao sem `scope` dois operadores atras do mesmo NAT dividem o balde -- um consome o teto do
// outro -- e o mesmo operador em dois IPs teria dois tetos.
Deno.test("scope separa usuarios que compartilham o mesmo IP", () => {
  const req = pedido("10.0.0.2");
  for (let i = 0; i < 15; i++) {
    rateLimit(req, { key: "teste-ia-scope", ...RateLimitPresets.ia, scope: "usuario-A" });
  }
  const aEstourado = rateLimit(req, {
    key: "teste-ia-scope",
    ...RateLimitPresets.ia,
    scope: "usuario-A",
  });
  const bPrimeira = rateLimit(req, {
    key: "teste-ia-scope",
    ...RateLimitPresets.ia,
    scope: "usuario-B",
  });
  assertEquals(aEstourado.ok, false, "o usuario que gastou o teto e barrado");
  assertEquals(bPrimeira.ok, true, "o outro usuario no MESMO IP segue liberado");
});

Deno.test("sem scope, o mesmo IP compartilha o balde", () => {
  const req = pedido("10.0.0.3");
  for (let i = 0; i < 15; i++) {
    rateLimit(req, { key: "teste-ia-sem-scope", ...RateLimitPresets.ia });
  }
  assertEquals(rateLimit(req, { key: "teste-ia-sem-scope", ...RateLimitPresets.ia }).ok, false);
});

Deno.test("IPs diferentes nao compartilham balde", () => {
  for (let i = 0; i < 15; i++) {
    rateLimit(pedido("10.0.0.4"), { key: "teste-ia-ips", ...RateLimitPresets.ia });
  }
  assertEquals(rateLimit(pedido("10.0.0.4"), { key: "teste-ia-ips", ...RateLimitPresets.ia }).ok, false);
  assertEquals(rateLimit(pedido("10.0.0.5"), { key: "teste-ia-ips", ...RateLimitPresets.ia }).ok, true);
});

Deno.test("a janela reabre depois de expirar", async () => {
  const req = pedido("10.0.0.6");
  const opts = { key: "teste-janela", max: 2, windowMs: 40 };
  assertEquals(rateLimit(req, opts).ok, true);
  assertEquals(rateLimit(req, opts).ok, true);
  assertEquals(rateLimit(req, opts).ok, false, "estourou dentro da janela");
  await new Promise((r) => setTimeout(r, 70));
  assertEquals(rateLimit(req, opts).ok, true, "janela nova libera de novo");
});

Deno.test("a recusa e 429 e diz quanto esperar", async () => {
  const req = pedido("10.0.0.7");
  const opts = { key: "teste-429", max: 1, windowMs: 60_000 };
  rateLimit(req, opts);
  const estourado = rateLimit(req, opts);
  assertEquals(estourado.ok, false);

  const res = rateLimitResponse(estourado, req);
  assertEquals(res.status, 429);
  assertEquals(res.headers.get("Retry-After"), String(estourado.retryAfterSec));
  assertEquals(res.headers.get("X-RateLimit-Remaining"), "0");

  const corpo = await res.json();
  assertEquals(corpo.error, "rate_limited");
  assertEquals(typeof corpo.retry_after_seconds, "number");
});

// --- Etapa E-040: teto de 256 KB e chave por source+ip ---------------------------------------

import {
  LIMITE_CORPO_WEBHOOK_BYTES,
  chaveWebhook,
  corpoExcedeLimite,
  corpoGrandeDemais,
  limiteDeCorpoExcedido,
  opcoesWebhook,
} from "./rate-limit.ts";

const comTamanho = (bytes: number) =>
  new Request("https://exemplo.test/webhook", {
    method: "POST",
    headers: { "content-length": String(bytes) },
  });

Deno.test("o teto de corpo do webhook e 256 KB, nao 1 MB", () => {
  assertEquals(LIMITE_CORPO_WEBHOOK_BYTES, 262_144);
});

Deno.test("chaveWebhook separa a cota por source e normaliza o nome", () => {
  assertEquals(chaveWebhook("stripe"), "webhook:stripe");
  assertEquals(chaveWebhook("Stripe"), "webhook:stripe", "maiuscula nao cria balde novo");
  assertEquals(chaveWebhook("  Correios Brasil "), "webhook:correios-brasil");
  assertEquals(chaveWebhook(""), "webhook:desconhecido");
});

Deno.test("source diferente nao consome a cota do outro", () => {
  const req = pedido("10.9.9.9");
  const presetMax = RateLimitPresets.webhook.max;
  // Esgota a cota de um source...
  for (let i = 0; i < presetMax; i++) rateLimit(req, opcoesWebhook("carrier-e040"));
  const carrierEstourado = rateLimit(req, opcoesWebhook("carrier-e040"));
  // ...e o outro continua liberado, no mesmo IP.
  const stripeLivre = rateLimit(req, opcoesWebhook("stripe-e040"));

  assertEquals(carrierEstourado.ok, false);
  assertEquals(stripeLivre.ok, true, "a cota e por source+ip, nao global");
  assertEquals(opcoesWebhook("stripe").max, presetMax);
});

Deno.test("limiteDeCorpoExcedido devolve 413 so acima do teto", async () => {
  assertEquals(limiteDeCorpoExcedido(comTamanho(1024)), null);
  assertEquals(
    limiteDeCorpoExcedido(comTamanho(LIMITE_CORPO_WEBHOOK_BYTES)),
    null,
    "exatamente no teto passa"
  );
  const res = limiteDeCorpoExcedido(comTamanho(LIMITE_CORPO_WEBHOOK_BYTES + 1));
  assertEquals(res?.status, 413);
  const corpo = await res!.json();
  assertEquals(corpo.success, false);
  assertEquals(corpo.code, "VALIDATION_ERROR");
  assertEquals(corpo.details?.content_length, ["262145"]);
});

Deno.test("content-length ausente ou invalido nao recusa aqui", () => {
  const semHeader = new Request("https://exemplo.test/webhook", { method: "POST" });
  assertEquals(limiteDeCorpoExcedido(semHeader), null, "a plataforma pode entregar em chunks");
  const lixo = new Request("https://exemplo.test/webhook", {
    method: "POST",
    headers: { "content-length": "nao-e-numero" },
  });
  assertEquals(limiteDeCorpoExcedido(lixo), null);
});

Deno.test("corpoExcedeLimite mede BYTES utf-8, nao caracteres", () => {
  // 100 caracteres de 3 bytes = 300 bytes: `.length` de string diria 100 e deixaria passar.
  const texto = "ç".repeat(100);
  assertEquals(texto.length, 100);
  assertEquals(corpoExcedeLimite(texto, 150), true, "200 bytes acima de um teto de 150");
  assertEquals(corpoExcedeLimite("abc", 150), false);
});

Deno.test("corpoGrandeDemais responde pelo envelope, nao com { error } solto", async () => {
  const res = corpoGrandeDemais(new Request("https://exemplo.test/webhook"));
  assertEquals(res.status, 413);
  const corpo = await res.json();
  assertEquals(corpo.success, false);
  assertEquals(corpo.details?.corpo, ["excede o limite de 262144 bytes"]);
  assertEquals(corpo.content_length, undefined, "sem content-length nao inventa o tamanho");
});
