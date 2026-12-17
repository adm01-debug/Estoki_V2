// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { AiCompletionSchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  try {
    const corpo = await corpoValidado(req, AiCompletionSchema);
    if (!corpo.ok) return corpo.resposta;
    const { prompt, model = "gpt-3.5-turbo", maxTokens = 1000 } = corpo.data;
    const response = await fetchExterno("https://api.openai.com/v1/chat/completions", {
      servico: "openai",
      timeoutMs: 15000,
      method: "POST",
      headers: {
        Authorization: `Bearer ${Deno.env.get("OPENAI_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: prompt }],
        max_tokens: maxTokens,
      }),
    });
    const data = await response.json();
    return new Response(
      JSON.stringify({ response: data.choices?.[0]?.message?.content, usage: data.usage }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "ai-completion");
  }
});
