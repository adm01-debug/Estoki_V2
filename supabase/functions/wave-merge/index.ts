import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

import { exigirSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";

/**
 * Funde uma onda de separacao em outra (o inverso de `wave-split`).
 *
 * Regra: as tarefas `pendente` ou `em_andamento` da onda de origem passam para a
 * onda de destino; a origem fica `cancelada` com `total_tarefas = 0`. Tarefa
 * `concluida`/`cancelada` nao se move: o trabalho ja foi feito e mudar o `onda_id`
 * reescreveria o historico de produtividade do operador.
 *
 * Ambas as ondas precisam pertencer ao mesmo tenant — merge entre tenants vazaria
 * tarefa de um cliente para o outro.
 */
const WaveMergeSchema = z.object({
  onda_origem_id: z.string().uuid(),
  onda_destino_id: z.string().uuid(),
});

const ABERTAS = new Set(["pendente", "em_andamento"]);

// O `SupabaseClient` generico do esm.sh nao bate com a inferencia local de createClient.
type Cliente = { from: ReturnType<typeof createClient>["from"] };

async function contarTarefas(supabase: Cliente, ondaId: string) {
  const { count, error } = await supabase
    .from("tarefas")
    .select("id", { count: "exact", head: true })
    .eq("onda_id", ondaId);
  if (error) throw error;
  return count ?? 0;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST"]);

  const semSessao = await exigirSessao(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, WaveMergeSchema);
    if (!parsed.ok) return parsed.resposta;
    const dados = parsed.data;

    if (dados.onda_origem_id === dados.onda_destino_id) {
      return erro(req, 422, "VALIDATION_ERROR", "origem e destino sao a mesma onda");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const { data: ondas, error: erroOndas } = await supabase
      .from("ondas_separacao")
      .select("id, codigo, status, tenant_id")
      .in("id", [dados.onda_origem_id, dados.onda_destino_id]);
    if (erroOndas) throw erroOndas;

    const origem = ondas?.find((o) => o.id === dados.onda_origem_id);
    const destino = ondas?.find((o) => o.id === dados.onda_destino_id);
    if (!origem) return erro(req, 404, "NOT_FOUND", "onda de origem nao encontrada");
    if (!destino) return erro(req, 404, "NOT_FOUND", "onda de destino nao encontrada");

    if (origem.tenant_id !== destino.tenant_id) {
      return erro(req, 409, "CONFLICT", "ondas pertencem a tenants diferentes");
    }
    if (!ABERTAS.has(origem.status)) {
      return erro(
        req,
        409,
        "CONFLICT",
        `onda ${origem.codigo} esta '${origem.status}' e nao aceita merge`,
      );
    }
    if (!ABERTAS.has(destino.status)) {
      return erro(
        req,
        409,
        "CONFLICT",
        `onda ${destino.codigo} esta '${destino.status}' e nao aceita merge`,
      );
    }

    const { data: tarefas, error: erroTarefas } = await supabase
      .from("tarefas")
      .select("id, status")
      .eq("onda_id", dados.onda_origem_id);
    if (erroTarefas) throw erroTarefas;
    if (!tarefas || tarefas.length === 0) {
      return erro(req, 409, "CONFLICT", "onda de origem nao tem tarefas para mover");
    }

    const moveis = tarefas.filter((t) => ABERTAS.has(t.status)).map((t) => t.id);
    if (moveis.length === 0) {
      return erro(
        req,
        409,
        "CONFLICT",
        "todas as tarefas da origem ja foram concluidas ou canceladas",
      );
    }

    const agora = new Date().toISOString();
    const { error: erroMover } = await supabase
      .from("tarefas")
      .update({ onda_id: dados.onda_destino_id, updated_at: agora })
      .in("id", moveis);
    if (erroMover) throw erroMover;

    const { error: erroFechar } = await supabase
      .from("ondas_separacao")
      .update({ status: "cancelada", total_tarefas: 0, updated_at: agora })
      .eq("id", dados.onda_origem_id);
    if (erroFechar) throw erroFechar;

    const totalDestino = await contarTarefas(supabase, dados.onda_destino_id);
    const { error: erroTotal } = await supabase
      .from("ondas_separacao")
      .update({ total_tarefas: totalDestino, updated_at: agora })
      .eq("id", dados.onda_destino_id);
    if (erroTotal) throw erroTotal;

    return new Response(
      JSON.stringify({
        success: true,
        function: "wave-merge",
        origem: { id: origem.id, codigo: origem.codigo, status: "cancelada" },
        destino: { id: destino.id, codigo: destino.codigo, tarefas: totalDestino },
        movidas: moveis.length,
        mantidas_por_estado_final: tarefas.length - moveis.length,
      }),
      { headers: { ...getCorsHeaders(req), "Content-Type": "application/json" } },
    );
  } catch (error) {
    return erroInterno(req, error, "wave-merge");
  }
});
