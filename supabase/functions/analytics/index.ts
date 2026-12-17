// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { AnalyticsEventSchema, validateInput } from "../_shared/schemas.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const raw = await req.json().catch(() => ({}));
    const v = validateInput(AnalyticsEventSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { event, properties, user_id, session_id } = v.data;

    const { error } = await supabase.from("analytics_events").insert({
      event,
      properties,
      user_id,
      session_id,
      timestamp: new Date().toISOString(),
      user_agent: req.headers.get("user-agent"),
    });

    if (error) throw error;

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    return new Response(JSON.stringify({ error: mensagemDeErro(error) }), {
      status: 500,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
