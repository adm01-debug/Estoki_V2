import { describe, it, expect } from "vitest";
import { preverConsumoDiario } from "../backtestDemanda";

function serieDeDias(valores: number[]): { date: Date; quantity: number }[] {
  const inicio = Date.UTC(2026, 9, 1);
  return valores.map((v, i) => ({ date: new Date(inicio + i * 86_400_000), quantity: v }));
}

describe("preverConsumoDiario", () => {
  it("usa o backtest walk-forward e escolhe um modelo quando a série é longa", () => {
    const r = preverConsumoDiario(serieDeDias(Array.from({ length: 40 }, (_, i) => 10 + (i % 5))));

    expect(r.fallback).toBe(false);
    expect(["naive", "sma", "ses", "holt", "holt_winters_additive"]).toContain(r.modelo);
    // série entre 10 e 14 un/dia: a previsão tem de ficar nessa faixa, não virar média zero
    expect(r.previsaoDiaria).toBeGreaterThan(9);
    expect(r.previsaoDiaria).toBeLessThan(15);
  });

  it("zero-fill de dias sem saída: o buraco de 5 dias entra na série como 0", () => {
    const serie = [
      ...serieDeDias([10, 10, 10]),
      // 5 dias sem saída, depois mais 12 dias com 10
      ...serieDeDias([10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]).map((p) => ({
        date: new Date(p.date.getTime() + 8 * 86_400_000),
        quantity: p.quantity,
      })),
    ];
    const r = preverConsumoDiario(serie);

    // 3 + 5 gaps + 12 = 20 dias contínuos, não 15 eventos comprimidos
    expect(r.diasSerie).toBe(20);
  });

  it("reflete queda recente no consumo em vez de repetir a média cheia", () => {
    const serie = serieDeDias([...Array(10).fill(20), ...Array(10).fill(0)]);
    const r = preverConsumoDiario(serie);

    expect(r.fallback).toBe(false);
    expect(r.previsaoDiaria).toBeLessThan(10);
  });

  it("histórico curto cai na média e marca fallback (sem inventar tendência)", () => {
    const r = preverConsumoDiario(serieDeDias([4, 4, 4, 4, 4]));

    expect(r.fallback).toBe(true);
    expect(r.modelo).toBe("media");
    expect(r.previsaoDiaria).toBe(4);
  });

  it("série vazia devolve zero sem estourar", () => {
    expect(preverConsumoDiario([])).toMatchObject({ previsaoDiaria: 0, fallback: true });
  });
});
