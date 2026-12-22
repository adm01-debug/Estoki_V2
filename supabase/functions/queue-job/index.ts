import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

<<<<<<< HEAD
import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno } from "../_shared/envelope.ts";
import { QueueJobIdSchema } from "../_shared/schemas.ts";
=======
import { exigirSessaoOuCron, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Consulta um job: sem `job_id` devolve a fila filtrada (painel de fila).
 * GET ?id= também vale, para não obrigar POST em leitura.
 */
const Schema = z.object({
  job_id: z.string().uuid().optional(),
  status: z.enum(["pending", "processing", "completed", "failed", "cancelled"]).optional(),
  queue_name: z.string().max(80).optional(),
  job_type: z.string().max(80).optional(),
  limit: z.number().int().min(1).max(200).optional(),
});
>>>>>>> b28a3be1f (feat(edge): 38 cascas viram logica real (estoque, inventario, kpis, fila, frete, nfe, importacao, webhooks, schedulers, rate limit))

/**
 * Consulta um job da fila. Antes devolvia o payload recebido com `success: true` e nunca lia a
 * tabela — o `id` enviado nao era procurado em lugar nenhum.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
<<<<<<< HEAD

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
=======
  if (req.method !== "POST" && req.method !== "GET") return metodoNaoPermitido(req, ["POST", "GET", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    let filtro: z.infer<typeof Schema> = {};
    if (req.method === "POST") {
      const parsed = await corpoValidado(req, Schema);
      if (!parsed.ok) return parsed.resposta;
      filtro = parsed.data;
    } else {
      const url = new URL(req.url);
      filtro = {
        job_id: url.searchParams.get("id") ?? undefined,
        status: (url.searchParams.get("status") as z.infer<typeof Schema>["status"]) ?? undefined,
        queue_name: url.searchParams.get("queue_name") ?? undefined,
        job_type: url.searchParams.get("job_type") ?? undefined,
      };
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    if (filtro.job_id) {
      const { data, error } = await supabase.from("job_queue").select("*").eq("id", filtro.job_id).maybeSingle();
      if (error) throw error;
      if (!data) return erro(req, 404, CODIGOS.NOT_FOUND, `Job ${filtro.job_id} não encontrado.`);
      return new Response(JSON.stringify({ success: true, job: data }), { headers });
    }

    let consulta = supabase
      .from("job_queue")
      .select("id, queue_name, job_type, status, priority, attempts, max_attempts, scheduled_at, started_at, completed_at, error, created_at")
      .order("scheduled_at", { ascending: true })
      .limit(filtro.limit ?? 50);
    if (filtro.status) consulta = consulta.eq("status", filtro.status);
    if (filtro.queue_name) consulta = consulta.eq("queue_name", filtro.queue_name);
    if (filtro.job_type) consulta = consulta.eq("job_type", filtro.job_type);

    const { data, error } = await consulta;
    if (error) throw error;

    return new Response(JSON.stringify({ success: true, total: (data ?? []).length, jobs: data ?? [] }), {
>>>>>>> b28a3be1f (feat(edge): 38 cascas viram logica real (estoque, inventario, kpis, fila, frete, nfe, importacao, webhooks, schedulers, rate limit))
      headers,
    });
  } catch (error) {
    return erroInterno(req, error, "queue-job");
  }
});
