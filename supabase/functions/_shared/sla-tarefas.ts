/**
 * Regras puras do alerta de prazo estourado das tarefas (D1-ALE-M10).
 *
 * `alert-sla-breach` publicada em producao apenas devolvia o proprio corpo: nao
 * media nada e nao gravava alerta. Estas funcoes ficam fora da edge para poderem
 * ser testadas sem rede nem banco.
 *
 * A separacao e proposital: o BANCO apura (as tarefas estao atras), a EDGE so
 * decide o que merece alerta e monta a linha de `alertas_historico`.
 */

/** Tarefa como o banco entrega: so o que o alerta precisa. */
export interface TarefaComPrazo {
  id: string;
  titulo: string | null;
  status: string | null;
  prazo: string | null;
  responsavel_id: string | null;
  prioridade?: string | null;
}

/** Alerta pronto para o INSERT em `alertas_historico`. */
export interface LinhaDeAlerta {
  tipo: "sistema";
  severidade: "critico" | "aviso";
  status: "ativo";
  titulo: string;
  mensagem: string;
  dados_contexto: Record<string, unknown>;
}

/**
 * Status que ainda exigem cumprimento. `done` e `cancelled` saem: tarefa
 * concluida ou cancelada nao responde por prazo.
 */
export const STATUS_ABERTOS = ["backlog", "todo", "doing", "waiting"] as const;

export const SLA_PADRAO_HORAS = 24;

/** Prazo vencido ha mais que isso vira alerta critico; menos, aviso. */
export const HORAS_PARA_CRITICO = 72;

/**
 * Converte as linhas cruas em tarefas atrasadas, com as horas de atraso exatas.
 *
 * `agora` e injetado para o teste ser deterministico. Prazo nulo, vazio, invalido
 * ou fora do status aberto fica de fora — nao vira alerta falso.
 */
export function tarefasAtrasadas(
  linhas: readonly TarefaComPrazo[],
  agora: Date,
): Array<TarefaComPrazo & { horasAtraso: number }> {
  const referencia = agora.getTime();
  const vencidas: Array<TarefaComPrazo & { horasAtraso: number }> = [];

  for (const linha of linhas) {
    if (!linha || typeof linha.id !== "string" || linha.id.length === 0) continue;
    if (!linha.status || !(STATUS_ABERTOS as readonly string[]).includes(linha.status)) continue;
    if (!linha.prazo) continue;

    const prazo = Date.parse(linha.prazo);
    if (!Number.isFinite(prazo)) continue;

    const horasAtraso = (referencia - prazo) / 3_600_000;
    // Prazo exatamente igual a agora ainda nao estourou: atraso comeca depois.
    if (horasAtraso <= 0) continue;

    vencidas.push({ ...linha, horasAtraso: Math.round(horasAtraso * 100) / 100 });
  }

  return vencidas.sort((a, b) => b.horasAtraso - a.horasAtraso);
}

/** Agrupa por responsavel. `null` (fila sem dono) vira a chave `sem_dono`. */
export function porResponsavel(
  atrasadas: ReadonlyArray<{ responsavel_id: string | null; horasAtraso: number }>,
): Map<string, { quantidade: number; maiorAtrasoHoras: number }> {
  const mapa = new Map<string, { quantidade: number; maiorAtrasoHoras: number }>();

  for (const item of atrasadas) {
    const chave = item.responsavel_id ?? "sem_dono";
    const atual = mapa.get(chave) ?? { quantidade: 0, maiorAtrasoHoras: 0 };
    atual.quantidade += 1;
    if (item.horasAtraso > atual.maiorAtrasoHoras) atual.maiorAtrasoHoras = item.horasAtraso;
    mapa.set(chave, atual);
  }

  return mapa;
}

/**
 * Decide o que virar alerta: UM alerta por responsavel, nunca um por tarefa.
 * Vinte tarefas vencidas de uma pessoa e um problema de gestao, nao vinte
 * linhas para o supervisor fechar uma a uma.
 *
 * Devolve lista vazia quando nao ha atraso — silencio e resposta valida.
 */
export function alertasDeSla(
  linhas: readonly TarefaComPrazo[],
  agora: Date,
  horasParaCritico: number = HORAS_PARA_CRITICO,
): LinhaDeAlerta[] {
  const atrasadas = tarefasAtrasadas(linhas, agora);
  if (atrasadas.length === 0) return [];

  const porDono = porResponsavel(atrasadas);
  const alertas: LinhaDeAlerta[] = [];

  for (const [dono, resumo] of porDono) {
    const semDono = dono === "sem_dono";
    const titulos = atrasadas
      .filter((t) => (t.responsavel_id ?? "sem_dono") === dono)
      .slice(0, 5)
      .map((t) => t.titulo ?? t.id);

    alertas.push({
      tipo: "sistema",
      severidade: resumo.maiorAtrasoHoras >= horasParaCritico ? "critico" : "aviso",
      status: "ativo",
      titulo: semDono
        ? `${resumo.quantidade} tarefa(s) atrasada(s) sem responsavel`
        : `${resumo.quantidade} tarefa(s) atrasada(s)`,
      mensagem: [
        semDono
          ? `${resumo.quantidade} tarefa(s) sem dono estao com o prazo estourado.`
          : `${resumo.quantidade} tarefa(s) deste responsavel estão com o prazo estourado.`,
        `Maior atraso: ${resumo.maiorAtrasoHoras} hora(s).`,
        `Exemplos: ${titulos.join("; ")}.`,
      ].join(" "),
      dados_contexto: {
        tipo_alerta: "sla_tarefa",
        sla_horas: resumo.maiorAtrasoHoras,
        responsavel_id: semDono ? null : dono,
        quantidade: resumo.quantidade,
        maior_atraso_horas: resumo.maiorAtrasoHoras,
        tarefas: atrasadas
          .filter((t) => (t.responsavel_id ?? "sem_dono") === dono)
          .map((t) => ({ id: t.id, prazo: t.prazo, horas_atraso: t.horasAtraso })),
        janela_agora: agora.toISOString(),
      },
    });
  }

  // Critico primeiro: o supervisor ve o pior antes.
  return alertas.sort((a, b) => {
    if (a.severidade !== b.severidade) return a.severidade === "critico" ? -1 : 1;
    const qa = Number(a.dados_contexto.quantidade ?? 0);
    const qb = Number(b.dados_contexto.quantidade ?? 0);
    return qb - qa;
  });
}

/**
 * Diz se ja existe alerta ativo identico, para o cron nao empilhar a mesma
 * linha a cada hora. Compara responsavel + tipo.
 */
export function jaAvisado(
  existentes: ReadonlyArray<Record<string, unknown>>,
  responsavelId: string | null,
): boolean {
  return existentes.some((linha) => {
    const ctx = linha?.dados_contexto as Record<string, unknown> | undefined;
    const dono = (ctx?.responsavel_id as string | null | undefined) ?? null;
    return dono === responsavelId;
  });
}
