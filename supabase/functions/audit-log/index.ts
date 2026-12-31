const startTime = performance.now();
// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirAdmin } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { AuditLogSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  // Guarda de PAPEL, nao so de sessao: esta funcao grava e le a trilha de auditoria com
  // service_role (BYPASSRLS), entao sessao de operador nao basta.
  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  try {
    const raw = await req.json().catch(() => ({}));
    const v = validateInput<z.infer<typeof AuditLogSchema>>(AuditLogSchema, raw);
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
            // Sob service_role o default `effective_tenant_id()` e nulo e a coluna e NOT NULL.
            ...(aut.tenantId ? { tenant_id: aut.tenantId } : {}),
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
        // Sem embed de `profiles`: nao existe FK audit_log -> profiles, entao o
        // PostgREST recusava `user:profiles(...)` com 400 ("could not find a
        // relationship"). O nome vem de uma segunda consulta, juntada em memoria
        // (mesmo padrao de supabase/functions/reorder-check/index.ts:19-26).
        let query = supabase
          .from("audit_log")
          .select("*")
          .order("created_at", { ascending: false })
          // `?? 100` so por causa do tipo: `validateInput` usa `z.ZodSchema<T>`
          // (entrada = saida), entao o `.default(100)` do schema nao aparece no
          // tipo, embora valha em runtime. Teto de 500 e a convencao do repo.
          .limit(Math.min(limit ?? 100, 500));
        // service_role ignora RLS: admin so le a trilha do proprio tenant.
        if (aut.tenantId) query = query.eq("tenant_id", aut.tenantId);
        if (user_id) query = query.eq("user_id", user_id);
        if (entity_type) query = query.eq("entity_type", entity_type);
        if (entity_id) query = query.eq("entity_id", entity_id);
        if (filterAction) query = query.eq("action", filterAction);
        if (start_date) query = query.gte("created_at", start_date);
        if (end_date) query = query.lte("created_at", end_date);
        const { data: logs, error } = await query;
        if (error) throw error;

        const ids = [...new Set((logs ?? []).map((l) => l.user_id).filter(Boolean))];
        let perfilPorId = new Map<string, { full_name: string | null; email: string | null }>();
        if (ids.length > 0) {
          // Falha aqui nao derruba a consulta: responde sem os nomes.
          const { data: perfis, error: erroPerfis } = await supabase
            .from("profiles")
            .select("id, full_name:nome, email")
            .in("id", ids);
          if (erroPerfis) {
            console.warn(`[audit-log] perfis nao resolvidos: ${erroPerfis.message}`);
          } else {
            perfilPorId = new Map(
              (perfis ?? []).map((p) => [p.id, { full_name: p.full_name, email: p.email }]),
            );
          }
        }
        const logsComUsuario = (logs ?? []).map((l) => ({
          ...l,
          user: l.user_id ? perfilPorId.get(l.user_id) ?? null : null,
        }));

        return new Response(JSON.stringify({ success: true, logs: logsComUsuario }), {
          headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
        });
      }
    }
  } catch (error) {
    return erroInterno(req, error, "audit-log");
  }
});
