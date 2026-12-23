import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Agenda um job na `job_queue` para o worker (`process-queue`) executar.
 *
 * Antes esta funcao respondia 200 com o proprio payload e nada era agendado —
 * a tela que promete "agendar" gravava nada. Agora:
 * - `job_type` tem de ter executor no worker (`process-queue`), senao o job
 *   ficaria eternamente `pending`; recusa com a lista do que existe;
 * - `idempotency_key` no payload deduplica contra jobs abertos iguais;
 * - `scheduled_at` aceita data futura (agenda) ou vazio (roda ja);
 * - devolve o job criado, com `scheduled_at` em ISO.
 */
const EXECUTORES = ["recalculate_kpis", "sync_inventory", "cleanup", "send_email", "notify_user"];

const Schema = z.object({
  job_type: z.string().min(1).max(80),
  queue_name: z.string().min(1).max(80).optional(),
  payload: z.record(z.unknown()).optional(),
  priority: z.number().int().min(0).max(100).optional(),
  scheduled_at: z.string().datetime().optional(),
  max_attempts: z.number().int().min(1).max(20).optional(),
  idempotency_key: z.string().min(1).max(160).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const d = parsed.data;
    if (!EXECUTORES.includes(d.job_type)) {
      return erro(req, 422, CODIGOS.VALIDATION_ERROR, `job_type "${d.job_type}" nao tem executor no worker.`, {
        executores: EXECUTORES,
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const queueName = d.queue_name ?? "default";
    const payload: Record<string, unknown> = { ...(d.payload ?? {}) };
    const chave = d.idempotency_key ?? (typeof payload.idempotency_key === "string" ? payload.idempotency_key : null);
    if (chave) payload.idempotency_key = chave;

    if (chave) {
      const { data: existente, error: erroDup } = await supabase
        .from("job_queue")
        .select("id, status, job_type, queue_name, scheduled_at")
        .eq("queue_name", queueName)
        .eq("job_type", d.job_type)
        .in("status", ["pending", "processing"])
        .contains("payload", { idempotency_key: chave })
        .maybeSingle();
      if (erroDup) throw erroDup;
      if (existente) {
        return new Response(
          JSON.stringify({ success: true, deduplicado: true, job: existente }),
          { headers },
        );
      }
    }

    const { data: job, error: erroInsert } = await supabase
      .from("job_queue")
      .insert({
        queue_name: queueName,
        job_type: d.job_type,
        payload,
        priority: d.priority ?? 0,
        max_attempts: d.max_attempts ?? 3,
        scheduled_at: d.scheduled_at ?? new Date().toISOString(),
        created_by: await usuarioDaSessao(req),
      })
      .select("id, queue_name, job_type, status, priority, scheduled_at, max_attempts, payload")
      .single();
    if (erroInsert) throw erroInsert;

    return new Response(
      JSON.stringify({ success: true, deduplicado: false, job }),
      { status: 201, headers },
    );
  } catch (error) {
    return erroInterno(req, error, "schedule-task");
  }
});
