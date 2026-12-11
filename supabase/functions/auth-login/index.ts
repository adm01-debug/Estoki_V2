import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders } from "../_shared/cors.ts";
import { LoginSchema } from "../_shared/schemas.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";
import {
  corpoValidado,
  mensagemDeErro,
  metodoNaoPermitido,
  semValidacao,
} from "../_shared/envelope.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    if (req.method !== "POST") {
      return metodoNaoPermitido(req, ["POST"]);
    }

    const rl = rateLimit(req, { key: "auth-login", ...RateLimitPresets.auth });
    if (!rl.ok) return rateLimitResponse(rl, req);

    const corpo = await corpoValidado(req, LoginSchema);
    if (!corpo.ok) return corpo.resposta;

    const { email, password } = corpo.data;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
    );
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    return new Response(JSON.stringify({ user: data.user, session: data.session }), { headers });
  } catch (error: unknown) {
    return semValidacao(req, {}, mensagemDeErro(error));
  }
});
