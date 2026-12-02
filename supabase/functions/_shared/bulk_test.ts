// Handler compartilhado das funcoes `bulk-*` (supabase/functions/_shared/bulk.ts).
//
// Por que este teste existe: `bulk-delete` apaga ate 500 linhas de uma vez com
// `service_role` (BYPASSRLS). A guarda anterior era `exigirSessaoOuCron`, ou seja
// qualquer operador logado apagava. Agora e `exigirAdmin`. O que se fixa aqui e o
// unico comportamento observavel sem banco: sem sessao, o handler recusa ANTES de
// olhar o corpo — inclusive com corpo invalido, que de outra forma viraria 422.
import test from "node:test";
import assert from "node:assert/strict";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createBulkHandler } from "./bulk.ts";

const comAmbienteInacessivel = async (fn: () => Promise<void>) => {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  // Endereco que nunca resolve: a checagem de sessao falha sem tocar o Supabase real.
  Deno.env.set("SUPABASE_URL", "https://endereco.invalid");
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "segredo-de-teste");
  try {
    await fn();
  } finally {
    if (url === undefined) Deno.env.delete("SUPABASE_URL");
    else Deno.env.set("SUPABASE_URL", url);
    if (key === undefined) Deno.env.delete("SUPABASE_SERVICE_ROLE_KEY");
    else Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", key);
  }
};

const handler = createBulkHandler(z.object({ x: z.number() }), () =>
  Promise.resolve({ nunca: "deveria rodar" })
);

const post = (corpo: unknown, headers: Record<string, string> = {}) =>
  new Request("https://x/bulk-delete", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(corpo),
  });

test("OPTIONS continua respondendo o preflight sem passar pela guarda", async () => {
  const r = await handler(new Request("https://x/bulk-delete", { method: "OPTIONS" }));
  assert.equal(r.status, 200);
});

test("sem Authorization o handler bulk recusa com 401", async () => {
  await comAmbienteInacessivel(async () => {
    const r = await handler(post({ x: 1 }));
    assert.equal(r.status, 401);
    assert.equal((await r.json()).code, "UNAUTHORIZED");
  });
});

test("a guarda roda ANTES da validacao: corpo invalido sem sessao da 401, nao 422", async () => {
  await comAmbienteInacessivel(async () => {
    const r = await handler(post({ x: "nao e numero" }));
    assert.equal(r.status, 401, "422 aqui significaria que o corpo foi lido sem autorizar");
  });
});

test("a chave publica do site como Bearer nao passa", async () => {
  await comAmbienteInacessivel(async () => {
    const r = await handler(
      post({ x: 1 }, { Authorization: "Bearer sb_publishable_lBoxcGwOv0lccSjiahKbng" })
    );
    assert.equal(r.status, 401);
  });
});

test("o handler nao executa o callback de negocio quando recusa", async () => {
  await comAmbienteInacessivel(async () => {
    let rodou = false;
    const h = createBulkHandler(z.object({ x: z.number() }), () => {
      rodou = true;
      return Promise.resolve({});
    });
    await h(post({ x: 1 }));
    assert.equal(rodou, false);
  });
});
