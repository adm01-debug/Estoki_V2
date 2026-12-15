/**
 * Contrato do `webhook-replay` (E-043). Roda sem servidor e sem rede: `processarReplay` recebe o
 * cliente e o `fetch` por injecao, entao cada caso checa a `Response` de verdade.
 */
import {
  assertEquals,
  assertStringIncludes,
} from "https://deno.land/std@0.224.0/testing/asserts.ts";

import { createLogger } from "../_shared/logger.ts";
import {
  expectMethodNotAllowed,
  expectSemSessao,
  expectValidationError,
} from "../_shared/testing/contract.ts";
import type { ClienteLeitura, EventoGravado, OpcoesReplay } from "./reprocessar.ts";
import { destinoDoEvento, processarReplay } from "./reprocessar.ts";

const URL_BASE = "https://projeto.supabase.co";

/** Cliente que devolve exatamente a linha pedida (ou null). */
function clienteCom(linha: EventoGravado | null): ClienteLeitura {
  return {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: () => Promise.resolve({ data: linha, error: null }),
        }),
      }),
    }),
  };
}

function requisicao(
  corpo: unknown,
  init: { metodo?: string; cron?: boolean; headers?: Record<string, string> } = {},
): Request {
  const headers = new Headers({ "Content-Type": "application/json", ...(init.headers ?? {}) });
  if (init.cron) headers.set("x-cron-secret", Deno.env.get("CRON_SECRET") ?? "");
  return new Request(`${URL_BASE}/functions/v1/webhook-replay`, {
    method: init.metodo ?? "POST",
    headers,
    body: init.metodo === "GET" ? undefined : JSON.stringify(corpo),
  });
}

function evento(sobrescreve: Partial<EventoGravado> = {}): EventoGravado {
  return {
    id: "8a1f3c62-0b6a-4f4e-9a1e-3f0b2b7d5c11",
    source: "webhook-handler",
    external_id: "evt_123",
    event_type: "pedido.criado",
    payload: { pedido_id: "p-1" },
    status: "erro",
    ...sobrescreve,
  };
}

async function comEnv<T>(
  valores: Record<string, string | undefined>,
  fn: () => Promise<T>,
): Promise<T> {
  const antes = new Map<string, string | undefined>();
  for (const [nome, valor] of Object.entries(valores)) {
    antes.set(nome, Deno.env.get(nome));
    if (valor === undefined) Deno.env.delete(nome);
    else Deno.env.set(nome, valor);
  }
  try {
    return await fn();
  } finally {
    for (const [nome, valor] of antes) {
      if (valor === undefined) Deno.env.delete(nome);
      else Deno.env.set(nome, valor);
    }
  }
}

/** Env minima de um replay bem-sucedido; o segredo do HMAC entra em cada caso. */
const ENV_BASE: Record<string, string | undefined> = {
  SUPABASE_URL: URL_BASE,
  CRON_SECRET: "segredo-do-cron",
  WEBHOOK_SECRET: "segredo-do-webhook",
};

Deno.test("webhook-replay: GET e recusado com 405 e Allow", async () => {
  const res = await processarReplay(
    requisicao(null, { metodo: "GET" }),
    createLogger("webhook-replay", requisicao(null)),
    { enviar: () => Promise.reject(new Error("nao deveria reenviar")) },
  );
  await expectMethodNotAllowed(res, ["POST"]);
});

Deno.test("webhook-replay: POST sem sessao e 401 antes de olhar o corpo", async () => {
  const res = await processarReplay(
    requisicao({ event_id: "nao-e-uuid" }),
    createLogger("webhook-replay", requisicao({})),
  );
  await expectSemSessao(res);
});

Deno.test("webhook-replay: corpo fora do contrato e 422 quando quem chama e o cron", async () => {
  await comEnv(ENV_BASE, async () => {
    const res = await processarReplay(
      requisicao({ event_id: "nao-e-uuid" }, { cron: true }),
      createLogger("webhook-replay", requisicao({})),
      { cliente: clienteCom(null) },
    );
    await expectValidationError(res, ["event_id"]);
  });
});

Deno.test("webhook-replay: campo extra no corpo e recusado (schema estrito)", async () => {
  await comEnv(ENV_BASE, async () => {
    const res = await processarReplay(
      requisicao({ event_id: evento().id, force: true }, { cron: true }),
      createLogger("webhook-replay", requisicao({})),
      { cliente: clienteCom(evento()) },
    );
    // O zod reporta chave desconhecida na raiz do objeto; o que importa e recusar.
    const json = await expectValidationError(res, ["(raiz)"]);
    assertStringIncludes(JSON.stringify(json.details), "force");
  });
});

Deno.test("webhook-replay: evento inexistente e 404", async () => {
  await comEnv(ENV_BASE, async () => {
    const res = await processarReplay(
      requisicao({ event_id: evento().id }, { cron: true }),
      createLogger("webhook-replay", requisicao({})),
      { cliente: clienteCom(null) },
    );
    assertEquals(res.status, 404);
  });
});

Deno.test("webhook-replay: evento ja concluido nao e reprocessado (409)", async () => {
  for (const status of ["processado", "ignorado"]) {
    await comEnv(ENV_BASE, async () => {
      const res = await processarReplay(
        requisicao({ event_id: evento().id }, { cron: true }),
        createLogger("webhook-replay", requisicao({})),
        {
          cliente: clienteCom(evento({ status })),
          enviar: () => Promise.reject(new Error("nao deveria reenviar")),
        },
      );
      assertEquals(res.status, 409, `status ${status} deveria dar 409`);
    });
  }
});

