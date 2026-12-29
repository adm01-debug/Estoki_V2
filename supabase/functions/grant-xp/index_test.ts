/**
 * O bonus da triagem so pode ser creditado uma vez por laudo.
 *
 * `adicionar_xp` soma sem conferir nada, e o front repete a chamada em retry de rede, clique
 * duplo ou tela reaberta. Se a edge nao bloqueasse a repeticao, o perfil ganhava XP que nao
 * aconteceu. Supabase falso em `fetch`; nenhuma rede sai daqui.
 */
import { assertEquals } from "std/assert";
import { type FuncaoServida, servir } from "../_shared/testing/contract.ts";

const BANCO = "http://banco.teste.invalid";
const USUARIO = "550e8400-e29b-41d4-a716-446655440000";
const LAUDO = "7c9e6679-7425-40de-944b-e07fc1f90ae7";

interface Cenario {
  /** Quantas linhas o historico ja tem para (usuario, tipo, referencia). */
  jaCreditado: number;
  corpo: unknown;
}

async function chamar({ jaCreditado, corpo }: Cenario) {
  Deno.env.set("SUPABASE_URL", BANCO);
  Deno.env.set("SUPABASE_SERVICE_ROLE_KEY", "chave-de-teste");
  Deno.env.set("SUPABASE_ANON_KEY", "chave-publica-de-teste");

  const chamadas: string[] = [];
  const original = globalThis.fetch;
  const json = (dado: unknown, extra: Record<string, string> = {}) =>
    new Response(JSON.stringify(dado), {
      headers: { "Content-Type": "application/json", ...extra },
    });

  globalThis.fetch = (async (entrada: string | URL | Request, init: RequestInit = {}) => {
    const pedido = entrada instanceof Request ? entrada : new Request(entrada, init);
    if (!pedido.url.startsWith(`${BANCO}/`)) return original(entrada, init);
    const url = new URL(pedido.url);
    if (url.pathname.endsWith("/auth/v1/user")) return json({ id: USUARIO, aud: "authenticated" });
    if (url.pathname.endsWith("/rpc/adicionar_xp")) {
      chamadas.push("rpc");
      return json({ user_id: USUARIO, xp_total: 50, nivel: 2 });
    }
    if (url.pathname.endsWith("/xp_historico")) {
      chamadas.push("consulta");
      // `head: true` + `count: exact` vira o cabecalho Content-Range na resposta do PostgREST.
      return json([], { "Content-Range": `*/${jaCreditado}` });
    }
    return json([]);
  }) as typeof fetch;

  let fn: FuncaoServida | undefined;
  try {
    fn = await servir("../../grant-xp/index.ts");
    const res = await fn.post(corpo, { Authorization: "Bearer sessao-de-teste" });
    return { status: res.status, corpo: await res.json(), chamadas };
  } finally {
    await fn?.parar();
    globalThis.fetch = original;
  }
}

Deno.test("laudo novo credita o bonus uma vez", async () => {
  const r = await chamar({
    jaCreditado: 0,
    corpo: { tipo: "triagem_aprovada", referencia_id: LAUDO },
  });
  assertEquals(r.status, 200);
  assertEquals(r.corpo.repetido, false);
  assertEquals(r.chamadas, ["consulta", "rpc"]);
});

Deno.test("repetir a chamada do mesmo laudo nao credita de novo", async () => {
  const r = await chamar({
    jaCreditado: 1,
    corpo: { tipo: "triagem_aprovada", referencia_id: LAUDO },
  });
  assertEquals(r.status, 200);
  assertEquals(r.corpo.repetido, true);
  // O `rpc` e o que soma o XP: nao pode ser chamado.
  assertEquals(r.chamadas, ["consulta"]);
});

Deno.test("chamada sem referencia e recusada em vez de creditar sem controle", async () => {
  const r = await chamar({ jaCreditado: 0, corpo: { tipo: "triagem_aprovada" } });
  assertEquals(r.status, 422);
  assertEquals(r.chamadas, []);
});
