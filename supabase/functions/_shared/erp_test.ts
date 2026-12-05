// Contract tests para o cliente ERP compartilhado (retries + circuit breaker).
// Executa via `deno test supabase/functions/_shared/erp_test.ts`.

import { assertEquals, assertRejects } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { ErpCircuitOpenError, erpFetch, erpGet, erpPost, sapHeaders, totvsHeaders } from "./erp.ts";

function mockFetchSequence(responses: Array<() => Response | Promise<Response>>) {
  let i = 0;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = ((_input: string | URL, _init?: RequestInit) => {
    const r = responses[Math.min(i, responses.length - 1)];
    i++;
    return Promise.resolve(r());
  }) as typeof fetch;
  return () => {
    globalThis.fetch = originalFetch;
  };
}

/** Igual a mockFetchSequence, mas expõe quantas chamadas o mock recebeu e os inits usados. */
function mockFetchContando(responses: Array<() => Response | Promise<Response>>) {
  let i = 0;
  const inits: Array<RequestInit | undefined> = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = ((_input: string | URL, init?: RequestInit) => {
    const r = responses[Math.min(i, responses.length - 1)];
    i++;
    inits.push(init);
    return Promise.resolve(r());
  }) as typeof fetch;
  return {
    restore: () => {
      globalThis.fetch = originalFetch;
    },
    chamadas: () => i,
    inits,
  };
}

Deno.test("erpFetch: retenta em 503 e conclui em 200", async () => {
  const restore = mockFetchSequence([
    () => new Response("busy", { status: 503 }),
    () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
  ]);
  try {
    const res = await erpFetch("https://sap.example.com/b1s/v1/Login", {
      method: "POST",
      retries: 3,
      timeoutMs: 500,
    });
    assertEquals(res.status, 200);
  } finally {
    restore();
  }
});

Deno.test("erpFetch: abre circuito após falhas consecutivas", async () => {
  const restore = mockFetchSequence([
    () => new Response("boom", { status: 500 }),
  ]);
  try {
    // 5 chamadas com retries desabilitados para acumular falhas rapidamente
    for (let i = 0; i < 5; i++) {
      await erpFetch("https://breaker-host.example.com/x", { retries: 0, timeoutMs: 500 });
    }
    await assertRejects(
      () => erpFetch("https://breaker-host.example.com/x", { retries: 0, timeoutMs: 500 }),
      ErpCircuitOpenError,
    );
  } finally {
    restore();
  }
});

Deno.test("erpFetch: 503 com retry conta como falha no breaker (F338)", async () => {
  // Sem a correcao o `continue` pulava recordFailure e o breaker nunca abria
  // por retry: cada chamada ficava presa ~14s esperando o backoff.
  const host = "https://retry-breaker.example.com/x";
  const restore = mockFetchSequence([() => new Response("boom", { status: 503 })]);
  try {
    // Cada chamada com retries=1 faz 2 tentativas: 6 falhas >= BREAKER_THRESHOLD (5)
    // ja na terceira chamada. Sem a correcao seriam 0 falhas e o loop terminaria
    // sem abrir o circuito.
    for (let i = 0; i < 3; i++) {
      const res = await erpFetch(host, { retries: 1, timeoutMs: 500 });
      assertEquals(res.status, 503);
    }
    await assertRejects(() => erpFetch(host, { retries: 0, timeoutMs: 500 }), ErpCircuitOpenError);
  } finally {
    restore();
  }
});

Deno.test("erpPost: 503 nao retenta (uma chamada) e devolve 503", async () => {
  const mock = mockFetchContando([() => new Response("busy", { status: 503 })]);
  try {
    const res = await erpPost("https://post-sem-retry.example.com/b1s/v1/Orders", {
      body: "{}",
      timeoutMs: 500,
      idempotencyKey: "chave-1",
    });
    assertEquals(res.status, 503);
    assertEquals(mock.chamadas(), 1);
    const enviados = mock.inits[0]?.headers as Record<string, string>;
    assertEquals(enviados["Idempotency-Key"], "chave-1");
  } finally {
    mock.restore();
  }
});

Deno.test("erpGet: retenta em 503 e conclui em 200", async () => {
  const mock = mockFetchContando([
    () => new Response("busy", { status: 503 }),
    () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
  ]);
  try {
    const res = await erpGet("https://get-com-retry.example.com/b1s/v1/Items", { timeoutMs: 500 });
    assertEquals(res.status, 200);
    assertEquals(mock.chamadas(), 2);
  } finally {
    mock.restore();
  }
});

Deno.test("sapHeaders/totvsHeaders montam credenciais corretas", () => {
  const sh = sapHeaders("abc123") as Record<string, string>;
  assertEquals(sh.Cookie, "B1SESSION=abc123");
  const th = totvsHeaders("tkn") as Record<string, string>;
  assertEquals(th.Authorization, "Bearer tkn");
});