Deno.test("webhook-replay: evento ainda em processamento nao e reprocessado (409)", async () => {
  await comEnv(ENV_BASE, async () => {
    const res = await processarReplay(
      requisicao({ event_id: evento().id }, { cron: true }),
      createLogger("webhook-replay", requisicao({})),
      {
        cliente: clienteCom(evento({ status: "recebido" })),
        enviar: () => Promise.reject(new Error("nao deveria reenviar")),
      },
    );
    assertEquals(res.status, 409);
  });
});

Deno.test("webhook-replay: evento com erro e reenviado assinado para o handler original", async () => {
  await comEnv(ENV_BASE, async () => {
    const capturado: { url?: URL; init?: RequestInit } = {};
    const res = await processarReplay(
      requisicao({ event_id: evento().id }, { cron: true }),
      createLogger("webhook-replay", requisicao({})),
      {
        cliente: clienteCom(evento()),
        enviar: (url, init) => {
          capturado.url = url;
          capturado.init = init;
          return Promise.resolve(
            new Response(JSON.stringify({ success: true, event: "pedido.criado" }), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            }),
          );
        },
      } satisfies OpcoesReplay,
    );

    assertEquals(res.status, 200);
    assertEquals(capturado.url?.pathname, "/functions/v1/webhook-handler");
    const headers = new Headers(capturado.init?.headers);
    assertStringIncludes(headers.get("x-webhook-signature") ?? "", "");
    assertEquals((headers.get("x-webhook-timestamp") ?? "").length > 0, true);
    assertEquals(headers.get("x-estoki-replay"), evento().id);
    // `webhook-handler` exige sessao ou cron antes do HMAC; o replay repassa o que o chamador tinha.
    assertEquals((headers.get("x-cron-secret") ?? "").length > 0, true);
    // O payload volta cru, sem reembrulho: o handler reconstroi o envelope dele.
    assertEquals(capturado.init?.body, JSON.stringify(evento().payload));
  });
});

Deno.test("webhook-replay: reenvio leva o Authorization do admin que pediu o replay", async () => {
  await comEnv(ENV_BASE, async () => {
    const capturado: { init?: RequestInit } = {};
    const res = await processarReplay(
      requisicao(
        { event_id: evento().id },
        { headers: { Authorization: "Bearer sessao-do-admin" } },
      ),
      createLogger("webhook-replay", requisicao({})),
      {
        cliente: clienteCom(evento()),
        seams: {
          resolverUsuario: () => Promise.resolve("user-admin"),
          resolverTenant: () => Promise.resolve("tenant-1"),
          lerPapeis: () => Promise.resolve(["admin"]),
        },
        enviar: (_url, init) => {
          capturado.init = init;
          return Promise.resolve(
            new Response(JSON.stringify({ success: true }), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            }),
          );
        },
      } satisfies OpcoesReplay,
    );

    assertEquals(res.status, 200);
    const headers = new Headers(capturado.init?.headers);
    assertEquals(headers.get("authorization"), "Bearer sessao-do-admin");
  });
});

Deno.test("webhook-replay: handler que responde duplicate nao vira sucesso (409)", async () => {
  await comEnv(ENV_BASE, async () => {
    const res = await processarReplay(
      requisicao({ event_id: evento().id }, { cron: true }),
      createLogger("webhook-replay", requisicao({})),
      {
        cliente: clienteCom(evento()),
        enviar: () =>
          Promise.resolve(
            new Response(JSON.stringify({ success: true, duplicate: true }), {
              status: 200,
              headers: { "Content-Type": "application/json" },
            }),
          ),
      },
    );
    assertEquals(res.status, 409);
  });
});

Deno.test("webhook-replay: sem o segredo do HMAC responde 503 e nao reenvia", async () => {
  await comEnv({ ...ENV_BASE, WEBHOOK_SECRET: undefined }, async () => {
    const res = await processarReplay(
      requisicao({ event_id: evento().id }, { cron: true }),
      createLogger("webhook-replay", requisicao({})),
      {
        cliente: clienteCom(evento()),
        enviar: () => Promise.reject(new Error("nao deveria reenviar")),
      },
    );
    assertEquals(res.status, 503);
  });
});

Deno.test("webhook-replay: origem sem handler de reprocessamento responde 422", async () => {
  await comEnv(ENV_BASE, async () => {
    const res = await processarReplay(
      requisicao({ event_id: evento().id }, { cron: true }),
      createLogger("webhook-replay", requisicao({})),
      {
        cliente: clienteCom(evento({ source: "webhook-receiver" })),
        enviar: () => Promise.reject(new Error("nao deveria reenviar")),
      },
    );
    assertEquals(res.status, 422);
  });
});

Deno.test("webhook-replay: carrier sem transportadora no payload nao tem destino", () => {
  assertEquals(destinoDoEvento("carrier-webhooks", { event: "entregue" }), null);
  assertEquals(destinoDoEvento("webhook-receiver", {}), null);
  const destino = destinoDoEvento("carrier-webhooks", { carrier: "rodonaves" });
  assertEquals(destino?.funcao, "carrier-webhooks");
  assertEquals(destino?.segredo, "rodonaves");
  assertEquals(destino?.porTransportadora, true);
});
