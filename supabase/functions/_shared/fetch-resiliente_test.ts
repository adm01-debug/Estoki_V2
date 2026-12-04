import { assertEquals, assertRejects } from "https://deno.land/std@0.224.0/assert/mod.ts";

import { ErroExterno, fetchExterno, fetchExternoJson } from "./fetch-resiliente.ts";

const original = globalThis.fetch;

function responder(res: () => Response | Promise<Response>) {
  globalThis.fetch = (() => Promise.resolve(res())) as typeof fetch;
}

function restaurar() {
  globalThis.fetch = original;
}

Deno.test("fetchExterno devolve a resposta quando 2xx", async () => {
  responder(() => new Response('{"ok":true}', { status: 200 }));
  try {
    const res = await fetchExterno("https://exemplo.test/x", { servico: "teste" });
    assertEquals(res.status, 200);
    assertEquals(await res.json(), { ok: true });
  } finally {
    restaurar();
  }
});

Deno.test("fetchExterno lanca ErroExterno quando o terceiro responde 5xx", async () => {
  responder(() => new Response("boom", { status: 503 }));
  try {
    const erro = await assertRejects(
      () => fetchExterno("https://exemplo.test/x", { servico: "openai" }),
      ErroExterno,
    );
    assertEquals(erro.status, 503);
    assertEquals(erro.servico, "openai");
    assertEquals(erro.detalhe, "boom");
  } finally {
    restaurar();
  }
});

Deno.test("fetchExterno nao lanca quando falharEmErroHttp=false", async () => {
  responder(() => new Response("nada", { status: 404 }));
  try {
    const res = await fetchExterno("https://exemplo.test/x", {
      servico: "interno",
      falharEmErroHttp: false,
    });
    assertEquals(res.status, 404);
  } finally {
    restaurar();
  }
});

Deno.test("fetchExterno converte timeout em 504", async () => {
  globalThis.fetch = ((_url: string, init?: RequestInit) =>
    new Promise((_resolve, reject) => {
      init?.signal?.addEventListener("abort", () => {
        const e = new Error("aborted");
        e.name = "AbortError";
        reject(e);
      });
    })) as typeof fetch;
  try {
    const erro = await assertRejects(
      () => fetchExterno("https://lento.test/x", { servico: "lento", timeoutMs: 10 }),
      ErroExterno,
    );
    assertEquals(erro.status, 504);
  } finally {
    restaurar();
  }
});

Deno.test("fetchExternoJson lanca quando a resposta nao e JSON", async () => {
  responder(() => new Response("nao-json", { status: 200 }));
  try {
    const erro = await assertRejects(
      () => fetchExternoJson("https://exemplo.test/x", { servico: "teste" }),
      ErroExterno,
    );
    assertEquals(erro.detalhe, "resposta nao e JSON");
  } finally {
    restaurar();
  }
});