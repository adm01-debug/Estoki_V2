import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
import { registrarRodadaCron } from "../_shared/integration-log.ts";

/**
 * Pacote diario do armazem: enfileira na `job_queue` os jobs do dia (um por
 * tipo, com chave de idempotencia por data) e dispara `cron-daily`
 * (alertas de estoque baixo + reposicao). Antes era eco de payload e a
 * "rotina diaria" nao existia.
 *
 * O enfileiramento usa a propria tabela, sem chamar `schedule-task` por HTTP:
 * cron nao tem sessao de usuario, e `schedule-task` exige uma.
 */
const JOBS_DO_DIA = [
  { job_type: "sync_inventory", priority: 5 },
  { job_type: "recalculate_kpis", priority: 3 },
] as const;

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
    const hoje = new Date().toISOString().slice(0, 10);
    const enfileirados: unknown[] = [];
    const deduplicados: string[] = [];

    for (const job of JOBS_DO_DIA) {
      const chave = `${job.job_type}:${hoje}`;
      const { data: existente, error: erroBusca } = await supabase
        .from("job_queue")
        .select("id")
        .eq("job_type", job.job_type)
        .in("status", ["pending", "processing", "completed"])
        .contains("payload", { idempotency_key: chave })
        .limit(1)
        .maybeSingle();
      if (erroBusca) throw erroBusca;
      if (existente) {
        deduplicados.push(job.job_type);
        continue;
      }
      const { data: criado, error: erroInsert } = await supabase
        .from("job_queue")
        .insert({
          queue_name: "daily",
          job_type: job.job_type,
          payload: { idempotency_key: chave, origem: "scheduler-daily-tasks" },
          priority: job.priority,
        })
        .select("id, job_type, status")
        .single();
      if (erroInsert) throw erroInsert;
      enfileirados.push(criado);
    }

    let cronDaily: { status: number; ok: boolean; corpo?: unknown } | null = null;
    try {
      const resposta = await fetchExterno(
        `${Deno.env.get("SUPABASE_URL") ?? ""}/functions/v1/cron-daily`,
        {
          servico: "interno",
          timeoutMs: 30_000,
          falharEmErroHttp: false,
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""}`,
          },
          body: "{}",
        },
      );
      const texto = await resposta.text();
      let corpo: unknown = texto.slice(0, 300);
      try {
        corpo = JSON.parse(texto);
      } catch {
        // mantem o trecho
      }
      cronDaily = { status: resposta.status, ok: resposta.ok, corpo };
    } catch (e) {
      cronDaily = { status: 0, ok: false, corpo: e instanceof Error ? e.message : String(e) };
    }

    const ok = cronDaily.ok;
    await registrarRodadaCron(supabase, "scheduler-daily-tasks", {
      ok,
      detalhe: { enfileirados: enfileirados.length, deduplicados, cron_daily: cronDaily.status },
    });

    return new Response(
      JSON.stringify({
        success: ok,
        data: hoje,
        jobs_enfileirados: enfileirados,
        jobs_ja_agendados: deduplicados,
        cron_daily: cronDaily,
      }),
      { status: ok ? 200 : 207, headers },
    );
  } catch (error) {
    await registrarRodadaCron(supabase, "scheduler-daily-tasks", {
      ok: false,
      erro: error instanceof Error ? error.message : String(error),
    });
    return erroInterno(req, error, "scheduler-daily-tasks");
  }
});
