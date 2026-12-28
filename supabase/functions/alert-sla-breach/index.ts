/**
 * alert-sla-breach — D1-ALE-M10
 *
 * Antes esta funcao devolvia o proprio corpo (`data: body`): o chamador recebia
 * eco e nenhum alerta era criado. Agora le as tarefas abertas com prazo
 * estourado, agrupa por responsavel e grava em `alertas_historico`.
 *
 * Aceita sessao de usuario e cron interno (`x-cron-secret`), porque o desenho e
 * rodar de hora em hora sem ninguem apertar botao.
 *
 * Fonte: `tarefas_kit` e a tabela de tarefas do kit 0.23.1 (Lote 10). Enquanto
 * ela nao existir no banco a funcao responde 200 com `disponivel: false` e
 * explica o que falta — derrubar com 500 faria o cron gritar por uma tabela que
 * ainda nao foi publicada, e nao por um defeito.
 *
 * Resposta: { atrasadas, alertas_criados, ja_avisados, disponivel }
 */
// E-116: `Deno.serve` no lugar do `serve()` do std 0.168.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { erroInterno } from "../_shared/envelope.ts";
import { AlertSlaBreachSchema, validateInput } from "../_shared/schemas.ts";
import {
  alertasDeSla,
  jaAvisado,
  SLA_PADRAO_HORAS,
  STATUS_ABERTOS,
  tarefasAtrasadas,
} from "../_shared/sla-tarefas.ts";

/** Teto de tarefas por rodada: protege a consulta de um backlog sem fim. */
const LIMITE_TAREFAS = 2000;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });

  const recusa = await exigirSessaoOuCron(req);
  if (recusa) return recusa;

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };

  try {
    const raw = req.method === "GET" ? {} : await req.json().catch(() => ({}));
    const v = validateInput(AlertSlaBreachSchema, raw ?? {});
    if (!v.success) {
      return new Response(
        JSON.stringify({ success: false, error: "Dados invalidos", details: v.details ?? {} }),
        { status: 422, headers },
      );
    }

    // O schema aceita `sla_horas` para o chamador pedir uma janela, mas nesta
    // funcao o prazo vem da tarefa. Guardamos o valor apenas como referencia.
    const slaHorasReferencia = (v.data as { sla_horas?: number }).sla_horas ?? SLA_PADRAO_HORAS;

    const admin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } },
    );

    const agora = new Date();

    const { data: tarefas, error: erroTarefas } = await admin
      .from("tarefas_kit")
      .select("id, titulo, status, prazo, responsavel_id, prioridade")
      .in("status", [...STATUS_ABERTOS])
      .not("prazo", "is", null)
      .lt("prazo", agora.toISOString())
      .order("prazo", { ascending: true })
      .limit(LIMITE_TAREFAS);

    if (erroTarefas) {
      // 42P01 = tabela inexistente: a tela de Tarefas depende do Lote 10.
      if ((erroTarefas as { code?: string }).code === "42P01") {
        return new Response(
          JSON.stringify({
            success: true,
            function: "alert-sla-breach",
            disponivel: false,
            motivo: "tarefas_kit ainda nao existe no banco (migration do Lote 10 pendente)",
            atrasadas: 0,
            alertas_criados: 0,
            timestamp: agora.toISOString(),
          }),
          { headers },
        );
      }
      return erroInterno(req, erroTarefas, "alert-sla-breach: tarefas");
    }

    const atrasadas = tarefasAtrasadas(tarefas ?? [], agora);
    const propostos = alertasDeSla(tarefas ?? [], agora);

    if (propostos.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          function: "alert-sla-breach",
          disponivel: true,
          atrasadas: 0,
          alertas_criados: 0,
          ja_avisados: 0,
          sla_horas_referencia: slaHorasReferencia,
          timestamp: agora.toISOString(),
        }),
        { headers },
      );
    }

    // Alerta ativo identico (mesmo responsavel) nao e reaberto: o supervisor ja
    // esta com ele na tela. Sem isto o cron empilharia uma linha por hora.
    const { data: ativos } = await admin
      .from("alertas_historico")
      .select("id, dados_contexto")
      .eq("status", "ativo")
      .eq("tipo", "sistema")
      .eq("dados_contexto->>tipo_alerta", "sla_tarefa");

    const existentes = (ativos ?? []) as Array<Record<string, unknown>>;
    const novos = propostos.filter(
      (a) => !jaAvisado(existentes, (a.dados_contexto.responsavel_id as string | null) ?? null),
    );

    let criados = 0;
    if (novos.length > 0) {
      const { error: erroInsert } = await admin.from("alertas_historico").insert(novos);
      if (erroInsert) return erroInterno(req, erroInsert, "alert-sla-breach: insert");
      criados = novos.length;
    }

    return new Response(
      JSON.stringify({
        success: true,
        function: "alert-sla-breach",
        disponivel: true,
        atrasadas: atrasadas.length,
        alertas_criados: criados,
        ja_avisados: propostos.length - criados,
        sla_horas_referencia: slaHorasReferencia,
        timestamp: agora.toISOString(),
      }),
      { headers },
    );
  } catch (error) {
    return erroInterno(req, error, "alert-sla-breach");
  }
});
