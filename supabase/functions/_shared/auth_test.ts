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
    // Envelope unico (`semSessao`): `code` e o que deixa o front distinguir "faca login" de
    // qualquer outra falha. Antes aqui vinha `{ error: "sessao obrigatoria" }` cru.
    assert.notEqual(recusa?.headers.get("x-request-id"), null);
    assert.deepEqual(await recusa?.json(), {
      success: false,
      error: "Sessão obrigatória",
      code: "UNAUTHORIZED",
      request_id: recusa?.headers.get("x-request-id"),
    });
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
// O papel vale POR TENANT, entao a decisao de papel so e alcancavel com um tenant resolvido.
// Os testes que exercitam 403/503 do PAPEL injetam tambem este terceiro ponto de I/O; sem ele
// passariam pelo ramo do tenant e deixariam de testar o que o nome diz.
const noTenant = (tenantId: string | null = "t-1") => () => Promise.resolve(tenantId);
const tenantQuebrado = () => Promise.reject(new Error("rpc fora"));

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
    resolverTenant: noTenant(),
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
    resolverTenant: noTenant("t-1"),
    lerPapeis: comPapeis(["admin"]),
  });
  assert.equal(aut instanceof Response, false);
  if (!(aut instanceof Response)) {
    assert.equal(aut.userId, "u-admin");
    assert.equal(aut.interno, false);
    assert.deepEqual(aut.papeis, ["admin"]);
    assert.equal(aut.tenantId, "t-1", "o tenant em que o papel vale volta na autorizacao");
  }
});

test("exigirSupervisao aceita supervisor e recusa operador", async () => {
  const ok = await exigirSupervisao(req(), {
    resolverUsuario: comoUsuario("u-sup"),
    resolverTenant: noTenant(),
    lerPapeis: comPapeis(["supervisor"]),
  });
  assert.equal(ok instanceof Response, false);

  const recusa = await exigirSupervisao(req(), {
    resolverUsuario: comoUsuario("u-op"),
    resolverTenant: noTenant(),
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
    resolverTenant: noTenant(),
    lerPapeis: leitorQuebrado,
  });
  assert.ok(recusa instanceof Response);
  assert.equal(recusa.status, 503);
  assert.equal((await recusa.json()).code, "DEPENDENCY_ERROR");
});

// --- Escalada de privilegio entre tenants (defeito introduzido pela PR #487) ----------------
// `papeisDoUsuario` lia user_roles com service_role (que IGNORA RLS) filtrando so por
// `user_id`. Quem era admin em QUALQUER tenant passava a guarda de admin em todos -- e, como a
// funcao chamadora segue agindo com service_role, a RLS tambem nao barrava a escrita depois.

test("o leitor de papel recebe o tenant resolvido, nao so o usuario", async () => {
  let recebido: { userId?: string; tenantId?: string } = {};
  await exigirAdmin(req(), {
    resolverUsuario: comoUsuario("u-admin"),
    resolverTenant: noTenant("t-alvo"),
    lerPapeis: (userId, tenantId) => {
      recebido = { userId, tenantId };
      return Promise.resolve<Papel[]>(["admin"]);
    },
  });
  assert.equal(recebido.userId, "u-admin");
  assert.equal(recebido.tenantId, "t-alvo", "sem o tenant o leitor voltaria papel de outro tenant");
});

test("admin de OUTRO tenant nao passa: o leitor escopado devolve vazio e da 403", async () => {
  // Leitor fiel ao banco: o usuario e admin em t-A e nada em t-B.
  const papeisPorTenant: Record<string, Papel[]> = { "t-A": ["admin"], "t-B": [] };
  const leitor = (_u: string, tenantId: string) =>
    Promise.resolve(papeisPorTenant[tenantId] ?? []);

  const noProprio = await exigirAdmin(req(), {
    resolverUsuario: comoUsuario("u-admin-de-A"),
    resolverTenant: noTenant("t-A"),
    lerPapeis: leitor,
  });
  assert.equal(noProprio instanceof Response, false, "no proprio tenant ele e admin");

  const noOutro = await exigirAdmin(req(), {
    resolverUsuario: comoUsuario("u-admin-de-A"),
    resolverTenant: noTenant("t-B"),
    lerPapeis: leitor,
  });
  assert.ok(noOutro instanceof Response, "no tenant alheio NAO pode passar");
  assert.equal((noOutro as Response).status, 403);
  assert.equal((await (noOutro as Response).json()).code, "FORBIDDEN");
});

test("sessao sem tenant resolvido recusa com 403, nao libera", async () => {
  let consultou = false;
  const recusa = await exigirAdmin(req(), {
    resolverUsuario: comoUsuario("u-1"),
    resolverTenant: noTenant(null),
    lerPapeis: () => {
      consultou = true;
      return Promise.resolve<Papel[]>(["admin"]);
    },
  });
  assert.ok(recusa instanceof Response);
  assert.equal((recusa as Response).status, 403);
  assert.equal(consultou, false, "sem tenant nao faz sentido nem consultar papel");
  const corpo = await (recusa as Response).json();
  assert.equal(corpo.code, "FORBIDDEN");
  assert.equal(corpo.error, "Sessão sem tenant resolvido");
});

test("falha ao RESOLVER o tenant tambem nao libera: 503 DEPENDENCY_ERROR", async () => {
  const recusa = await exigirPapel(req(), ["admin"], {
    resolverUsuario: comoUsuario("u-1"),
    resolverTenant: tenantQuebrado,
    lerPapeis: comPapeis(["admin"]),
  });
  assert.ok(recusa instanceof Response);
  assert.equal((recusa as Response).status, 503);
  assert.equal((await (recusa as Response).json()).code, "DEPENDENCY_ERROR");
});

test("chamada interna segue sem tenant e sem consultar papel", async () => {
  await comAmbiente("segredo-interno", async () => {
    let tocou = false;
    const aut = await exigirAdmin(req({ Authorization: "Bearer segredo-interno" }), {
      resolverTenant: () => {
        tocou = true;
        return Promise.resolve("t-1");
      },
      lerPapeis: comPapeis([]),
    });
    assert.equal(aut instanceof Response, false);
    assert.equal(tocou, false, "chamada interna nao resolve tenant: nao ha usuario");
    if (!(aut instanceof Response)) assert.equal(aut.tenantId, null);
  });
});
