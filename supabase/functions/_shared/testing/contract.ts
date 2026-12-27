/**
 * Harness de teste de contrato HTTP (E-005 do PLANO_190).
 *
 * Antes disto os 24 `contract.test.ts` só validavam o *schema*: nenhum
 * exercitava a `Response` real. Um handler que devolvia 200 em erro, ou 400
 * no lugar de 422, passava verde.
 *
 * Estratégia: a função é importada de verdade e o servidor que ela registra
 * (`Deno.serve` ou o `serve()` do std — 225 das 247 usam o std) é derrubado e
 * substituído por um servidor controlado na porta efêmera. O teste então faz
 * `fetch` real. Não há rede externa, nem `supabase start`.
 *
 * Uso:
 *   const fn = await servir("../adjust-inventory/index.ts");
 *   const res = await fn.post({ ... });
 *   await expectValidationError(res, ["motivo"]);
 *   await fn.parar();
 */
import { assertEquals, assertExists } from "std/assert";

// deno-lint-ignore no-explicit-any
type Handler = (req: Request) => Response | Promise<Response>;

export interface FuncaoServida {
  handler: Handler;
  url: string;
  parar(): Promise<void>;
  get(body?: unknown, headers?: Record<string, string>): Promise<Response>;
  post(body?: unknown, headers?: Record<string, string>): Promise<Response>;
  request(opts: CallOptions): Promise<Response>;
}

/**
 * Importa a função com `Deno.serve` e o `serve` do std desviados, sobe o
 * handler capturado num servidor controlado e devolve os atalhos de chamada.
 */
export async function servir(modPath: string): Promise<FuncaoServida> {
  let capturado: unknown;
  const originalDeno = Deno.serve;

  // Deno.serve → captura sem subir servidor.
  // deno-lint-ignore no-explicit-any
  (Deno as any).serve = (arg: unknown, maybe?: unknown) => {
    capturado = typeof arg === "function" ? arg : maybe;
    return { finished: Promise.resolve(), shutdown: () => Promise.resolve(), ref() {}, unref() {} };
  };

  try {
    // Query única: sem isso o Deno reusa o módulo já importado e o handler
    // real teria subido na primeira chamada, fora do nosso controle.
    await import(`${modPath}?t=${Date.now()}-${Math.random()}`);
  } finally {
    // deno-lint-ignore no-explicit-any
    (Deno as any).serve = originalDeno;
  }

  assertExists(capturado, `${modPath} não registrou nenhum servidor`);
  const handler = capturado as Handler;
  const servidor = Deno.serve({ port: 0, hostname: "127.0.0.1", onListen: () => {} }, handler);
  const porta = (servidor.addr as { port: number }).port;
  const url = `http://127.0.0.1:${porta}`;

  const request = (opts: CallOptions) => chamar(url, opts);
  return {
    handler,
    url,
    request,
    get: (h, headers) => chamar(url, { method: "GET", headers }),
    post: (b, headers) => chamar(url, { method: "POST", body: b, headers }),
    parar: async () => {
      await servidor.shutdown();
    },
  };
}

export interface CallOptions {
  method?: string;
  path?: string;
  body?: unknown;
  /** Já serializado — permite enviar JSON inválido de propósito. */
  rawBody?: string;
  headers?: Record<string, string>;
}

export async function chamar(base: string, opts: CallOptions = {}): Promise<Response> {
  const method = opts.method ?? "POST";
  const headers = new Headers(opts.headers ?? {});
  let body: string | undefined;
  if (opts.rawBody !== undefined) {
    body = opts.rawBody;
    if (!headers.has("content-type")) headers.set("content-type", "application/json");
  } else if (opts.body !== undefined) {
    body = JSON.stringify(opts.body);
    headers.set("content-type", "application/json");
  }
  if (!headers.has("origin")) headers.set("origin", "https://teste.local");
  return await fetch(`${base}/functions/v1/contrato${opts.path ?? ""}`, {
    method,
    headers,
    body: method === "GET" || method === "HEAD" ? undefined : body,
  });
}

async function corpo(res: Response): Promise<Record<string, unknown>> {
  const texto = await res.text();
  try {
    return JSON.parse(texto) as Record<string, unknown>;
  } catch {
    throw new Error(`Resposta não é JSON (status ${res.status}): ${texto.slice(0, 200)}`);
  }
}

