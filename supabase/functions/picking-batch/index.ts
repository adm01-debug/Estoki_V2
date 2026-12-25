import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
/**
 * Monta uma onda de separacao a partir de tarefas pendentes sem onda.
 *
 * Antes era stub. Aceita `tarefa_ids` explicitos ou, sem eles, pega as N
 * tarefas de separacao mais antigas em `pendente` ainda sem onda — o caso de
 * uso do supervisor: "junta as proximas 10 e libera".
 *
 * Guarda: tarefa que ja pertence a outra onda e recusada (nao rouba trabalho
 * de onda em andamento).
 */
const BatchSchema = z.object({
  codigo: z.string().trim().min(1).max(60),
  tarefa_ids: z.array(z.string().uuid()).min(1).max(200).optional(),
  quantidade: z.number().int().min(1).max(200).optional(),
  zona_alvo: z.string().max(100).optional(),
  prioridade: z.enum(["baixa", "media", "alta", "urgente"]).optional(),
  responsavel_id: z.string().uuid().optional(),
}).refine((d) => d.tarefa_ids || d.quantidade, {
  message: "informe tarefa_ids ou quantidade",
});

Deno.serve(async (req) => {
  const cabecalhos = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  if (req.method === "OPTIONS") return new Response(null, { headers: cabecalhos });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, BatchSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const { data: existente } = await supabase
      .from("ondas_separacao")
      .select("id")
      .eq("codigo", dados.codigo)
      .maybeSingle();
    if (existente) return erro(req, 409, CODIGOS.CONFLICT, `onda com codigo '${dados.codigo}' ja existe`);

    let consulta = supabase
      .from("tarefas")
      .select("id, onda_id, status")
      .eq("tipo", "separacao")
      .eq("status", "pendente")
      .is("onda_id", null)
      .order("created_at")
      .limit(200);
    if (dados.tarefa_ids) consulta = consulta.in("id", dados.tarefa_ids);
    else consulta = consulta.limit(dados.quantidade!);

    const { data: tarefas, error: erroTarefas } = await consulta;
    if (erroTarefas) throw erroTarefas;
    if (!tarefas || tarefas.length === 0) {
      return erro(req, 409, CODIGOS.CONFLICT, "nenhuma tarefa de separacao pendente e sem onda para agrupar");
    }
    if (dados.tarefa_ids && tarefas.length !== dados.tarefa_ids.length) {
      return erro(
        req,
        409,
        CODIGOS.CONFLICT,
        "alguma tarefa informada nao esta pendente, nao e separacao ou ja pertence a outra onda",
      );
    }

    const { data: onda, error: erroOnda } = await supabase
      .from("ondas_separacao")
      .insert({
        codigo: dados.codigo,
        zona_alvo: dados.zona_alvo ?? null,
        prioridade: dados.prioridade ?? "media",
        responsavel_id: dados.responsavel_id ?? null,
        status: "pendente",
        total_tarefas: tarefas.length,
        tarefas_concluidas: 0,
      })
      .select("id, codigo, total_tarefas")
      .single();
    if (erroOnda) throw erroOnda;

    const { error: erroAtribuir } = await supabase
      .from("tarefas")
      .update({ onda_id: onda.id, updated_at: new Date().toISOString() })
      .in("id", tarefas.map((t) => t.id));
    if (erroAtribuir) {
      await supabase.from("ondas_separacao").delete().eq("id", onda.id);
      throw erroAtribuir;
    }

    return new Response(
      JSON.stringify({
        success: true,
        function: "picking-batch",
        onda,
        tarefas_atribuidas: tarefas.map((t) => t.id),
      }),
      { status: 201, headers: cabecalhos },
    );
  } catch (error) {
    return erroInterno(req, error, "picking-batch");
  }
});
