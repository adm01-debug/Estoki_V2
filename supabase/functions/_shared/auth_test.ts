// Guarda de sessao das Edge Functions (supabase/functions/_shared/auth.ts).
// A chave publica do site (`sb_publishable_*`) chega como Bearer sem usuario:
// por isso a unica prova de "pode seguir" e uma sessao real ou o service role.
// Estes testes fixam a leitura do header, que e o que separa as duas coisas.
import test from "node:test";
import assert from "node:assert/strict";
import {
  exigirAdmin,
  exigirPapel,
  exigirSessao,
  exigirSupervisao,
  type Papel,
  papelSuficiente,
  tokenDoBearer,
  veioDoInterno,
} from "./auth.ts";

const req = (headers: Record<string, string> = {}) => new Request("https://x/f", { headers });

const comAmbiente = async (valor: string | undefined, fn: () => Promise<void>) => {
  const antes = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const antesUrl = Deno.env.get("SUPABASE_URL");
  // URL que nunca resolve: a checagem de sessao falha sem tocar no Supabase real.
  Deno.env.set("SUPABASE_URL", "https://endereco.invalid");
  if (valor === undefined) Deno.env.delete("SUPABASE_SERVICE_ROLE_KEY");
  else Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", valor);
  try {
    await fn();
  } finally {
    if (antes === undefined) Deno.env.delete("SUPABASE_SERVICE_ROLE_KEY");
    else Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", antes);
    if (antesUrl === undefined) Deno.env.delete("SUPABASE_URL");
    else Deno.env.set("SUPABASE_URL", antesUrl);
  }
};

test("sem header Authorization nao ha token", () => {
  assert.equal(tokenDoBearer(req()), null);
  assert.equal(veioDoInterno(req()), false);
});

test("Bearer com espaco extra e case variado ainda e lido", () => {
  assert.equal(tokenDoBearer(req({ authorization: "bearer  abc.def  " })), "abc.def");
});

test("outro esquema (Basic) nao vira token", () => {
  assert.equal(tokenDoBearer(req({ Authorization: "Basic YWJj" })), null);
});

test("token igual ao service role e chamada interna", async () => {
  await comAmbiente("segredo-interno", async () => {
    assert.equal(veioDoInterno(req({ Authorization: "Bearer segredo-interno" })), true);
    assert.equal(veioDoInterno(req({ Authorization: "Bearer outro" })), false);
  });
});

test("sem service role no ambiente nada e chamada interna", async () => {
  await comAmbiente(undefined, async () => {
    assert.equal(veioDoInterno(req({ Authorization: "Bearer qualquer" })), false);
  });
});

test("chave publica do site (nao e JWT) nao passa pela guarda", async () => {
  await comAmbiente("segredo-interno", async () => {
    const recusa = await exigirSessao(
      req({ Authorization: "Bearer sb_publishable_lBoxcGwOv0lccSjiahKbng" })
    );
    assert.notEqual(recusa, null);
    assert.equal(recusa?.status, 401);
    assert.deepEqual(await recusa?.json(), { error: "sessao obrigatoria" });
  });
});

test("sem Authorization nenhum, a guarda recusa com 401", async () => {
  const recusa = await exigirSessao(req());
  assert.equal(recusa?.status, 401);
});
/* --- Guarda de papel ----------------------------------------------------- */
//
// A decisao de papel so e alcancavel quando ha sessao. Para exercitar 403 e 503
// sem tocar na rede, os dois pontos de I/O entram por injecao (`seams`):
// `resolverUsuario` (quem esta logado) e `lerPapeis` (o que ele pode).

const comoUsuario = (userId: string) => () => Promise.resolve<string | null>(userId);
const comPapeis = (papeis: Papel[]) => () => Promise.resolve(papeis);
const leitorQuebrado = () => Promise.reject(new Error("banco fora"));

