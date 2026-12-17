// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { AiClassifySchema } from "../_shared/schemas.ts";
import { corpoValidado, erroInterno } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  try {
    const corpo = await corpoValidado(req, AiClassifySchema);
    if (!corpo.ok) return corpo.resposta;
    const { text, categories } = corpo.data;
    const prompt = `Classifique o seguinte texto em uma das categorias: ${
      categories.join(", ")
    }.\n\nTexto: "${text}"\n\nResponda apenas com o nome da categoria.`;
    const response = await fetchExterno("https://api.openai.com/v1/chat/completions", {
      servico: "openai",
      timeoutMs: 15000,
      method: "POST",
      headers: {
        Authorization: `Bearer ${Deno.env.get("OPENAI_API_KEY")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 50,
      }),
    });
    const data = await response.json();
    const category = data.choices?.[0]?.message?.content?.trim();
    return new Response(
      JSON.stringify({ category, confidence: categories.includes(category) ? 1 : 0 }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "ai-classify");
  }
});
