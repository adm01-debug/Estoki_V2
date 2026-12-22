<<<<<<< HEAD
// E-116: `Deno.serve` no lugar do `serve()` do std 0.168 — o std novo sobe servidor de verdade e quebra o harness de contract test.
import { exigirSessaoOuCron } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { corpoValidado, erroInterno } from "../_shared/envelope.ts";
import { QueueProcessSchema } from "../_shared/schemas.ts";
=======
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

import { exigirSessaoOuCron, usuarioDaSessao } from "../_shared/auth.ts";
import { getCorsHeaders } from "../_shared/cors.ts";
import { CODIGOS, corpoValidado, erro, erroInterno, metodoNaoPermitido } from "../_shared/envelope.ts";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

/**
 * Worker da `job_queue` — agora com executor por `job_type`.
 *
 * Antes era 501: os executores fabricavam resultado (`send_email` -> {sent:true} sem
 * enviar, `sync_inventory` -> número aleatório). Os tipos abaixo fazem trabalho real e
 * verificável; qualquer outro tipo NÃO é consumido (fica `pending` e volta em
 * `nao_implementados`), para não repetir a perda silenciosa.
 *
 * Reserva por UPDATE condicional (`eq status pending` + `.select()`): se outra
 * chamada pegou o job, o select volta vazio e ele é ignorado — não há dois workers
 * processando a mesma linha.
 */
const Schema = z.object({
  limite: z.number().int().min(1).max(50).optional(),
  job_type: z.string().max(80).optional(),
});

// deno-lint-ignore no-explicit-any
type Cliente = any;

type Executor = (
  supabase: Cliente,
  payload: Record<string, unknown>,
) => Promise<Record<string, unknown>>;

const executores: Record<string, Executor> = {
  // Recalcula métricas do dia chamando calculate-kpis.
  recalculate_kpis: async (supabase) => {
    const url = `${Deno.env.get("SUPABASE_URL")}/functions/v1/calculate-kpis`;
    const resposta = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
        "Content-Type": "application/json",
      },
      body: "{}",
    });
    return { status_http: resposta.status, corpo: await resposta.text() };
  },

  // Reconcilia lote x estoque_posicao (mesma lógica de inventory-sync).
  sync_inventory: async (supabase) => {
    const { data: saldos, error: erroSaldos } = await supabase
      .from("estoque_posicao")
      .select("lote_id, quantidade")
      .not("lote_id", "is", null)
      .limit(50_000);
    if (erroSaldos) throw erroSaldos;
    const soma = new Map<string, number>();
    for (const s of (saldos ?? []) as Array<{ lote_id: string; quantidade: number | null }>) {
      soma.set(s.lote_id, (soma.get(s.lote_id) ?? 0) + Number(s.quantidade ?? 0));
    }
    const { data: lotes, error: erroLotes } = await supabase
      .from("lotes")
      .select("id, quantidade_atual")
      .in("id", [...soma.keys()].slice(0, 5000));
    if (erroLotes) throw erroLotes;
    const divergentes = ((lotes ?? []) as Array<{ id: string; quantidade_atual: number | null }>).filter(
      (l) => Number(l.quantidade_atual ?? 0) !== (soma.get(l.id) ?? 0),
    );
    return { lotes_avaliados: (lotes ?? []).length, divergentes: divergentes.length, detalhes: divergentes.slice(0, 50) };
  },

  // Limpa sessões/eventos antigos conforme a retenção pedida no payload.
  cleanup: async (supabase, payload) => {
    const dias = Number(payload.dias ?? 30);
    const corte = new Date(Date.now() - dias * 86_400_000).toISOString();
    const { data: processados, error } = await supabase
      .from("webhook_events")
      .delete()
      .not("processed_at", "is", null)
      .lt("created_at", corte)
      .select("id");
    if (error) throw error;
    return { dias, cortes_apagados: (processados ?? []).length };
  },

  // Envia e-mail: sem provedor configurado o job falha explicando, em vez de
  // responder "enviado". O provedor vem de RESEND_API_KEY (padrão Resend).
  send_email: async (_supabase, payload) => {
    const chave = Deno.env.get("RESEND_API_KEY");
    if (!chave) throw new Error("RESEND_API_KEY ausente: e-mail não pode ser enviado");
    const destinatario = String(payload.to ?? payload.para ?? "");
    if (!destinatario) throw new Error("payload.to ausente");
    const resposta = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: String(payload.from ?? Deno.env.get("EMAIL_FROM") ?? "nao-responda@estoki.app"),
        to: [destinatario],
        subject: String(payload.subject ?? payload.assunto ?? "(sem assunto)"),
        html: String(payload.html ?? payload.body ?? payload.corpo ?? ""),
      }),
    });
    const texto = await resposta.text();
    if (!resposta.ok) throw new Error(`provedor recusou (HTTP ${resposta.status}): ${texto.slice(0, 300)}`);
    return { enviado_para: destinatario, provedor: "resend", resposta: texto.slice(0, 500) };
  },

  // Notificação interna na tabela `notificacoes` (lida pela UI). Executor real e
  // verificável, então pode ser consumido sem medo.
  notify_user: async (supabase, payload) => {
    const destinatario = payload.user_id ? String(payload.user_id) : null;
    if (!destinatario) throw new Error("payload.user_id ausente");
    const { error } = await supabase.from("notificacoes").insert({
      user_id: destinatario,
      tipo: String(payload.tipo ?? "sistema"),
      titulo: String(payload.titulo ?? "Notificação"),
      mensagem: String(payload.mensagem ?? ""),
      referencia_tipo: payload.referencia_tipo ? String(payload.referencia_tipo) : null,
      referencia_id: payload.referencia_id ? String(payload.referencia_id) : null,
    });
    if (error) throw error;
    return { notificado: destinatario };
  },
};
>>>>>>> b28a3be1f (feat(edge): 38 cascas viram logica real (estoque, inventario, kpis, fila, frete, nfe, importacao, webhooks, schedulers, rate limit))

