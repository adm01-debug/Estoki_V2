import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { registrarRodadaCron } from "../_shared/integration-log.ts";
import { CleanupOldDataSchema } from "../_shared/schemas.ts";

/**
 * Limpeza diaria com a mesma regra do `cleanup-old-data`, mas liberada para o
 * cron (`exigirSessaoOuCron`). Antes era so um eco do payload: nenhum expurgo
 * acontecia quando o cron chamava, e o `cleanup-old-data` continuava sendo a
 * unica via, exigindo admin.
 *
 * Retencoes: `days` (padrao 30) para `alertas_historico` e `notificacoes` lidas;
 * 90 dias fixos para `integration_logs`; 30 dias para `webhook_events` ja
 * processados (o replay administrativo ainda enxerga o que deu erro).
 */
const Schema = CleanupOldDataSchema.optional().default({ days: 30 });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  );

  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const days = parsed.data.days;

    const dataLimite = (dias: number) => {
      const d = new Date();
      d.setDate(d.getDate() - dias);
      return d.toISOString();
    };

    const { count: logs, error: erroLogs } = await supabase
      .from("alertas_historico")
      .delete({ count: "exact" })
      .lt("created_at", dataLimite(days));
    if (erroLogs) throw erroLogs;

    const { count: notificacoes, error: erroNotificacoes } = await supabase
      .from("notificacoes")
      .delete({ count: "exact" })
      .eq("lida", true)
      .lt("created_at", dataLimite(days));
    if (erroNotificacoes) throw erroNotificacoes;

    const { count: integracoes, error: erroIntegracoes } = await supabase
      .from("integration_logs")
      .delete({ count: "exact" })
      .lt("created_at", dataLimite(90));
    if (erroIntegracoes) throw erroIntegracoes;

    const { count: eventos, error: erroEventos } = await supabase
      .from("webhook_events")
      .delete({ count: "exact" })
      .eq("status", "processado")
      .lt("created_at", dataLimite(30));
    if (erroEventos) throw erroEventos;

    const resumo = {
      alertas_historico: logs ?? 0,
      notificacoes: notificacoes ?? 0,
      integration_logs: integracoes ?? 0,
      webhook_events: eventos ?? 0,
    };
    await registrarRodadaCron(supabase, "scheduler-cleanup", { ok: true, detalhe: resumo });

    return new Response(
      JSON.stringify({ success: true, retencao_dias: days, removidos: resumo }),
      { headers },
    );
  } catch (error) {
    await registrarRodadaCron(supabase, "scheduler-cleanup", {
      ok: false,
      erro: error instanceof Error ? error.message : String(error),
    });
    return erroInterno(req, error, "scheduler-cleanup");
  }
});
