/**
 * F081 — "Testar conexão" com a credencial salva.
 *
 * O que este teste protege: o admin nao precisa redigitar o token para provar que a integracao
 * funciona, e a edge `integration-credenciais` nunca devolve o segredo para o navegador.
 */
import { assert, assertEquals } from "jsr:@std/assert@1";

import { ACAO_SONDA, montarCorpoDoProvedor, testarCredencialSalva } from "./credencial-config.ts";

const req = new Request("https://exemplo/functions/v1/integration-credenciais", {
  method: "POST",
  headers: { Authorization: "Bearer interno" },
});

const base = { id: "11111111-1111-1111-1111-111111111111", ativo: true };

Deno.test("SAP recebe o token como session_id e a base_url da configuracao", () => {
  const corpo = montarCorpoDoProvedor(
    { ...base, provedor: "sap", base_url: "https://erp.local/b1s/v1", marketplace_id: null },
    "B1SESSION-abc",
  );
  assertEquals(corpo.action, ACAO_SONDA.sap);
  assertEquals(corpo.config, { base_url: "https://erp.local/b1s/v1", session_id: "B1SESSION-abc" });
});

Deno.test("TOTVS manda token; Rappi manda api_key; Amazon manda marketplace_id", () => {
  const totvs = montarCorpoDoProvedor(
    { ...base, provedor: "totvs", base_url: "https://protheus.local", marketplace_id: null },
    "tok",
  );
  assertEquals(totvs.config, { base_url: "https://protheus.local", token: "tok" });

  const rappi = montarCorpoDoProvedor(
    { ...base, provedor: "rappi", base_url: null, marketplace_id: null },
    "key-1",
  );
  assertEquals(rappi.credentials, { api_key: "key-1" });

  const amazon = montarCorpoDoProvedor(
    { ...base, provedor: "amazon", base_url: null, marketplace_id: "A2Q3Y263D00KHC" },
    "at-1",
  );
  assertEquals(amazon.marketplace_id, "A2Q3Y263D00KHC");
  assertEquals(amazon.credentials, { access_token: "at-1" });
});

Deno.test("configuracao inativa ou sem segredo nao chama o terceiro", async () => {
  let chamou = false;
  const deps = {
    supabase: {},
    lerConfiguracao: async () => ({
      ...base,
      provedor: "ifood" as const,
      base_url: null,
      marketplace_id: null,
      ativo: false,
    }),
    lerSegredo: async () => {
      chamou = true;
      return "x";
    },
  };
  const r = await testarCredencialSalva(req, base.id, deps);
  assert(r.ok === false);
  assertEquals(r.motivo, "configuracao_inativa");
  assertEquals(chamou, false);

  const semSegredo = {
    ...deps,
    lerConfiguracao: async () => ({
      ...base,
      provedor: "ifood" as const,
      base_url: null,
      marketplace_id: null,
    }),
    lerSegredo: async () => null,
  };
  const r2 = await testarCredencialSalva(req, base.id, semSegredo);
  assert(r2.ok === false);
  assertEquals(r2.motivo, "credencial_ausente");
});

Deno.test("ERP sem base_url e recusado antes de sair para a rede", async () => {
  const r = await testarCredencialSalva(req, base.id, {
    supabase: {},
    lerConfiguracao: async () => ({
      ...base,
      provedor: "sap" as const,
      base_url: null,
      marketplace_id: null,
    }),
    lerSegredo: async () => "sessao",
  });
  assert(r.ok === false);
  assertEquals(r.motivo, "base_url_ausente");
});

Deno.test("configuracao inexistente devolve 404", async () => {
  const r = await testarCredencialSalva(req, base.id, {
    supabase: {},
    lerConfiguracao: async () => null,
    lerSegredo: async () => null,
  });
  assert(r.ok === false);
  assertEquals(r.status, 404);
});
