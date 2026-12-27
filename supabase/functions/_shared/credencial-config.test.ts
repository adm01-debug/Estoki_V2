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

const ERPS = [["sap", "SESSAO-GRAVADA"], ["totvs", "TOKEN-GRAVADO"]] as const;

/** Rede falsa: guarda para onde se tentou sair e se o segredo foi junto. */
async function sondar(provedor: "sap" | "totvs", segredo: string, lista: string | null) {
  const saidas: string[] = [];
  let leuSegredo = false;
  const original = globalThis.fetch;
  // O handler do ERP aceita a chamada interna: o `Bearer interno` de `req` e a chave de servico daqui.
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "interno");
  Deno.env.set("SUPABASE_URL", "http://banco.teste.invalid");
  if (lista === null) Deno.env.delete("ERP_ALLOWED_HOSTS");
  else Deno.env.set("ERP_ALLOWED_HOSTS", lista);
  globalThis.fetch = ((entrada: string | URL | Request, init: RequestInit = {}) => {
    const h = JSON.stringify([...new Headers(init.headers).entries()]);
    saidas.push(`${new URL(String(entrada)).hostname} ${h.includes(segredo)}`);
    return Promise.resolve(Response.json({ value: [], items: [] }));
  }) as typeof fetch;
  try {
    const r = await testarCredencialSalva(req, base.id, {
      supabase: { from: () => ({ insert: () => Promise.resolve({ error: null }) }) },
      lerConfiguracao: () =>
        Promise.resolve({
          ...base,
          provedor,
          base_url: "https://erp.combinado.example",
          marketplace_id: null,
        }),
      lerSegredo: () => {
        leuSegredo = true;
        return Promise.resolve(segredo);
      },
    });
    return { r, saidas, leuSegredo };
  } finally {
    globalThis.fetch = original;
    Deno.env.delete("ERP_ALLOWED_HOSTS");
  }
}

for (const [provedor, segredo] of ERPS) {
  for (const lista of [null, "", " , ", "outro.example"]) {
    Deno.test(`${provedor}: lista ${JSON.stringify(lista)} nao le nem envia a credencial`, async () => {
      const { r, saidas, leuSegredo } = await sondar(provedor, segredo, lista);
      assert(r.ok === false);
      assertEquals(r.motivo, "endereco_nao_permitido");
      assertEquals(saidas, []);
      assertEquals(leuSegredo, false);
    });
  }

  Deno.test(`${provedor}: endereco da lista recebe a credencial`, async () => {
    const { saidas } = await sondar(provedor, segredo, "erp.combinado.example");
    assert(saidas.length > 0);
    assert(saidas.every((s) => s === "erp.combinado.example true"));
  });
}
