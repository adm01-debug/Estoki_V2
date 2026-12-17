import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";

import { fetchIA, lerChaveIA, MODELO_IA, NOME_CHAVE_IA } from "./ai-provider.ts";

const original = globalThis.fetch;

interface Chamada {
  url: string;
  init: RequestInit;
}

/** Intercepta o `fetch` global e guarda o que o adapter enviou. */
function capturar(resposta: () => Response) {
  const chamadas: Chamada[] = [];
  globalThis.fetch = ((url: string, init: RequestInit) => {
    chamadas.push({ url, init });
    return Promise.resolve(resposta());
  }) as typeof fetch;
  return chamadas;
}

function restaurar() {
  globalThis.fetch = original;
}

function comChave(valor?: string) {
  const anterior = Deno.env.get(NOME_CHAVE_IA);
  if (valor === undefined) Deno.env.delete(NOME_CHAVE_IA);
  else Deno.env.set(NOME_CHAVE_IA, valor);
  return () => {
    if (anterior === undefined) Deno.env.delete(NOME_CHAVE_IA);
    else Deno.env.set(NOME_CHAVE_IA, anterior);
  };
}

function corpoEnviado(chamada: Chamada) {
  return JSON.parse(String(chamada.init.body));
}

Deno.test("fetchIA traduz a chamada para a API Anthropic e devolve o formato OpenAI", async () => {
  const devolver = comChave("chave-de-teste");
  const chamadas = capturar(() =>
    new Response(
      JSON.stringify({
        content: [{ type: "text", text: "12 unidades" }],
        stop_reason: "end_turn",
      }),
      { status: 200 },
    )
  );
  try {
    const res = await fetchIA({
      servico: "teste",
      method: "POST",
      body: JSON.stringify({
        model: "ignorado",
        messages: [{ role: "user", content: "quanto tem no estoque?" }],
        max_tokens: 500,
        temperature: 0.3,
      }),
    });

    assertEquals(chamadas.length, 1);
    assertEquals(chamadas[0].url, "https://api.anthropic.com/v1/messages");
    const cabecalhos = chamadas[0].init.headers as Record<string, string>;
    assertEquals(cabecalhos["x-api-key"], "chave-de-teste");
    assertEquals(cabecalhos["anthropic-version"], "2023-06-01");

    const enviado = corpoEnviado(chamadas[0]);
    assertEquals(enviado.model, MODELO_IA);
    assertEquals(enviado.max_tokens, 500);
    assertEquals(enviado.temperature, 0.3);
    assertEquals(enviado.messages, [{ role: "user", content: "quanto tem no estoque?" }]);

    assertEquals(res.ok, true);
    assertEquals(await res.json(), {
      choices: [{ message: { role: "assistant", content: "12 unidades" } }],
      stop_reason: "end_turn",
    });
  } finally {
    chamadas.length = 0;
    restaurar();
    devolver();
  }
});

Deno.test("fetchIA move a mensagem system para o campo system", async () => {
  const devolver = comChave("chave-de-teste");
  const chamadas = capturar(() =>
    new Response(JSON.stringify({ content: [{ type: "text", text: "ok" }] }), { status: 200 })
  );
  try {
    await fetchIA({
      servico: "teste",
      method: "POST",
      body: JSON.stringify({
        messages: [
          { role: "system", content: "Voce e um assistente." },
          { role: "user", content: "ola" },
        ],
      }),
    });

    const enviado = corpoEnviado(chamadas[0]);
    assertEquals(enviado.system, "Voce e um assistente.");
    assertEquals(enviado.messages.length, 1);
    assertEquals(enviado.messages[0].role, "user");
  } finally {
    restaurar();
    devolver();
  }
});

Deno.test("fetchIA converte image_url em bloco de imagem da Anthropic", async () => {
  const devolver = comChave("chave-de-teste");
  const chamadas = capturar(() =>
    new Response(JSON.stringify({ content: [{ type: "text", text: "{}" }] }), { status: 200 })
  );
  try {
    await fetchIA({
      servico: "teste",
      method: "POST",
      body: JSON.stringify({
        messages: [{
          role: "user",
          content: [
            { type: "text", text: "leia a nota" },
            { type: "image_url", image_url: { url: "data:image/png;base64,QUJD" } },
          ],
        }],
      }),
    });

    const blocos = corpoEnviado(chamadas[0]).messages[0].content;
    assertEquals(blocos[0], { type: "text", text: "leia a nota" });
    assertEquals(blocos[1], {
      type: "image",
      source: { type: "base64", media_type: "image/png", data: "QUJD" },
    });
  } finally {
    restaurar();
    devolver();
  }
});

Deno.test("fetchIA devolve a resposta crua do provedor quando ele recusa", async () => {
  const devolver = comChave("chave-de-teste");
  const chamadas = capturar(() => new Response('{"error":"overloaded"}', { status: 529 }));
  try {
    const res = await fetchIA({
      servico: "teste",
      method: "POST",
      falharEmErroHttp: false,
      body: JSON.stringify({ messages: [{ role: "user", content: "oi" }] }),
    });

    assertEquals(res.status, 529);
    assertEquals(await res.text(), '{"error":"overloaded"}');
  } finally {
    chamadas.length = 0;
    restaurar();
    devolver();
  }
});

Deno.test("lerChaveIA le ANTHROPIC_API_KEY e nao LOVABLE_API_KEY", () => {
  const devolver = comChave("valor-da-chave");
  try {
    assertEquals(NOME_CHAVE_IA, "ANTHROPIC_API_KEY");
    assertEquals(lerChaveIA(), "valor-da-chave");
  } finally {
    devolver();
  }
});

Deno.test("fetchIA traduz saldo esgotado em 402 motivo=saldo", async () => {
  const devolver = comChave("chave-de-teste");
  capturar(() =>
    new Response(
      JSON.stringify({
        type: "error",
        error: {
          type: "invalid_request_error",
          message: "Your credit balance is too low to access the Anthropic API.",
        },
      }),
      { status: 400 },
    )
  );
  try {
    const r = await fetchIA({ servico: "teste", body: JSON.stringify({ messages: [] }) });
    assertEquals(r.status, 402);
    const corpo = await r.json();
    assertEquals(corpo.motivo, "saldo");
    assertEquals(corpo.provider_status, 400);
  } finally {
    restaurar();
    devolver();
  }
});

Deno.test("fetchIA traduz credencial recusada em 402 motivo=credencial", async () => {
  const devolver = comChave("chave-de-teste");
  capturar(() => new Response(JSON.stringify({ error: "unauthorized" }), { status: 401 }));
  try {
    const r = await fetchIA({ servico: "teste", body: JSON.stringify({ messages: [] }) });
    assertEquals(r.status, 402);
    const corpo = await r.json();
    assertEquals(corpo.motivo, "credencial");
  } finally {
    restaurar();
    devolver();
  }
});
