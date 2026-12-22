// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.

import { createClient, type SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno } from "../_shared/envelope.ts";
import {
  type ClienteDeDados,
  type DependenciasExecutor,
  executarJob,
  type JobDaFila,
} from "../_shared/fila.ts";
import { fetchExterno } from "../_shared/fetch-resiliente.ts";
import { QueueProcessSchema } from "../_shared/schemas.ts";

/**
 * Worker da fila `job_queue`.
 *
 * Antes esta rota devolvia 501 de proposito: os executores anteriores fabricavam resultado
 * (`{ sent: true }` sem enviar, UUID aleatorio como relatorio, `synced_items` sorteado) e marcavam
 * o job `completed`, entao a fila esvaziava com o trabalho por fazer. Agora cada job e executado
 * por `_shared/fila.ts`; o status so muda depois que o trabalho de fato acontece.
 *
 * Falha com tentativa restante volta para `pending` com `scheduled_at` no futuro (backoff
 * exponencial), e so vira `failed` quando esgota `max_attempts`. Tipo sem executor nao e falha do
 * job: fica `pending` com o motivo em `error`, para quando o executor existir.
 */
const BACKOFF_BASE_S = 60;
const BACKOFF_MAX_S = 3600;

function clienteDeDados(supabase: SupabaseClient): ClienteDeDados {
  return {
    async marcarEnviado(id, quando) {
      const { error } = await supabase
        .from("relatorios_agendados")
        .update({ ultimo_envio: quando, updated_at: quando })
        .eq("id", id);
      if (error) throw new Error(`relatorios_agendados: ${error.message}`);
    },
    async registrarLog(registro) {
      const { error } = await supabase.from("integration_logs").insert(registro);
      if (error) console.error(`[queue-process] integration_logs: ${error.message}`);
    },
  };
}

function dependencias(supabase: SupabaseClient, workerId: string): DependenciasExecutor {
  return {
    dados: clienteDeDados(supabase),
    env: (chave) => Deno.env.get(chave),
    agora: () => new Date(),
    enviar: (url, init) =>
      fetchExterno(url, { servico: "resend", timeoutMs: 15000, falharEmErroHttp: false, ...init }),
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, QueueProcessSchema, "Dados invalidos");
    if (!parsed.ok) return parsed.resposta;

    const limite = parsed.data.limit ?? 10;
    const workerId = `queue-process-${crypto.randomUUID()}`;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    let consulta = supabase
      .from("job_queue")
      .select("id, job_type, payload, attempts, max_attempts")
      .eq("status", "pending")
      .lte("scheduled_at", new Date().toISOString())
      .order("priority", { ascending: false })
      .order("scheduled_at", { ascending: true })
      .limit(limite);
    if (parsed.data.queue_name) consulta = consulta.eq("queue_name", parsed.data.queue_name);

    const { data: pendentes, error: erroLeitura } = await consulta;
    if (erroLeitura) {
      console.error(`[queue-process] leitura: ${erroLeitura.message}`);
      return erro(req, 500, "INTERNAL_ERROR", "Nao foi possivel ler a fila");
    }

    const deps = dependencias(supabase, workerId);
    const resumo: Record<string, { processados: number; concluidos: number; falhos: number; pendentes: number; sem_executor: number }> = {};
    for (const candidato of pendentes ?? []) {
      const chave = candidato.job_type as string;
      resumo[chave] ??= { processados: 0, concluidos: 0, falhos: 0, pendentes: 0, sem_executor: 0 };

      // Claim atomico: so pega o job quem consegue move-lo de `pending` para `processing`.
      const agora = new Date().toISOString();
      const { data: claimed, error: erroClaim } = await supabase
        .from("job_queue")
        .update({ status: "processing", started_at: agora, worker_id: workerId, updated_at: agora })
        .eq("id", candidato.id)
        .eq("status", "pending")
        .select("id, job_type, payload, attempts, max_attempts")
        .maybeSingle();

      if (erroClaim) {
        console.error(`[queue-process] claim ${candidato.id}: ${erroClaim.message}`);
        continue;
      }
      if (!claimed) continue; // outro worker pegou antes

      const job = claimed as unknown as JobDaFila;
      const resultado = await executarJob(job, deps);
      const tentativa = job.attempts + 1;
      const fim = new Date();

      if (resultado.ok) {
        await supabase
          .from("job_queue")
          .update({
            status: "completed",
            attempts: tentativa,
            completed_at: fim.toISOString(),
            updated_at: fim.toISOString(),
            result: resultado.resultado ?? {},
            error: null,
          })
          .eq("id", job.id);
        resumo[chave].concluidos++;
        resumo[chave].processados++;
        continue;
      }

      if (resultado.semExecutor) {
        await supabase
          .from("job_queue")
          .update({
            status: "pending",
            started_at: null,
            worker_id: null,
            updated_at: fim.toISOString(),
            error: resultado.erro ?? "job_type sem executor",
          })
          .eq("id", job.id);
        resumo[chave].sem_executor++;
        resumo[chave].pendentes++;
        continue;
      }

      if (tentativa >= job.max_attempts) {
        await supabase
          .from("job_queue")
          .update({
            status: "failed",
            attempts: tentativa,
            completed_at: fim.toISOString(),
            updated_at: fim.toISOString(),
            error: resultado.erro ?? "falha desconhecida",
          })
          .eq("id", job.id);
        resumo[chave].falhos++;
      } else {
        const atraso = Math.min(BACKOFF_BASE_S * 2 ** (tentativa - 1), BACKOFF_MAX_S);
        await supabase
          .from("job_queue")
          .update({
            status: "pending",
            attempts: tentativa,
            started_at: null,
            worker_id: null,
            scheduled_at: new Date(fim.getTime() + atraso * 1000).toISOString(),
            updated_at: fim.toISOString(),
            error: resultado.erro ?? "falha desconhecida",
          })
          .eq("id", job.id);
        resumo[chave].pendentes++;
      }
      resumo[chave].processados++;
    }

    const total = Object.values(resumo).reduce((s, r) => s + r.processados, 0) +
      Object.values(resumo).reduce((s, r) => s + r.sem_executor, 0);

    return new Response(
      JSON.stringify({ success: true, function: "queue-process", worker_id: workerId, total, resumo }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "queue-process");
  }
});
