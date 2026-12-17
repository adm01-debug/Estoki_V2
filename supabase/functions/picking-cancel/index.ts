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
    // A RPC valida `auth.uid()` (e o tenant): com service_role ela sempre respondia
    // "Nao autenticado". O client leva o JWT de quem chamou.
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } } },
    );
    const { data: resultado, error } = await supabase.rpc("cancelar_tarefa_picking", {
      p_tarefa_id: raw?.tarefa_id ?? null,
      p_motivo: raw?.motivo ?? null,
    });
    if (error) return erroInterno(req, error, "picking-cancel");
    return new Response(JSON.stringify({ success: true, function: "picking-cancel", resultado }), {
      headers,
    });
  } catch (error) {
    return erroInterno(req, error, "picking-cancel");
  }
});
