import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirAdmin } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { CleanupOldDataSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: getCorsHeaders(req) });
  }

  // Guarda de PAPEL, nao so de sessao: esta funcao apaga linhas de alertas_historico e notificacoes com
  // service_role (BYPASSRLS), entao sessao de operador nao basta.
  const aut = await exigirAdmin(req);
  if (aut instanceof Response) return aut;

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const raw = await req.json().catch(() => ({}));
    const validation = validateInput<z.infer<typeof CleanupOldDataSchema>>(
      CleanupOldDataSchema,
      raw,
    );
    if (!validation.success) {
      return semValidacao(req, validation.details, validation.error);
    }
    const { days } = validation.data;
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    // `delete({ count: "exact" })` e a forma suportada no supabase-js v2; o
    // `.select("*", { count })` que estava aqui nao existe no tipo do builder de
    // delete e por isso o `deno check` desta funcao estava vermelho.
    // F266: alerta ativo ou reconhecido ainda esta na fila do operador; apagar por idade
    // sumia com o alerta antes de alguem tratar. O expurgo so alcanca os ja encerrados.
    // service_role ignora RLS: admin com sessao so apaga o que e do proprio tenant.
    // Cron e service role (tenantId nulo) continuam expurgando tudo.
    const doTenant = <T extends { eq(coluna: string, valor: string): T }>(q: T): T =>
      aut.tenantId ? q.eq("tenant_id", aut.tenantId) : q;

    const { count: logsDeleted, error: erroLogs } = await doTenant(
      supabase
        .from("alertas_historico")
        .delete({ count: "exact" })
        .in("status", ["resolvido", "ignorado"])
        .lt("created_at", cutoffDate.toISOString()),
    );
    if (erroLogs) throw erroLogs;

    const { count: notifsDeleted, error: erroNotifs } = await doTenant(
      supabase
        .from("notificacoes")
        .delete({ count: "exact" })
        .eq("lida", true)
        .lt("created_at", cutoffDate.toISOString()),
    );
    if (erroNotifs) throw erroNotifs;

    // Etapa 127: expurgo de integration_logs com retencao fixa de 90 dias.
    // Prazo separado do parametro `days` (que e para alertas/notificacoes) porque
    // logs de integracao tem obrigacao de rastreabilidade de 90 dias.
    const cutoffIntegrationLogs = new Date();
    cutoffIntegrationLogs.setDate(cutoffIntegrationLogs.getDate() - 90);
    const { count: integrationLogsDeleted, error: erroIntegrationLogs } = await doTenant(
      supabase
        .from("integration_logs")
        .delete({ count: "exact" })
        .lt("created_at", cutoffIntegrationLogs.toISOString()),
    );
    if (erroIntegrationLogs) throw erroIntegrationLogs;

    return new Response(
      JSON.stringify({
        success: true,
        cleaned: {
          logs: logsDeleted || 0,
          notifications: notifsDeleted || 0,
          integration_logs: integrationLogsDeleted || 0,
        },
        cutoffDate: cutoffDate.toISOString(),
        cutoffIntegrationLogs: cutoffIntegrationLogs.toISOString(),
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      },
    );
  } catch (error) {
    return erroInterno(req, error, "cleanup-old-data");
  }
});
