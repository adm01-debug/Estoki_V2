// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno } from "../_shared/envelope.ts";
import { QueueJobIdSchema } from "../_shared/schemas.ts";

/**
 * Consulta um job da fila. Antes devolvia o payload recebido com `success: true` e nunca lia a
 * tabela — o `id` enviado nao era procurado em lugar nenhum.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, QueueJobIdSchema, "Dados invalidos");
    if (!parsed.ok) return parsed.resposta;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    const { data, error } = await supabase
      .from("job_queue")
      .select(
        "id, queue_name, job_type, status, priority, attempts, max_attempts, scheduled_at, started_at, completed_at, result, error, created_at",
      )
      .eq("id", parsed.data.id)
      .maybeSingle();

    if (error) {
      console.error(`[queue-job] ${error.message}`);
      return erro(req, 500, "INTERNAL_ERROR", "Nao foi possivel ler o job");
    }
    if (!data) return erro(req, 404, "NOT_FOUND", "Job nao encontrado");

    return new Response(JSON.stringify({ success: true, function: "queue-job", job: data }), {
      headers,
    });
  } catch (error) {
    return erroInterno(req, error, "queue-job");
  }
});
