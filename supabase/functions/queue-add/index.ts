import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Enfileira um job em `job_queue`. Deduplica por `queue_name + job_type +
 * payload.idempotency_key` quando a chave vem no payload: reprocessar a mesma
 * origem não cria dois jobs.
 */
const Schema = z.object({
  queue_name: z.string().min(1).max(80).default("default"),
  job_type: z.string().min(1).max(80),
  payload: z.record(z.unknown()).optional(),
  priority: z.number().int().min(0).max(100).optional(),
  scheduled_at: z.string().max(40).optional(),
  max_attempts: z.number().int().min(1).max(10).optional(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const { queue_name, job_type, payload, priority, scheduled_at, max_attempts } = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const criador = await usuarioDaSessao(req);
    const chave = payload?.idempotency_key;

    if (typeof chave === "string" && chave) {
      const { data: existente, error: erroBusca } = await supabase
        .from("job_queue")
        .select("id, status, scheduled_at")
        .eq("queue_name", queue_name)
        .eq("job_type", job_type)
        .contains("payload", { idempotency_key: chave })
        .in("status", ["pending", "processing"])
        .limit(1)
        .maybeSingle();
      if (erroBusca) throw erroBusca;
      if (existente) {
        return new Response(
          JSON.stringify({ success: true, deduplicado: true, job: existente }),
          { headers },
        );
      }
    }

    const { data: job, error } = await supabase
      .from("job_queue")
      .insert({
        queue_name,
        job_type,
        payload: payload ?? {},
        priority: priority ?? 0,
        scheduled_at: scheduled_at ?? new Date().toISOString(),
        max_attempts: max_attempts ?? 3,
        status: "pending",
        created_by: criador,
      })
      .select("id, queue_name, job_type, status, scheduled_at, priority")
      .single();
    if (error) throw error;

    return new Response(JSON.stringify({ success: true, deduplicado: false, job }), {
      status: 201,
      headers,
    });
  } catch (error) {
    return erroInterno(req, error, "queue-add");
  }
});
