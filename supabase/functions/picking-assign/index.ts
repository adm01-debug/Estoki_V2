// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSupervisao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import {
  CODIGOS,
  corpoValidado,
  erro,
  erroInterno,
  metodoNaoPermitido,
  semValidacao,
} from "../_shared/envelope.ts";
import {
  atribuirTarefas,
  cargaAtual,
  operadoresDisponiveis,
  PAPEIS_OPERADOR,
  responsaveisDasTarefas,
  STATUS_ATRIBUIVEIS,
} from "../_shared/distribuicaoTarefas.ts";
import { PickingAssignSchema } from "../_shared/schemas.ts";

/**
 * Atribui tarefas de separação a um operador.
 * Antes usava `users` (`role`, `status`, `current_tasks`) e `pick_lists` —
 * nenhuma existe. Agora lê `user_roles` (papel) e `profiles` (nome), e
 * distribui as `tarefas` pendentes do tipo separação, que é a tabela que o
 * app usa (`src/services`/kanban de tarefas).
 *
 * Guarda de PAPEL (admin/supervisor), não só de sessão: a função escreve com
 * service_role (ignora RLS), então sessão de operador não pode redistribuir as
 * tarefas dos colegas. Tudo é escopado pelo tenant da sessão e, quando o corpo traz
 * `warehouse_id` (filial atual), também por filial: tarefas e operadores de outra filial
 * não entram na distribuição.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
  const aut = await exigirSupervisao(req);
  if (aut instanceof Response) return aut;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);
  // Chamada interna (cron/service role) não tem tenant: sem escopo, não escreve.
  if (!aut.tenantId) {
    return erro(req, 403, CODIGOS.FORBIDDEN, "Sessão sem tenant resolvido.");
  }
  const tenantId = aut.tenantId;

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
    const warehouseId = typeof corpo.warehouse_id === "string" ? corpo.warehouse_id : null;
    const auto = corpo.auto_assign === true || !operadorInformado;
    const limite = Math.min(Math.max(Number(corpo.limite) || 5, 1), 50);

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );
    const autor = aut.userId;

    const operadores = await operadoresDisponiveis(supabase, tenantId, warehouseId);

    // `listar_operadores`: só leitura, para a tela de distribuição (`/tarefas`). Vive aqui e não
    // numa função própria porque o projeto está no limite de funções do plano. `operadores` =
    // elegíveis ao rodízio; `responsaveis` = id → nome de TODO `operador_id` das tarefas (inclui
    // admin/supervisor), para a tela nunca mostrar UUID. O cliente não lê `user_roles` (a policy
    // só mostra a linha do próprio usuário), então a lista tem de vir da edge.
    if (corpo.listar_operadores === true) {
      const carga = await cargaAtual(supabase, tenantId, warehouseId);
      const responsaveis = await responsaveisDasTarefas(supabase, tenantId, warehouseId);
      const lista = operadores
        .map((o) => ({ id: o.id, nome: o.nome, carga: carga.get(o.id) ?? 0 }))
        .sort((a, b) => (a.nome ?? "").localeCompare(b.nome ?? "", "pt-BR"));
      return new Response(JSON.stringify({ success: true, operadores: lista, responsaveis }), {
        headers,
      });
    }

    let operadorId = operadorInformado;
    if (operadorId && !operadores.some((o) => o.id === operadorId)) {
      return erro(
        req,
        422,
        CODIGOS.VALIDATION_ERROR,
        warehouseId
          ? "O usuário informado não é operador desta filial."
          : "O usuário informado não é operador deste tenant.",
        { papeis_aceitos: PAPEIS_OPERADOR },
      );
    }
    if (!operadorId) {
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
      const carga = await cargaAtual(supabase, tenantId, warehouseId);
      operadores.sort((a, b) => (carga.get(a.id) ?? 0) - (carga.get(b.id) ?? 0));
      operadorId = operadores[0].id;
    }

    let selecionadas: { id: string }[];
    if (tarefaId) {
      let consultaTarefa = supabase
        .from("tarefas")
        .select("id, status, warehouse_id")
        .eq("id", tarefaId)
        .eq("tenant_id", tenantId);
      if (warehouseId) consultaTarefa = consultaTarefa.eq("warehouse_id", warehouseId);
      const { data: tarefa, error: erroTarefa } = await consultaTarefa.maybeSingle();
      if (erroTarefa) throw erroTarefa;
      if (!tarefa) return erro(req, 404, CODIGOS.NOT_FOUND, `Tarefa ${tarefaId} não encontrada.`);
      if (!STATUS_ATRIBUIVEIS.includes(tarefa.status as string)) {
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
      // O operador tem de ser da mesma filial da tarefa (mesmo sem `warehouse_id` no corpo).
      const operador = operadores.find((o) => o.id === operadorId);
      if (tarefa.warehouse_id && operador && operador.warehouse_id !== tarefa.warehouse_id) {
        return erro(
          req,
          422,
          CODIGOS.VALIDATION_ERROR,
          "O operador informado não é da mesma filial da tarefa.",
          { warehouse_id_tarefa: tarefa.warehouse_id },
        );
      }
      selecionadas = [{ id: tarefa.id as string }];
    } else {
      let consultaPendentes = supabase
        .from("tarefas")
        .select("id")
        .eq("tenant_id", tenantId)
        .eq("status", "pendente")
        .is("operador_id", null);
      if (warehouseId) consultaPendentes = consultaPendentes.eq("warehouse_id", warehouseId);
      const { data: pendentes, error: erroPendentes } = await consultaPendentes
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
    // Filtros de status/operador repetidos no UPDATE (corrida): a contagem real é o retorno.
    const atualizadas = await atribuirTarefas(supabase, {
      tenantId,
      ids: selecionadas.map((tarefa) => tarefa.id),
      operadorId: operadorId as string,
      automatico: auto,
      warehouseId,
      agora,
    });

    if (!atualizadas.length) {
      // Outro supervisor/operador mexeu nas tarefas entre a seleção e o UPDATE.
      if (tarefaId) {
        return erro(
          req,
          422,
          CODIGOS.VALIDATION_ERROR,
          "A tarefa mudou de situação e não aceita mais atribuição. Atualize a lista.",
        );
      }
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

    await supabase.from("audit_log").insert({
      action: "tarefas_atribuidas",
      entity_type: "tarefa",
      entity_id: atualizadas[0].id,
      entity_label: `${atualizadas.length} tarefa(s)`,
      user_id: autor,
      tenant_id: tenantId,
      metadata: { operador_id: operadorId, automatico: auto, total: atualizadas.length },
    });

    return new Response(
      JSON.stringify({
        success: true,
        automatico: auto,
        operador_id: operadorId,
        atribuidas: atualizadas.length,
        tarefas: atualizadas,
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "picking-assign");
  }
});
