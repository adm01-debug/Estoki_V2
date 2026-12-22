// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno } from "../_shared/envelope.ts";
import { QueueAddSchema } from "../_shared/schemas.ts";

/**
 * Enfileira um job em `job_queue`. Antes esta rota nao gravava nada: validava o corpo generico e
 * devolvia o proprio payload com `success: true`, entao quem enfileirava lia "sucesso" e nenhum
 * job existia. `job_type` fora dos tipos com executor (`_shared/fila.ts`) e recusado aqui, para a
 * fila nao acumular trabalho que ninguem sabe executar.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, QueueAddSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data, error } = await supabase
      .from("job_queue")
      .insert({
        queue_name: dados.queue_name ?? "default",
        job_type: dados.job_type,
        payload: dados.payload,
        priority: dados.priority ?? 0,
        scheduled_at: dados.scheduled_at ?? new Date().toISOString(),
        max_attempts: dados.max_attempts ?? 3,
        created_by: await usuarioDaSessao(req),
      })
      .select("id, queue_name, job_type, status, scheduled_at")
      .single();

    if (error) {
      console.error(`[queue-add] ${error.message}`);
      return erro(req, 500, "INTERNAL_ERROR", "Nao foi possivel enfileirar o job");
    }

    return new Response(JSON.stringify({ success: true, function: "queue-add", job: data }), {
      status: 201,
      headers,
    });
  } catch (error) {
    return erroInterno(req, error, "queue-add");
  }
});
