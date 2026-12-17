// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const raw = (await req.json().catch(() => ({}))) as Record<string, unknown>;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data: resultado, error } = await supabase.rpc("cancelar_onda_separacao", {
      p_onda_id: raw?.onda_id ?? null,
      p_motivo: raw?.motivo ?? null,
    });
    if (error) return erroInterno(req, error, "wave-cancel");
    return new Response(JSON.stringify({ success: true, function: "wave-cancel", resultado }), {
      headers,
    });
  } catch (error) {
    return erroInterno(req, error, "wave-cancel");
  }
});
