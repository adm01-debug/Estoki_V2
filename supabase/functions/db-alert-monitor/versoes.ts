/**
 * E-060 do PLANO_190 — alerta de uso de versao depreciada.
 *
 * O registry ja marca a versao como `depreciada` e manda `Sunset` para o emissor (ADR 0003), mas
 * ninguem do nosso lado era avisado: quando o prazo chegasse, a origem que continuou mandando na
 * versao velha tomaria 400 em producao. Aqui a regra vira alerta operacional antes do prazo.
 *
 * Sem DDL: a gravacao usa a RPC `check_db_alert_thresholds`, que ja tem dedupe de 6h por
 * `dados_contexto->>'codigo'`.
 */

/** Versao como o contrato a declara (espelho de `VersaoContrato`). */
export interface VersaoDeclarada {
  readonly versao: string;
  readonly status: string;
  readonly sunset?: string;
}

export interface JanelaVersao {
  readonly versao: string;
  readonly total: number;
}

/** Linha de `webhook_events` usada para saber quem ainda trafega (E-060). */
export interface EventoVersaoRow {
  readonly source?: string | null;
  readonly version?: string | null;
}

export interface AlertaVersaoDepreciada {
  readonly codigo: "contrato_versao_depreciada";
  readonly severidade: "aviso" | "critico";
  readonly titulo: string;
  readonly mensagem: string;
  readonly dados: Record<string, unknown>;
}

const DIA_MS = 24 * 60 * 60 * 1000;
/** Janela de aviso antecipado: menos que isso para o `Sunset` e vira `critico`. */
const DIAS_LIMITE_CRITICO = 7;

/**
 * Monta os alertas das versoes depreciadas que ainda recebem trafego.
 *
 * `sunset` no passado = a versao deveria ter saido e continua sendo atendida (so acontece enquanto
 * o contrato nao for removido) — tratado como `critico`, nunca `aviso`.
 * Versao sem `sunset` nao entra: `defineContract` ja recusa depreciada sem data.
 */
export function alertasDeVersaoDepreciada(
  funcao: string,
  versoes: readonly JanelaVersao[],
  janela: readonly VersaoDeclarada[],
  agora: Date,
): AlertaVersaoDepreciada[] {
  const out: AlertaVersaoDepreciada[] = [];

  for (const versao of versoes) {
    if (versao.total <= 0) continue;
    const definida = janela.find((v) => v.versao === versao.versao);
    if (!definida || definida.status !== "depreciada") continue;

    const sunset = definida.sunset ? new Date(definida.sunset) : null;
    const validade = sunset && !Number.isNaN(sunset.getTime()) ? sunset : null;
    const dias = validade === null
      ? null
      : Math.ceil((validade.getTime() - agora.getTime()) / DIA_MS);
    const vencida = dias !== null && dias <= 0;

    out.push({
      codigo: "contrato_versao_depreciada",
      severidade: vencida || (dias !== null && dias <= DIAS_LIMITE_CRITICO) ? "critico" : "aviso",
      titulo: `Versão depreciada de ${funcao} ainda em uso (v${versao.versao})`,
      mensagem: vencida
        ? `A versão ${versao.versao} do contrato de ${funcao} passou do Sunset e ainda recebeu ${versao.total} evento(s) nas últimas 24h. A origem não foi atualizada.`
        : `A versão ${versao.versao} do contrato de ${funcao} recebeu ${versao.total} evento(s) nas últimas 24h` +
          (dias === null
            ? " e está depreciada."
            : ` e será encerrada em ${dias} dia(s) (Sunset ${validade!.toISOString()}).`),
      dados: {
        codigo: "contrato_versao_depreciada",
        funcao,
        versao: versao.versao,
        total_24h: versao.total,
        sunset: validade ? validade.toISOString() : null,
        dias_para_sunset: dias,
        vencida,
      },
    });
  }

  return out;
}

/** `stripe` + `v1` -> `stripe-webhook` / `1`; origem fora do mapa usa o nome cru. */
const FUNCAO_POR_ORIGEM: Readonly<Record<string, string>> = {
  stripe: "stripe-webhook",
};

export function normalizarVersao(bruta: string | null | undefined): string {
  const v = (bruta ?? "").trim();
  return v ? v.replace(/^v/i, "") : "desconhecida";
}

export function funcaoDaOrigem(source: string | null | undefined): string {
  const s = (source ?? "").trim();
  return s ? (FUNCAO_POR_ORIGEM[s] ?? s) : "desconhecido";
}
