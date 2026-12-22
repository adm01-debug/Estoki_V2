import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

import { type DependenciasExecutor, executarJob, TIPOS_COM_EXECUTOR } from "./fila.ts";

function deps(over: Partial<DependenciasExecutor> = {}) {
  const logs: Record<string, unknown>[] = [];
  const marcados: [string, string][] = [];
  const chamadas: string[] = [];
  const base: DependenciasExecutor = {
    env: () => "chave-teste",
    agora: () => new Date("2026-12-23T10:00:00.000Z"),
    enviar: (url) => {
      chamadas.push(url);
      return Promise.resolve(new Response(JSON.stringify({ id: "abc" }), { status: 200 }));
    },
    dados: {
      marcarEnviado: (id, quando) => {
        marcados.push([id, quando]);
        return Promise.resolve();
      },
      registrarLog: (registro) => {
        logs.push(registro);
        return Promise.resolve();
      },
    },
  };
  return { deps: { ...base, ...over }, logs, marcados, chamadas };
}

const job = (job_type: string, payload: Record<string, unknown>) => ({
  id: "j1",
  job_type,
  payload,
  attempts: 0,
  max_attempts: 3,
});

Deno.test("send_email envia pelo Resend e devolve o id da mensagem", async () => {
  const ctx = deps();
  const r = await executarJob(job("send_email", { to: "a@b.com", subject: "Oi" }), ctx.deps);
  assertEquals(r.ok, true);
  assertEquals(ctx.chamadas, ["https://api.resend.com/emails"]);
  assertEquals((r.resultado as { id: string }).id, "abc");
});

Deno.test("send_email sem RESEND_API_KEY falha em vez de marcar concluido", async () => {
  const ctx = deps({ env: () => undefined });
  const r = await executarJob(job("send_email", { to: "a@b.com" }), ctx.deps);
  assertEquals(r.ok, false);
  assertEquals(ctx.chamadas.length, 0);
  assertEquals(r.erro?.includes("RESEND_API_KEY"), true);
});

Deno.test("send_email sem destinatario falha", async () => {
  const r = await executarJob(job("send_email", { subject: "x" }), deps().deps);
  assertEquals(r.ok, false);
});

Deno.test("send_email com HTTP de erro do provedor falha", async () => {
  const ctx = deps({
    enviar: () => Promise.resolve(new Response("nope", { status: 422 })),
  });
  const r = await executarJob(job("send_email", { to: "a@b.com" }), ctx.deps);
  assertEquals(r.ok, false);
  assertEquals(r.erro?.includes("422"), true);
});

Deno.test("generate_report registra ultimo_envio do relatorio", async () => {
  const ctx = deps();
  const r = await executarJob(job("generate_report", { relatorio_id: "r9" }), ctx.deps);
  assertEquals(r.ok, true);
  assertEquals(ctx.marcados, [["r9", "2026-12-23T10:00:00.000Z"]]);
  assertEquals(ctx.logs.length, 1);
});

Deno.test("generate_report sem relatorio_id falha", async () => {
  const r = await executarJob(job("generate_report", {}), deps().deps);
  assertEquals(r.ok, false);
});

Deno.test("sync_inventory sem integracao falha", async () => {
  const r = await executarJob(job("sync_inventory", {}), deps().deps);
  assertEquals(r.ok, false);
});

Deno.test("tipo sem executor nao conclui o job", async () => {
  const r = await executarJob(job("tipo_inexistente", {}), deps().deps);
  assertEquals(r.ok, false);
  assertEquals(r.semExecutor, true);
});

Deno.test("executor que lanca vira falha com a mensagem", async () => {
  const ctx = deps({
    dados: {
      marcarEnviado: () => Promise.reject(new Error("db fora")),
      registrarLog: () => Promise.resolve(),
    },
  });
  const r = await executarJob(job("generate_report", { relatorio_id: "r1" }), ctx.deps);
  assertEquals(r.ok, false);
  assertEquals(r.erro, "db fora");
});

Deno.test("todo tipo listado tem executor registrado", async () => {
  const { executores } = await import("./fila.ts");
  for (const tipo of TIPOS_COM_EXECUTOR) {
    assertEquals(typeof executores[tipo], "function");
  }
});
