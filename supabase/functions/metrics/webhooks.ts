/**
 * E-050 do PLANO_190: series Prometheus dos webhooks de ENTRADA.
 *
 * Antes disto as sete series de `metrics` cobriam query, banco, alerta e auditoria; webhook ficava
 * de fora. O efeito pratico: quando um emissor parava de mandar evento, ou passava a mandar com
 * assinatura invalida, nada acendia — so dava para descobrir abrindo o painel de eventos e olhando
 * a data da ultima linha. A agregacao fica aqui, pura e testavel, e `index.ts` so a liga ao
 * registry, porque `index.ts` chama `Deno.serve` e nao pode ser importado num teste.
 */
import { PrometheusRegistry } from "../_shared/prometheus.ts";

export interface WebhookEventRow {
  source: string | null;
  status: string | null;
  signature_valid: boolean | null;
  recebido_em: string | null;
}

export interface AgregadoWebhooks {
  /** `source` + `status` -> quantidade de eventos na janela. */
  porOrigemStatus: Map<string, { source: string; status: string; total: number }>;
  /** `source` -> eventos com assinatura invalida na janela. */
  assinaturaInvalida: Map<string, number>;
  /** `source` -> idade, em segundos, do evento mais recente. */
  idadeDoUltimo: Map<string, number>;
}

export const ORIGEM_DESCONHECIDA = "desconhecido";

/**
 * Agrega as linhas de `webhook_events` da janela. `agora` entra por parametro para o teste nao
 * depender do relogio. Evento sem `recebido_em` legivel conta na serie total, mas nao na idade —
 * gravar idade 0 para data ilegivel faria o alerta dizer "acabou de chegar" sobre dado podre.
 */
export function agregarWebhooks(
  rows: readonly WebhookEventRow[],
  agora = Date.now(),
): AgregadoWebhooks {
  const porOrigemStatus: AgregadoWebhooks["porOrigemStatus"] = new Map();
  const assinaturaInvalida = new Map<string, number>();
  const idadeDoUltimo = new Map<string, number>();

  for (const row of rows) {
    const source = row.source?.trim() || ORIGEM_DESCONHECIDA;
    const status = row.status?.trim() || ORIGEM_DESCONHECIDA;

    const chave = `${source}\u0000${status}`;
    const atual = porOrigemStatus.get(chave);
    if (atual) atual.total += 1;
    else porOrigemStatus.set(chave, { source, status, total: 1 });

    if (row.signature_valid === false) {
      assinaturaInvalida.set(source, (assinaturaInvalida.get(source) ?? 0) + 1);
    }

    const instante = row.recebido_em ? Date.parse(row.recebido_em) : Number.NaN;
    if (Number.isFinite(instante)) {
      const idade = Math.max(0, Math.round((agora - instante) / 1000));
      const anterior = idadeDoUltimo.get(source);
      if (anterior === undefined || idade < anterior) idadeDoUltimo.set(source, idade);
    }
  }

  return { porOrigemStatus, assinaturaInvalida, idadeDoUltimo };
}

/** Escreve as series no registry. Familia declarada mesmo com zero linhas, para o scrape nao sumir. */
export function adicionarWebhooksAoRegistry(
  reg: PrometheusRegistry,
  agregado: AgregadoWebhooks,
): void {
  for (const { source, status, total } of agregado.porOrigemStatus.values()) {
    reg.add("estoki_webhook_eventos_total", total, {
      help: "Eventos de webhook de entrada por origem e status (janela 24h)",
      type: "gauge",
      labels: { source, status },
    });
  }

  for (const [source, total] of agregado.assinaturaInvalida) {
    reg.add("estoki_webhook_assinatura_invalida_total", total, {
      help: "Eventos de webhook com assinatura invalida por origem (janela 24h)",
      type: "gauge",
      labels: { source },
    });
  }

  for (const [source, idade] of agregado.idadeDoUltimo) {
    reg.add("estoki_webhook_ultimo_evento_segundos", idade, {
      help: "Idade do evento de webhook mais recente por origem, em segundos",
      type: "gauge",
      labels: { source },
    });
  }
}
