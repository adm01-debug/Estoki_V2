import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessao, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
  semValidacao,
} from "../_shared/envelope.ts";
import { PickingAssignSchema } from "../_shared/schemas.ts";

/**
 * Atribui tarefas de separação a um operador.
 * Antes usava `users` (`role`, `status`, `current_tasks`) e `pick_lists` —
 * nenhuma existe. Agora lê `user_roles` (papel) e `profiles` (nome), e
 * distribui as `tarefas` pendentes do tipo separação, que é a tabela que o
 * app usa (`src/services`/kanban de tarefas).
 */
type Cliente = any;

const PAPEIS_OPERADOR = ["operador", "separador", "picker", "estoque", "admin", "gestor"];

async function cargaAtual(supabase: Cliente): Promise<Map<string, number>> {
  const { data, error } = await supabase
    .from("tarefas")
    .select("operador_id")
    .in("status", ["pendente", "em_andamento", "atribuida"])
    .not("operador_id", "is", null);
  if (error) throw error;
  const carga = new Map<string, number>();
  for (const linha of (data ?? []) as { operador_id: string }[]) {
    carga.set(linha.operador_id, (carga.get(linha.operador_id) ?? 0) + 1);
  }
  return carga;
}

async function operadoresDisponiveis(
  supabase: Cliente,
): Promise<{ id: string; nome: string | null }[]> {
  const { data: papeis, error: erroPapeis } = await supabase
    .from("user_roles")
    .select("user_id, role")
    .in("role", PAPEIS_OPERADOR);
  if (erroPapeis) throw erroPapeis;

  const ids = [...new Set(((papeis ?? []) as { user_id: string }[]).map((p) => p.user_id))];
  if (!ids.length) return [];

  const { data: perfis, error: erroPerfis } = await supabase
    .from("profiles")
    .select("id, nome")
    .in("id", ids);
  if (erroPerfis) throw erroPerfis;

  return ((perfis ?? []) as { id: string; nome: string | null }[]).map((perfil) => ({
    id: perfil.id,
    nome: perfil.nome,
  }));
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const recusaSemSessao = await exigirSessao(req);
  if (recusaSemSessao) return recusaSemSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const parsed = await corpoValidado(req, PickingAssignSchema);
    if (!parsed.ok) return parsed.resposta;
    const corpo = parsed.data as Record<string, unknown>;
    const operadorInformado = typeof corpo.picker_id === "string"
      ? corpo.picker_id
      : typeof corpo.operador_id === "string"
      ? corpo.operador_id
      : null;
    const tarefaId = typeof corpo.tarefa_id === "string" ? corpo.tarefa_id : null;
    const auto = corpo.auto_assign === true || !operadorInformado;
    const limite = Math.min(Math.max(Number(corpo.limite) || 5, 1), 50);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = await usuarioDaSessao(req);

    let operadorId = operadorInformado;
    if (!operadorId) {
      const operadores = await operadoresDisponiveis(supabase);
      if (!operadores.length) {
        return erro(
          req,
          422,
          CODIGOS.VALIDATION_ERROR,
          "Nenhum operador disponível em `user_roles`.",
          {
            papeis_aceitos: PAPEIS_OPERADOR,
          },
        );
      }
      const carga = await cargaAtual(supabase);
      operadores.sort((a, b) => (carga.get(a.id) ?? 0) - (carga.get(b.id) ?? 0));
      operadorId = operadores[0].id;
    }

    let selecionadas: { id: string }[];
    if (tarefaId) {
      const { data: tarefa, error: erroTarefa } = await supabase
        .from("tarefas")
        .select("id, status")
        .eq("id", tarefaId)
        .maybeSingle();
      if (erroTarefa) throw erroTarefa;
      if (!tarefa) return erro(req, 404, CODIGOS.NOT_FOUND, `Tarefa ${tarefaId} não encontrada.`);
      if (!["pendente", "atribuida"].includes(tarefa.status as string)) {
        return erro(
          req,
          422,
          CODIGOS.VALIDATION_ERROR,
          `Tarefa está "${tarefa.status}" e não aceita atribuição.`,
          {
            status_atual: tarefa.status,
          },
        );
      }
      selecionadas = [{ id: tarefa.id as string }];
    } else {
      const { data: pendentes, error: erroPendentes } = await supabase
        .from("tarefas")
        .select("id")
        .eq("status", "pendente")
        .is("operador_id", null)
        .order("prioridade", { ascending: false })
        .order("created_at", { ascending: true })
        .limit(limite);
      if (erroPendentes) throw erroPendentes;
      selecionadas = (pendentes ?? []) as { id: string }[];
    }

    if (!selecionadas.length) {
      return new Response(
        JSON.stringify({
          success: true,
          atribuidas: 0,
          operador_id: operadorId,
          mensagem: "Sem tarefas pendentes.",
        }),
        { headers },
      );
    }

    const agora = new Date().toISOString();
    const { data: atualizadas, error: erroUpdate } = await supabase
      .from("tarefas")
      .update({ operador_id: operadorId, status: "atribuida", data_atribuicao: agora })
      .in(
        "id",
        selecionadas.map((tarefa) => tarefa.id),
      )
      .select("id, tipo, status, operador_id, data_atribuicao");
    if (erroUpdate) throw erroUpdate;

    await supabase.from("audit_log").insert({
      action: "tarefas_atribuidas",
      entity_type: "tarefa",
      entity_id: selecionadas[0].id,
      entity_label: `${selecionadas.length} tarefa(s)`,
      user_id: autor,
      metadata: { operador_id: operadorId, automatico: auto, total: selecionadas.length },
    });

    return new Response(
      JSON.stringify({
        success: true,
        automatico: auto,
        operador_id: operadorId,
        atribuidas: (atualizadas ?? []).length,
        tarefas: atualizadas,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "picking-assign");
  }
});
