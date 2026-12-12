/**
 * F144: prazo de resolucao de trocas e devolucoes.
 *
 * O registro nascia com `data_abertura` e nenhum prazo: ficava em `aberto` para sempre sem
 * nenhum sinal visual. O SLA e calculado em dias corridos a partir da abertura e vale para
 * todo registro que ainda nao foi concluido (`finalizado` ou `recusado`).
 */
export const SLA_DIAS_RESOLUCAO = 5;

const STATUS_CONCLUIDOS = new Set(["finalizado", "recusado"]);

export interface SlaRegistro {
  /** Dias corridos desde a abertura. */
  dias: number;
  /** true quando passou do prazo e o registro continua em andamento. */
  vencido: boolean;
}

export function slaDoRegistro(
  registro: { status: string; data_abertura: string },
  agora: Date = new Date()
): SlaRegistro {
  const abertura = new Date(registro.data_abertura);
  const dias = Number.isNaN(abertura.getTime())
    ? 0
    : Math.floor((agora.getTime() - abertura.getTime()) / 86_400_000);

  return {
    dias: Math.max(0, dias),
    vencido: !STATUS_CONCLUIDOS.has(registro.status) && dias > SLA_DIAS_RESOLUCAO,
  };
}
