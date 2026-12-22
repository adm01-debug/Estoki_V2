// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { LocationUtilizationQuerySchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof LocationUtilizationQuerySchema>>(
      LocationUtilizationQuerySchema,
      raw,
    );
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    return new Response(
      JSON.stringify({
        success: true,
        function: "location-utilization",
        timestamp: new Date().toISOString(),
        ...v.data,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "location-utilization");
  }
});
