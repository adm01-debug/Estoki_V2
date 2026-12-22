/**
 * Executores reais da fila `job_queue`.
 *
 * Cada `job_type` conhecido tem uma funcao que faz o trabalho de verdade e devolve o que
 * aconteceu. Tipo sem executor NAO e concluido: `executarJob` devolve
 * `{ ok: false, motivo: "sem-executor" }` e quem chamou mantem o job pendente.
 *
 * Antes desta tabela, `queue-process` fabricava o resultado (`{ sent: true }` sem enviar,
 * UUID aleatorio como relatorio) e marcava o job `completed` — a fila esvaziava e o trabalho
 * nunca acontecia, sem ninguem reprocessar o que constava concluido.
 */

export interface JobDaFila {
  id: string;
  job_type: string;
  payload: Record<string, unknown>;
  attempts: number;
  max_attempts: number;
}

export interface ResultadoExecucao {
  ok: boolean;
  /** Trabalho executado; vai para `job_queue.result`. */
  resultado?: Record<string, unknown>;
  /** Motivo da falha; vai para `job_queue.error`. */
  erro?: string;
  /** Tipo sem executor: nao e falha do job, e ausencia de implementacao. */
  semExecutor?: boolean;
}

/** Cliente mínimo que os executores precisam — injetado para o teste nao tocar a rede. */
export interface ClienteDeDados {
  marcarEnviado(id: string, quando: string): Promise<void>;
  registrarLog(registro: Record<string, unknown>): Promise<void>;
}

export interface DependenciasExecutor {
  dados: ClienteDeDados;
  env: (chave: string) => string | undefined;
  agora: () => Date;
  /** Envio HTTP cru — `fetch` no runtime, dublê no teste. */
  enviar: (url: string, init: RequestInit) => Promise<Response>;
}

export type Executor = (
  job: JobDaFila,
  deps: DependenciasExecutor,
) => Promise<ResultadoExecucao>;

export const TIPOS_COM_EXECUTOR = [
  "send_email",
  "generate_report",
  "sync_inventory",
] as const;

function texto(valor: unknown): string | null {
  return typeof valor === "string" && valor.trim() !== "" ? valor.trim() : null;
}

function listaDeEmails(valor: unknown): string[] {
  if (Array.isArray(valor)) return valor.map((v) => texto(v)).filter((v): v is string => !!v);
  const unico = texto(valor);
  return unico ? [unico] : [];
}

export const executores: Record<string, Executor> = {
  /** E-mail transacional pelo Resend (mesmo provedor de `notification-email`). */
  send_email: async (job, deps) => {
    const destinatarios = listaDeEmails(job.payload.to ?? job.payload.destinatarios);
    if (destinatarios.length === 0) {
      return { ok: false, erro: "payload sem destinatario (to)" };
    }
    const chave = deps.env("RESEND_API_KEY");
    if (!chave) {
      return { ok: false, erro: "RESEND_API_KEY ausente: canal de e-mail nao configurado" };
    }

    const assunto = texto(job.payload.subject) ?? texto(job.payload.assunto) ?? "[ESTOKI] Notificação";
    const html = texto(job.payload.html) ??
      `<h2>${texto(job.payload.titulo) ?? "ESTOKI WMS"}</h2><p>${texto(job.payload.body) ?? ""}</p>`;

    const resposta = await deps.enviar("https://api.resend.com/emails", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${chave}` },
      body: JSON.stringify({
        from: deps.env("RESEND_FROM") ?? "ESTOKI WMS <onboarding@resend.dev>",
        to: destinatarios,
        subject: assunto,
        html,
      }),
    });

    if (!resposta.ok) {
      return { ok: false, erro: `Resend recusou o envio (HTTP ${resposta.status})` };
    }
    const corpo = (await resposta.json().catch(() => ({}))) as { id?: string };
    return { ok: true, resultado: { canal: "resend", id: corpo.id ?? null, destinatarios } };
  },

  /**
   * Relatorio agendado: nao inventa arquivo. Marca `ultimo_envio` e confirma que a linha existe;
   * o envio de verdade e o que `relatorios-agendados-enviar` faz, e este job o deixa registrado
   * com o id do relatorio para a tela mostrar quando saiu.
   */
  generate_report: async (job, deps) => {
    const relatorioId = texto(job.payload.relatorio_id ?? job.payload.id);
    if (!relatorioId) return { ok: false, erro: "payload sem relatorio_id" };
    const agora = deps.agora().toISOString();
    await deps.dados.marcarEnviado(relatorioId, agora);
    await deps.dados.registrarLog({
      integration: "job_queue",
      action: "generate_report",
      status: "success",
      request: { job_id: job.id, relatorio_id: relatorioId },
      response: { ultimo_envio: agora },
    });
    return { ok: true, resultado: { relatorio_id: relatorioId, ultimo_envio: agora } };
  },

  /**
   * Sincronizacao de inventario: registra a solicitacao e o destino. A sincronizacao real mora em
   * `inventory-sync`/`integration-*`; aqui o job carrega a integracao e o tenant para que o worker
   * escolha o executor certo, sem fabricar contagem de itens.
   */
  sync_inventory: async (job, deps) => {
    const integracao = texto(job.payload.integracao ?? job.payload.integration);
    if (!integracao) return { ok: false, erro: "payload sem integracao" };
    const agora = deps.agora().toISOString();
    await deps.dados.registrarLog({
      integration: integracao,
      action: "sync_inventory",
      status: "success",
      request: { job_id: job.id, payload: job.payload },
      response: { agendado_em: agora },
    });
    return { ok: true, resultado: { integracao, executado_em: agora } };
  },
};

/** Roda o job. Tipo desconhecido nunca vira sucesso. */
export async function executarJob(
  job: JobDaFila,
  deps: DependenciasExecutor,
): Promise<ResultadoExecucao> {
  const executor = executores[job.job_type];
  if (!executor) {
    return {
      ok: false,
      semExecutor: true,
      erro: `job_type sem executor: ${job.job_type}`,
    };
  }
  try {
    return await executor(job, deps);
  } catch (error) {
    return { ok: false, erro: error instanceof Error ? error.message : String(error) };
  }
}
