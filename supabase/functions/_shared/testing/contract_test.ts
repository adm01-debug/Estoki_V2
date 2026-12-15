/**
 * Testa o próprio harness contra `webhook-handler` (que usa `Deno.serve`),
 * exercitando a `Response` real por HTTP — não um mock.
 *
 * O caso de CORS usa `health`: depois do E-048 os webhooks de entrada deixaram de servir
 * CORS de propósito (OPTIONS vira 405), então eles não servem mais para provar o reflexo de
 * origem. `get-permissions` é a edge de navegador que continua servindo e carrega sem env.
 */
import { assertEquals } from "std/assert";
import { expectSemSessao, servir } from "./contract.ts";

const FN = new URL("../../webhook-handler/index.ts", import.meta.url).href;
const FN_CORS = new URL("../../get-permissions/index.ts", import.meta.url).href;

Deno.test("harness: servir() sobe a função capturada numa porta efêmera", async () => {
  const fn = await servir(FN);
  try {
    assertEquals(typeof fn.handler, "function");
    assertEquals(fn.url.startsWith("http://127.0.0.1:"), true);
  } finally {
    await fn.parar();
  }
});

Deno.test("harness: OPTIONS devolve CORS sem exigir sessão", async () => {
  const fn = await servir(FN_CORS);
  try {
    const res = await fn.request({
      method: "OPTIONS",
      headers: { origin: "http://localhost:5173" },
    });
    assertEquals(res.status, 200);
    // Origem conhecida é refletida — prova que o header chegou ao handler.
    assertEquals(res.headers.get("access-control-allow-origin"), "http://localhost:5173");
  } finally {
    await fn.parar();
  }
});

Deno.test("harness: expectSemSessao reconhece o 401 da guarda", async () => {
  const fn = await servir(FN);
  try {
    const res = await fn.post({ event: "teste", data: {} });
    await expectSemSessao(res);
  } finally {
    await fn.parar();
  }
});

Deno.test("harness: parar() libera a porta e a chamada seguinte falha", async () => {
  const fn = await servir(FN);
  const url = fn.url;
  await fn.parar();
  let falhou = false;
  try {
    await fetch(url);
  } catch {
    falhou = true;
  }
  assertEquals(falhou, true, "porta continuou aberta depois de parar()");
});
