// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { GenericPayloadSchema, validateInput } from "../_shared/schemas.ts";
import { mensagemDeErro, semValidacao } from "../_shared/envelope.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: getCorsHeaders(req) });
  }

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    const __raw = await req.json();
    const __v = validateInput(GenericPayloadSchema, __raw);
    if (!__v.success) return semValidacao(req, __v.details ?? {}, "Dados invalidos");
    // F181: desestruturar de `__raw` ignorava o resultado da validacao (corpo nao-objeto virava
    // `{}` silenciosamente); `__v.data` e o payload que passou pelo schema.
    const corpo = (__v.data ?? {}) as {
      job_id?: string;
      max_retries?: number;
      backoff_minutes?: number;
    };
    const { job_id, max_retries = 3, backoff_minutes = 5 } = corpo;

    let query = supabase.from("job_queue").select("*").eq("status", "failed");

    if (job_id) {
      query = query.eq("id", job_id);
    } else {
      query = query.lt("attempts", max_retries);
    }

    const { data: failedJobs, error: fetchError } = await query;
    if (fetchError) throw fetchError;

    const retried = [];

    for (const job of failedJobs || []) {
      // F181: antes usava `max_retries` do corpo, mas o teto real de cada job esta em
      // `job_queue.max_attempts` (default 3). O corpo agora so pode baixar esse teto, nunca subi-lo.
      const limite = Math.min(max_retries, job.max_attempts ?? max_retries);
      if ((job.attempts ?? 0) >= limite) continue;

      const nextAttempt = new Date(
        Date.now() + backoff_minutes * 60 * 1000 * Math.pow(2, job.attempts),
      );

      const { error: updateError } = await supabase
        .from("job_queue")
        .update({
          status: "pending",
          scheduled_at: nextAttempt.toISOString(),
          error: null,
          // F181: `job_queue` nao tem `retry_count` (so `attempts` + `max_attempts`). O update
          // falhava em toda linha e o job nunca voltava para `pending`, mas a resposta dizia
          // `retried_count: 0` sem erro. `attempts` e a coluna que o worker incrementa.
          attempts: (job.attempts || 0) + 1,
        })
        .eq("id", job.id);

      if (updateError) throw updateError;
      retried.push({
        job_id: job.id,
        attempt: (job.attempts ?? 0) + 1,
        scheduled_for: nextAttempt.toISOString(),
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        retried_count: retried.length,
        jobs: retried,
      }),
      {
        headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      },
    );
  } catch (error: unknown) {
    return new Response(JSON.stringify({ error: mensagemDeErro(error) }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
      status: 400,
    });
  }
});
