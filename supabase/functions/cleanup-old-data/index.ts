import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { CleanupOldDataSchema, validateInput } from "../_shared/schemas.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const raw = await req.json().catch(() => ({}));
    const validation = validateInput(CleanupOldDataSchema, raw);
    if (!validation.success) {
      return new Response(
        JSON.stringify({ error: validation.error, details: validation.details }),
        { status: 400, headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } }
      );
    }
    const { days } = validation.data;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    // Limpar logs antigos
    const { count: logsDeleted } = await supabase
      .from("alertas_historico")
      .delete()
      .lt("created_at", cutoffDate.toISOString())
      .select("*", { count: "exact", head: true });

    // Limpar notificações lidas antigas
    const { count: notifsDeleted } = await supabase
      .from("notificacoes")
      .delete()
      .eq("lida", true)
      .lt("created_at", cutoffDate.toISOString())
      .select("*", { count: "exact", head: true });

    return new Response(
      JSON.stringify({
        success: true,
        cleaned: { logs: logsDeleted || 0, notifications: notifsDeleted || 0 },
        cutoffDate: cutoffDate.toISOString(),
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  }
});
