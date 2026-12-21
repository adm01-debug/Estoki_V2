import { describe, expect, it } from "vitest";
import { dataLocalISO } from "../dataLocal";

describe("dataLocalISO", () => {
  it("devolve o dia do fuso do operador, nao o dia em UTC", () => {
    // 22h de 21/12 em Brasilia ja e 01h de 22/12 em UTC. O check-in feito as 22h
    // tem que contar como 21/12, senao o streak de quem trabalha a noite quebra.
    const noite = new Date(2026, 11, 21, 22, 30, 0);
    // Compara com a hora local: no CI o runner roda em UTC e aqui o horario e o de Brasilia.
    // Fixar "22h UTC" fazia o teste passar so na maquina do dev.
    expect(
      noite.getUTCHours() === 0 ||
        noite.getUTCDate() !== noite.getDate() ||
        noite.getUTCHours() >= 22
    ).toBe(true);
    expect(dataLocalISO(noite)).toBe("2026-12-21");
  });

  it("preenche mes e dia com zero a esquerda", () => {
    expect(dataLocalISO(new Date(2026, 0, 5, 12, 0, 0))).toBe("2026-01-05");
  });

  it("nao desloca o dia no comeco do dia", () => {
    expect(dataLocalISO(new Date(2026, 5, 30, 0, 0, 1))).toBe("2026-06-30");
  });

  it("nao desloca o dia no ultimo segundo", () => {
    expect(dataLocalISO(new Date(2026, 11, 31, 23, 59, 59))).toBe("2026-12-31");
  });

  it("serve de limite para coluna DATE do banco, sem pular um dia", () => {
    // Usado em .gte("data", ...) e .gte("data_fim", ...). O filtro do "hoje" as
    // 22h com UTC comecaria amanha e zeraria o contador de triagens do operador.
    const noite = new Date(2026, 11, 21, 22, 30, 0);
    expect(dataLocalISO(noite)).toBe("2026-12-21");
    // Relatorio "vence em 30 dias" nao pode adiantar a janela em um dia.
    const daqui30 = new Date(noite.getTime() + 30 * 86400000);
    expect(dataLocalISO(daqui30)).toBe("2027-01-20");
  });
});
