import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { InventoryBatchAdjustSchema, validateInput } from "../_shared/schemas.ts";
import { semValidacao } from "../_shared/envelope.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput(InventoryBatchAdjustSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    return new Response(
      JSON.stringify({
        success: true,
        function: "inventory-batch-adjust",
        timestamp: new Date().toISOString(),
        ...v.data,
      }),
      { headers }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), { status: 400, headers });
  }
});
