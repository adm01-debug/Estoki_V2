import { autoForecast } from "../../../../supabase/functions/_shared/forecast.ts";

export interface ResultadoBacktest {
  /** Previsão diária do modelo vencedor do walk-forward. */
  previsaoDiaria: number;
  /** Modelo escolhido pelo menor MAPE no holdout. */
  modelo: string;
  /** Erro percentual médio do holdout. */
  mape: number;
  /** `true` quando o histórico é curto demais para o backtest e o valor é a média simples. */
  fallback: boolean;
  /** Dias cobertos pela série diária já com zero-fill (do primeiro ao último dia com saída). */
  diasSerie: number;
}

export const HISTORICO_MINIMO_DIAS = 14;

/**
 * Mesmo núcleo que a edge `demand-forecast` usa (`_shared/forecast.ts`): roda o backtest
 * walk-forward de 14 dias sobre os modelos e devolve a previsão diária do que acertou mais.
 *
 * A tela antes projetava a média dos últimos 60 dias; aqui a série diária real de saídas decide
 * o formato (tendência, sazonalidade). Histórico curto não é inventado: cai na média e avisa.
 */
export function preverConsumoDiario(serie: { date: Date; quantity: number }[]): ResultadoBacktest {
  const porDia = new Map<string, number>();
  for (const p of serie) {
    const chave = p.date.toISOString().slice(0, 10);
    porDia.set(chave, (porDia.get(chave) ?? 0) + (Number(p.quantity) || 0));
  }
  const dias = [...porDia.keys()].sort();
  const valores: number[] = [];
  if (dias.length > 0) {
    const inicio = new Date(`${dias[0]}T00:00:00Z`);
    const fim = new Date(`${dias[dias.length - 1]}T00:00:00Z`);
    for (let d = new Date(inicio); d <= fim; d.setUTCDate(d.getUTCDate() + 1)) {
      valores.push(porDia.get(d.toISOString().slice(0, 10)) ?? 0);
    }
  }

  const soma = valores.reduce((a, b) => a + b, 0);
  if (valores.length < HISTORICO_MINIMO_DIAS || soma === 0) {
    return {
      previsaoDiaria: valores.length ? soma / valores.length : 0,
      modelo: "media",
      mape: 0,
      fallback: true,
      diasSerie: valores.length,
    };
  }

  const resultado = autoForecast(valores, 1);
  const previsaoDiaria = Math.max(0, resultado.forecast[0] ?? soma / valores.length);
  return {
    previsaoDiaria,
    modelo: resultado.model,
    mape: Number(resultado.accuracy?.mape ?? 0),
    fallback: false,
    diasSerie: valores.length,
  };
}
