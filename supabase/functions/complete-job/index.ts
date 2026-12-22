// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSupervisao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders, handleCors } from "../_shared/cors.ts";
import { CompleteJobSchema, validateInput } from "../_shared/schemas.ts";
import { erroInterno, semValidacao } from "../_shared/envelope.ts";
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  // Guarda de PAPEL, nao so de sessao: esta funcao fecha job de fila com
  // service_role (BYPASSRLS), entao sessao de operador nao basta.
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  try {
    const body = await req.json().catch(() => ({}));
    const v = validateInput(CompleteJobSchema, body);
    if (!v.success) return semValidacao(req, v.details ?? {}, "Dados invalidos");
    const { jobId, status, result, error: jobError } = v.data;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );
    // F172: o dono do fechamento era qualquer coisa que o corpo mandasse (ou nada). Agora vem
    // da sessao verificada: `worker_id` registra quem de fato fechou o job e `created_by` so e
    // preenchido quando o job nao tem dono. O corpo nao consegue mais falsificar o autor.
    const ator = await usuarioDaSessao(req);
    const updateData: any = { status, completed_at: new Date().toISOString() };
    if (ator) updateData.worker_id = ator;
    if (result) updateData.result = result;
    if (jobError) updateData.error = jobError;
    const { data, error } = await supabase
      .from("job_queue")
      .update(updateData)
      .eq("id", jobId)
      .select()
      .single();
    if (error) throw error;
    return new Response(JSON.stringify({ job: data }), {
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
  } catch (error) {
    // Era 400 com `error.message` cru: exceção de servidor chegava ao cliente como
    // "você digitou errado" e vazava nome de tabela. `erroInterno` responde 500 do
    // envelope e manda a mensagem real só para o log.
    return erroInterno(req, error, "complete-job");
  }
});
