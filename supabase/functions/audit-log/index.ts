const startTime = performance.now();
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirAdmin } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { AuditLogSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  // Guarda de PAPEL, nao so de sessao: esta funcao grava e le a trilha de auditoria com
  // service_role (BYPASSRLS), entao sessao de operador nao basta.
  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
  );

  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput(AuditLogSchema, raw);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const payload = v.data;

    switch (payload.action) {
      case "log": {
        const escrita = payload.data;
        // `changes` NAO existe em public.audit_log (as colunas sao `old_values` e
        // `new_values`, ver src/integrations/supabase/types.ts:581-598): o insert
        // anterior quebrava em runtime. Como a funcao nao tem chamador, ninguem viu.
        const { data: log, error } = await supabase
          .from("audit_log")
          .insert({
            // Autoria vem do token, nunca do corpo: antes qualquer sessao gravava
            // trilha no nome de outro usuario. Em chamada interna (cron/service
            // role) nao ha usuario, e a coluna e nullable.
            user_id: aut.userId,
            action: escrita.action,
            entity_type: escrita.entity_type,
            entity_id: escrita.entity_id ?? null,
            entity_label: escrita.entity_label ?? null,
            old_values: escrita.old_values ?? null,
            new_values: escrita.new_values ?? null,
            metadata: escrita.metadata ?? null,
            // Origem medida no servidor; o cliente nao tem como saber o proprio IP.
            ip_address: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
            user_agent: req.headers.get("user-agent") ?? null,
          })
          .select()
          .single();
        if (error) throw error;

        const duration = performance.now() - startTime;
        console.info(`[Tracing] Audit log created in ${duration.toFixed(2)}ms`);

        return new Response(JSON.stringify({ success: true, log }), {
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });
      }
      case "query": {
        const {
          user_id,
          entity_type,
          entity_id,
          action: filterAction,
          start_date,
          end_date,
          limit,
        } = payload.data;
        let query = supabase
          .from("audit_log")
          .select("*, user:profiles(full_name, email)")
          .order("created_at", { ascending: false })
          // `?? 100` so por causa do tipo: `validateInput` usa `z.ZodSchema<T>`
          // (entrada = saida), entao o `.default(100)` do schema nao aparece no
          // tipo, embora valha em runtime. Mesmo valor do default, de proposito.
          .limit(limit ?? 100);
        if (user_id) query = query.eq("user_id", user_id);
        if (entity_type) query = query.eq("entity_type", entity_type);
        if (entity_id) query = query.eq("entity_id", entity_id);
        if (filterAction) query = query.eq("action", filterAction);
        if (start_date) query = query.gte("created_at", start_date);
        if (end_date) query = query.lte("created_at", end_date);
        const { data: logs, error } = await query;
        if (error) throw error;
        return new Response(JSON.stringify({ success: true, logs }), {
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });
      }
    }
  } catch (error) {
    return erroInterno(req, error, "audit-log");
  }
});
