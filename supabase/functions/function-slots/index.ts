/**
 * function-slots — quantas Edge Functions o projeto tem publicadas hoje.
 *
 * O plano free conta funcoes PUBLICADAS (nao arquivos no repo). No teto, qualquer
 * slug novo recebe 402 e fica sem deploy, e o `supabase functions deploy` nao
 * expoe esse numero: so descobriamos ao falhar com um slug novo.
 *
 * Resposta: { publicadas, limite, livre, noTeto }
 */
// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";

const LIMITE = Number(Deno.env.get("FUNCTION_SLOTS_LIMIT") ?? "100");

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method !== "GET" && req.method !== "POST") {
    return new Response(JSON.stringify({ error: "metodo nao permitido" }), {
      status: 405,
      headers: { ...headers, Allow: "GET, POST" },
    });
  }
  try {
    const base = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!base || !key) throw new Error("SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY ausentes");
    const resp = await fetchExterno(`${base}/functions/v1`, {
      servico: "supabase-gateway",
      headers: { Authorization: `Bearer ${key}`, apikey: key },
    });
    if (!resp.ok) throw new Error(`gateway ${resp.status}`);
    const lista = (await resp.json()) as unknown[];
    const publicadas = lista.length;
    return new Response(
      JSON.stringify({
        success: true,
        publicadas,
        limite: LIMITE,
        livre: Math.max(0, LIMITE - publicadas),
        noTeto: publicadas >= LIMITE,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "function-slots");
  }
});
