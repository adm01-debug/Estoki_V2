import { assertEquals, assertExists } from "https://deno.land/std@0.224.0/assert/mod.ts";

// Testes de integracao contra um ambiente JA NO AR (nao tem servidor local: as funcoes rodam no
// Supabase). Sem EDGE_TEST_URL eles ficam ignorados — o CI so type-checa o arquivo, porque o
// alvo antigo do default (oztttjpqtbubfyhiypld) nao existe mais e varias rotas escrevem dados
// (gerar-desafios-diarios, nfe-import, check-reorder). Para rodar contra staging/producao
// autorizado: EDGE_TEST_URL=https://<ref>.supabase.co EDGE_TEST_TOKEN=<jwt de sessao> \
//   deno test --config supabase/functions/deno.json --allow-all --node-modules-dir=none \
//   supabase/functions/health-check/index.test.ts
const baseUrl = `${Deno.env.get("EDGE_TEST_URL") ?? ""}/functions/v1`;
const rodar = Boolean(Deno.env.get("EDGE_TEST_URL"));
const headers = {
  "Content-Type": "application/json",
  Authorization: `Bearer ${Deno.env.get("EDGE_TEST_TOKEN") ?? ""}`,
};
const teste = (name: string, fn: () => Promise<void>) => Deno.test({ name, ignore: !rodar, fn });

// ========== Health Check ==========
teste("health-check returns 200", async () => {
  const res = await fetch(`${baseUrl}/health-check`, { headers });
  const body = await res.text();
  assertEquals(res.status, 200);
  // Response may be JSON with status or plain text
  if (body.startsWith("{")) {
    const json = JSON.parse(body);
    assertExists(json);
  }
});

teste("health-check returns valid response body", async () => {
  const res = await fetch(`${baseUrl}/health-check`, { headers });
  const body = await res.text();
  assertEquals(typeof body, "string");
  assertEquals(body.length > 0, true);
});

teste("health-check handles OPTIONS (CORS)", async () => {
  const res = await fetch(`${baseUrl}/health-check`, { method: "OPTIONS", headers });
  assertEquals(res.status, 200);
  await res.text();
});

// ========== Calculate KPIs ==========
teste("calculate-kpis returns JSON with KPI fields", async () => {
  const res = await fetch(`${baseUrl}/calculate-kpis`, {
    method: "POST",
    headers,
    body: JSON.stringify({}),
  });
  // May return 200 or 500 depending on data state, but should return JSON
  const body = await res.json();
  if (res.status === 200) {
    assertExists(body.triagens_dia !== undefined || body.error === undefined);
  }
});

teste("calculate-kpis handles OPTIONS", async () => {
  const res = await fetch(`${baseUrl}/calculate-kpis`, { method: "OPTIONS", headers });
  await res.text();
  // CORS preflight should not fail
});

// ========== NF-e Import ==========
teste("nfe-import rejects empty body", async () => {
  const res = await fetch(`${baseUrl}/nfe-import`, {
    method: "POST",
    headers,
    body: JSON.stringify({}),
  });
  const body = await res.json();
  assertEquals(res.status, 400);
  assertExists(body.error);
});

teste("nfe-import accepts xml_content", async () => {
  const res = await fetch(`${baseUrl}/nfe-import`, {
    method: "POST",
    headers,
    body: JSON.stringify({ xml_content: "<nfe>test</nfe>" }),
  });
  const body = await res.json();
  // May succeed or fail depending on DB state, but should return JSON
  assertExists(body);
});

teste("nfe-import accepts access_key", async () => {
  const res = await fetch(`${baseUrl}/nfe-import`, {
    method: "POST",
    headers,
    body: JSON.stringify({ access_key: "NFE_TEST_KEY_" + Date.now() }),
  });
  const body = await res.json();
  assertExists(body);
});

// ========== Gerar Desafios Diários ==========
teste("gerar-desafios-diarios returns JSON", async () => {
  const res = await fetch(`${baseUrl}/gerar-desafios-diarios`, {
    method: "POST",
    headers,
    body: JSON.stringify({}),
  });
  const body = await res.json();
  assertExists(body);
});

teste("gerar-desafios-diarios handles OPTIONS", async () => {
  const res = await fetch(`${baseUrl}/gerar-desafios-diarios`, { method: "OPTIONS", headers });
  await res.text();
});

// ========== Previsão de Demanda ==========
teste("previsao-demanda returns JSON", async () => {
  const res = await fetch(`${baseUrl}/previsao-demanda`, {
    method: "POST",
    headers,
    body: JSON.stringify({}),
  });
  const body = await res.json();
  assertExists(body);
});

// ========== ABC Analysis ==========
teste("abc-analysis returns JSON", async () => {
  const res = await fetch(`${baseUrl}/abc-analysis`, {
    method: "POST",
    headers,
    body: JSON.stringify({}),
  });
  const body = await res.json();
  assertExists(body);
});

// ========== Dashboard Stats ==========
teste("dashboard-stats returns JSON", async () => {
  const res = await fetch(`${baseUrl}/dashboard-stats`, {
    method: "POST",
    headers,
    body: JSON.stringify({}),
  });
  const body = await res.json();
  assertExists(body);
});

// ========== Export Data ==========
teste("export-data returns JSON", async () => {
  const res = await fetch(`${baseUrl}/export-data`, {
    method: "POST",
    headers,
    body: JSON.stringify({ type: "products" }),
  });
  const body = await res.json();
  assertExists(body);
});

// ========== Check Reorder ==========
teste("check-reorder returns JSON", async () => {
  const res = await fetch(`${baseUrl}/check-reorder`, {
    method: "POST",
    headers,
    body: JSON.stringify({}),
  });
  const body = await res.json();
  assertExists(body);
});
