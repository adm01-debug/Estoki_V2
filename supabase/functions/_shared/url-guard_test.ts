// Testes da guarda de SSRF de base_url e da presenca de `config` em IntegrationActionSchema.
// Executa via `deno test supabase/functions/_shared/url-guard_test.ts`.

import { assertEquals, assertThrows } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { assertExternalHttpsUrl } from "./url-guard.ts";
import { IntegrationActionSchema } from "./schemas.ts";

Deno.test("assertExternalHttpsUrl: aceita https publico", () => {
  const u = assertExternalHttpsUrl("https://sap.cliente.com.br/b1s/v1");
  assertEquals(u.hostname, "sap.cliente.com.br");
});

Deno.test("assertExternalHttpsUrl: recusa host e protocolo interno", () => {
  const recusados = [
    "http://sap.cliente.com.br", // sem TLS
    "https://169.254.169.254/latest/meta-data/", // metadata de nuvem
    "https://10.0.0.5/b1s/v1",
    "https://192.168.0.10/b1s/v1",
    "https://172.16.4.9/b1s/v1",
    "https://100.64.3.1/b1s/v1",
    "https://127.0.0.1:50000/b1s/v1",
    "https://localhost:50000/b1s/v1",
    "https://metadata.google.internal/",
    "nao-e-url",
  ];
  for (const raw of recusados) {
    assertThrows(() => assertExternalHttpsUrl(raw), Error, "base_url nao permitida");
  }
});

Deno.test("assertExternalHttpsUrl: ERP_ALLOWED_HOSTS limita o host", () => {
  Deno.env.set("ERP_ALLOWED_HOSTS", "sap.cliente.com.br, totvs.cliente.com.br");
  try {
    assertEquals(assertExternalHttpsUrl("https://sap.cliente.com.br").hostname, "sap.cliente.com.br");
    assertThrows(
      () => assertExternalHttpsUrl("https://outro.exemplo.com"),
      Error,
      "base_url nao permitida"
    );
  } finally {
    Deno.env.delete("ERP_ALLOWED_HOSTS");
  }
});

Deno.test("IntegrationActionSchema: mantem config.base_url em vez de descartar", () => {
  const parsed = IntegrationActionSchema.parse({
    action: "get_items",
    config: { base_url: "https://sap.cliente.com.br", session_id: "abc" },
    data: { limit: 1 },
  });
  assertEquals(parsed.config?.base_url, "https://sap.cliente.com.br");
  assertEquals(parsed.config?.session_id, "abc");
});