/** 422 + envelope `VALIDATION_ERROR`; se `campos` vier, checa `details`. */
export async function expectValidationError(
  res: Response,
  campos: string[] = [],
): Promise<Record<string, unknown>> {
  const json = await corpo(res);
  assertEquals(res.status, 422, `esperava 422, veio ${res.status}: ${JSON.stringify(json)}`);
  assertEquals(json.success, false);
  assertEquals(json.code, "VALIDATION_ERROR");
  const details = (json.details ?? {}) as Record<string, unknown>;
  for (const c of campos) {
    assertExists(details[c], `campo "${c}" ausente em details: ${JSON.stringify(details)}`);
  }
  return json;
}

/** 405 com o header `Allow` contendo os métodos permitidos. */
export async function expectMethodNotAllowed(res: Response, permitidos: string[]): Promise<void> {
  assertEquals(res.status, 405);
  const allow = res.headers.get("allow") ?? "";
  for (const m of permitidos) {
    assertEquals(allow.toUpperCase().includes(m.toUpperCase()), true, `Allow sem ${m}: "${allow}"`);
  }
}

/** 422 INVALID_JSON para body que não é JSON. */
export async function expectInvalidJson(res: Response): Promise<void> {
  const json = await corpo(res);
  assertEquals(res.status, 422);
  assertEquals(json.code, "INVALID_JSON");
}

/** Envelope de sucesso padrão `{ success: true, ... }`. */
export async function expectEnvelope(res: Response): Promise<Record<string, unknown>> {
  const json = await corpo(res);
  assertEquals(res.ok, true, `esperava 2xx, veio ${res.status}: ${JSON.stringify(json)}`);
  assertEquals(json.success, true);
  return json;
}

/** Atalho para o 401 da guarda de sessão, que varias funções compartilham. */
export async function expectSemSessao(res: Response): Promise<void> {
  assertEquals(res.status, 401, `esperava 401 sem sessão, veio ${res.status}`);
  // A recusa de sessao tambem e envelope: ate 25/12/2026 ela saia como `{ "error": "..." }` cru em
  // 177 das 210 funcoes servidas, e este helper nao via porque so conferia o status.
  const corpo = await res.json();
  assertEquals(corpo.success, false, `401 sem "success: false": ${JSON.stringify(corpo)}`);
  assertEquals(corpo.code, "UNAUTHORIZED", `401 com code ${JSON.stringify(corpo.code)}`);
  assertEquals(typeof corpo.error === "string" && corpo.error.length > 0, true, "401 sem mensagem");
}

// deno-lint-ignore no-explicit-any
export type FakeSupabase = {
  client: any;
  calls: Array<{ tabela: string; op: string; args: unknown[] }>;
};

/** Stub de `createClient` por tabela, sem rede. */
export function fakeSupabase(respostas: Record<string, unknown> = {}): FakeSupabase {
  const calls: FakeSupabase["calls"] = [];
  const opsDeEscrita = new Set(["insert", "update", "delete", "upsert"]);
  const builder = (tabela: string) => {
    // deno-lint-ignore no-explicit-any
    const q: any = {};
    for (
      const op of [
        "select",
        "insert",
        "update",
        "delete",
        "upsert",
        "eq",
        "neq",
        "in",
        "order",
        "limit",
        "range",
        "single",
        "maybeSingle",
      ]
    ) {
      q[op] = (...args: unknown[]) => {
        if (op === "select" || opsDeEscrita.has(op)) calls.push({ tabela, op, args });
        return q;
      };
    }
    q.then = (resolve: (v: unknown) => unknown) =>
      Promise.resolve(resolve(respostas[tabela] ?? { data: null, error: null }));
    return q;
  };
  const client = {
    from: (tabela: string) => builder(tabela),
    rpc: (nome: string, args?: unknown) => {
      calls.push({ tabela: `rpc:${nome}`, op: "rpc", args: [args] });
      return Promise.resolve(respostas[`rpc:${nome}`] ?? { data: null, error: null });
    },
    auth: {
      getUser: () => Promise.resolve({ data: { user: null }, error: null }),
      getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    },
  };
  return { client, calls };
}
