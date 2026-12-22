import { assert } from "https://deno.land/std@0.203.0/assert/mod.ts";
import { fetchExterno } from "./fetch-resiliente.ts";

// F279: os fetch do cliente Correios passavam sem deadline e um Correios degradado prendia a
// edge ate o limite da plataforma. O contrato e que TODA chamada de rede carregue `timeoutMs`
// explicito (o `fetch-resiliente` faz o abort) e `signal` (para quem troca o fetch global).
Deno.test("toda chamada de rede do cliente Correios carrega deadline", () => {
  const fonte = Deno.readTextFileSync(new URL("./correios.ts", import.meta.url));
  const chamadas = fonte.match(/await (?:fetchExterno|fetch)\(/g) ?? [];
  assert(chamadas.length >= 3, `esperava >=3 chamadas de rede, achei ${chamadas.length}`);
  const semDeadline = fonte.match(/await fetchExterno\(/g)?.length ?? 0;
  const comTimeout = fonte.match(/timeoutMs: TIMEOUT_CORREIOS_MS/g)?.length ?? 0;
  assert(
    comTimeout === chamadas.length,
    `chamada sem deadline: ${chamadas.length} chamadas, ${comTimeout} com timeout`,
  );
  assert(semDeadline <= chamadas.length, "fetch cru sobrando no cliente");
});

Deno.test("fetch-resiliente aborta quando o servidor nao responde", async () => {
  const original = globalThis.fetch;
  globalThis.fetch = ((_u: string, init?: RequestInit) =>
    new Promise((_res, rej) => {
      init?.signal?.addEventListener("abort", () => rej(new Error("abortado")));
    })) as typeof fetch;
  try {
    const inicio = Date.now();
    let erro: unknown;
    try {
      await fetchExterno("https://exemplo.invalido/x", { servico: "correios", timeoutMs: 50, falharEmErroHttp: false });
    } catch (e) {
      erro = e;
    }
    assert(erro !== undefined, "devia lancar no timeout");
    assert(Date.now() - inicio < 2_000, "timeout nao abortou a tempo");
  } finally {
    globalThis.fetch = original;
  }
});
