import { describe, expect, it } from "vitest";
import { dataLocalISO } from "../dataLocal";

describe("dataLocalISO", () => {
  it("devolve o dia do fuso do operador, nao o dia em UTC", () => {
    // 22h de 21/12 em Brasilia ja e 01h de 22/12 em UTC. O check-in feito as 22h
    // tem que contar como 21/12, senao o streak de quem trabalha a noite quebra.
    const noite = new Date(2026, 11, 21, 22, 30, 0);
    expect(noite.toISOString().split("T")[0]).toBe("2026-12-22");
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
});