test("papelSuficiente: basta um papel do usuario estar entre os exigidos", () => {
  assert.equal(papelSuficiente(["operador", "admin"], ["admin"]), true);
  assert.equal(papelSuficiente(["supervisor"], ["admin", "supervisor"]), true);
  assert.equal(papelSuficiente(["operador"], ["admin", "supervisor"]), false);
  assert.equal(papelSuficiente([], ["admin"]), false, "sem papel nenhum nao passa");
});

test("chamada interna (service role) passa sem consultar papel", async () => {
  await comAmbiente("segredo-interno", async () => {
    let consultou = false;
    const aut = await exigirAdmin(req({ Authorization: "Bearer segredo-interno" }), {
      lerPapeis: () => {
        consultou = true;
        return Promise.resolve([]);
      },
    });
    assert.equal(aut instanceof Response, false);
    assert.equal(consultou, false, "chamada interna nao deve consultar user_roles");
    if (!(aut instanceof Response)) {
      assert.equal(aut.interno, true);
      assert.equal(aut.userId, null);
    }
  });
});

test("cron passa pela guarda de papel com o x-cron-secret", async () => {
  const antes = Deno.env.get("CRON_SECRET");
  Deno.env.set("CRON_SECRET", "segredo-do-cron");
  try {
    const aut = await exigirAdmin(req({ "x-cron-secret": "segredo-do-cron" }), {
      lerPapeis: comPapeis([]),
    });
    assert.equal(aut instanceof Response, false);
  } finally {
    if (antes === undefined) Deno.env.delete("CRON_SECRET");
    else Deno.env.set("CRON_SECRET", antes);
  }
});

test("sem sessao a guarda de papel recusa com 401 UNAUTHORIZED", async () => {
  const recusa = await exigirAdmin(req(), {
    resolverUsuario: () => Promise.resolve(null),
    lerPapeis: comPapeis(["admin"]),
  });
  assert.ok(recusa instanceof Response);
  assert.equal(recusa.status, 401);
  const corpo = await recusa.json();
  assert.equal(corpo.code, "UNAUTHORIZED");
  assert.equal(corpo.success, false);
});

test("operador logado recebe 403 FORBIDDEN dizendo o papel exigido", async () => {
  const recusa = await exigirAdmin(req(), {
    resolverUsuario: comoUsuario("u-1"),
    lerPapeis: comPapeis(["operador"]),
  });
  assert.ok(recusa instanceof Response);
  assert.equal(recusa.status, 403);
  const corpo = await recusa.json();
  assert.equal(corpo.code, "FORBIDDEN");
  assert.deepEqual(corpo.details, { papeis_exigidos: ["admin"] });
});

test("admin logado passa e recebe o proprio userId", async () => {
  const aut = await exigirAdmin(req(), {
    resolverUsuario: comoUsuario("u-admin"),
    lerPapeis: comPapeis(["admin"]),
  });
  assert.equal(aut instanceof Response, false);
  if (!(aut instanceof Response)) {
    assert.equal(aut.userId, "u-admin");
    assert.equal(aut.interno, false);
    assert.deepEqual(aut.papeis, ["admin"]);
  }
});

test("exigirSupervisao aceita supervisor e recusa operador", async () => {
  const ok = await exigirSupervisao(req(), {
    resolverUsuario: comoUsuario("u-sup"),
    lerPapeis: comPapeis(["supervisor"]),
  });
  assert.equal(ok instanceof Response, false);

  const recusa = await exigirSupervisao(req(), {
    resolverUsuario: comoUsuario("u-op"),
    lerPapeis: comPapeis(["operador"]),
  });
  assert.ok(recusa instanceof Response);
  assert.equal(recusa.status, 403);
  assert.deepEqual((await recusa.json()).details, {
    papeis_exigidos: ["admin", "supervisor"],
  });
});

test("falha ao ler o papel NAO libera: devolve 503 DEPENDENCY_ERROR", async () => {
  const recusa = await exigirPapel(req(), ["admin"], {
    resolverUsuario: comoUsuario("u-1"),
    lerPapeis: leitorQuebrado,
  });
  assert.ok(recusa instanceof Response);
  assert.equal(recusa.status, 503);
  assert.equal((await recusa.json()).code, "DEPENDENCY_ERROR");
});
