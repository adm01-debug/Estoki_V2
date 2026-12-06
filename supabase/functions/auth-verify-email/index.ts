import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";

const VerifyEmailSchema = z.object({
  token: z.string().min(10).max(2048),
});

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, VerifyEmailSchema);
    if (!parsed.ok) return parsed.resposta;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!,
    );
    const { data, error } = await supabase.auth.verifyOtp({
      token_hash: parsed.data.token,
      type: "email",
    });

    // Token expirado ou ja usado: erro de negocio, nao falha do servidor.
    if (error) {
      return new Response(
        JSON.stringify({
          success: false,
          verified: false,
          error: "Token de confirmação inválido ou expirado",
          code: "VALIDATION_ERROR",
        }),
        { status: 422, headers },
      );
    }

    return new Response(
      JSON.stringify({
        success: true,
        verified: true,
        user: { id: data.user?.id, email: data.user?.email },
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "auth-verify-email");
  }
});
