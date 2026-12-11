import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { RefreshTokenSchema, validateInput } from "../_shared/schemas.ts";
import { rateLimit, RateLimitPresets, rateLimitResponse } from "../_shared/rate-limit.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  const rl = rateLimit(req, { key: "auth-refresh-token", ...RateLimitPresets.auth });
  if (!rl.ok) return rateLimitResponse(rl, req);
  try {
    const body = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof RefreshTokenSchema>>(RefreshTokenSchema, body);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { refresh_token } = v.data;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
    );
    const { data, error } = await supabase.auth.refreshSession({ refresh_token });
    if (error) throw error;
    return new Response(JSON.stringify({ session: data.session }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error: unknown) {
    return new Response(JSON.stringify({ error: mensagemDeErro(error) }), {
      status: 400,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