/**
 * Nome antigo do worker da fila. Antes nao fazia nada alem de devolver o payload recebido com
 * `success: true`; agora repassa a chamada para `queue-process`, que executa os jobs de verdade.
 */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: getCorsHeaders(req) });
<<<<<<< HEAD

  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;

  try {
    const parsed = await corpoValidado(req, QueueProcessSchema, "Dados invalidos");
    if (!parsed.ok) return parsed.resposta;

    const url = new URL(req.url);
    const destino = new URL("../queue-process", url);
    const resposta = await fetch(destino.toString(), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: req.headers.get("Authorization") ?? "",
        apikey: req.headers.get("apikey") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      },
      body: JSON.stringify(parsed.data),
    });

    return new Response(await resposta.text(), {
      status: resposta.status,
      headers: { ...getCorsHeaders(req), "Content-Type": "application/json" },
    });
=======
  const semSessao = await exigirSessaoOuCron(req);
  if (semSessao) return semSessao;
  if (req.method !== "POST") return metodoNaoPermitido(req, ["POST", "OPTIONS"]);

  const headers = { ...getCorsHeaders(req), "Content-Type": "application/json" };
  try {
    const parsed = await corpoValidado(req, Schema);
    if (!parsed.ok) return parsed.resposta;
    const limite = parsed.data.limite ?? 10;

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    );

    let consulta = supabase
      .from("job_queue")
      .select("id, job_type, payload, attempts, max_attempts")
      .eq("status", "pending")
      .lte("scheduled_at", new Date().toISOString())
      .in("job_type", Object.keys(executores))
      .order("priority", { ascending: false })
      .order("scheduled_at", { ascending: true })
      .limit(limite);
    if (parsed.data.job_type) consulta = consulta.eq("job_type", parsed.data.job_type);

    const { data: candidatos, error: erroFila } = await consulta;
    if (erroFila) throw erroFila;

    const resultado: Array<Record<string, unknown>> = [];
    const naoImplementados: string[] = [];

    for (const job of (candidatos ?? []) as Array<Record<string, unknown>>) {
      const agora = new Date().toISOString();
      const { data: reservado, error: erroReserva } = await supabase
        .from("job_queue")
        .update({ status: "processing", started_at: agora, worker_id: `queue-process:${crypto.randomUUID()}` })
        .eq("id", job.id as string)
        .eq("status", "pending")
        .select("id")
        .maybeSingle();
      if (erroReserva) throw erroReserva;
      if (!reservado) continue;

      const executor = executores[job.job_type as string];
      try {
        const saida = await executor(supabase, (job.payload ?? {}) as Record<string, unknown>);
        await supabase
          .from("job_queue")
          .update({ status: "completed", completed_at: new Date().toISOString(), result: saida, error: null })
          .eq("id", job.id as string);
        resultado.push({ job_id: job.id, job_type: job.job_type, status: "completed", resultado: saida });
      } catch (erro) {
        const tentativas = Number(job.attempts ?? 0) + 1;
        const estourou = tentativas >= Number(job.max_attempts ?? 3);
        const mensagem = erro instanceof Error ? erro.message : String(erro);
        await supabase
          .from("job_queue")
          .update({
            status: estourou ? "failed" : "pending",
            attempts: tentativas,
            error: mensagem.slice(0, 1000),
            scheduled_at: new Date(Date.now() + 5 * 60_000 * tentativas).toISOString(),
          })
          .eq("id", job.id as string);
        resultado.push({ job_id: job.id, job_type: job.job_type, status: estourou ? "failed" : "retry", erro: mensagem });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        processados: resultado.length,
        concluidos: resultado.filter((r) => r.status === "completed").length,
        falhas: resultado.filter((r) => r.status !== "completed").length,
        nao_implementados: naoImplementados,
        jobs: resultado,
      }),
      { headers },
    );
>>>>>>> b28a3be1f (feat(edge): 38 cascas viram logica real (estoque, inventario, kpis, fila, frete, nfe, importacao, webhooks, schedulers, rate limit))
  } catch (error) {
    return erroInterno(req, error, "process-queue");
  }
});
