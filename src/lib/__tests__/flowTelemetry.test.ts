import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  flowFinish,
  flowStart,
  flowStep,
  formatarSegundos,
  percentil,
  percentisFluxo,
} from "../flowTelemetry";

describe("flowTelemetry (U-166)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.useRealTimers();
    window.gtag = vi.fn();
  });

  it("emite flow_start, flow_step e flow_finish como eventos", () => {
    flowStart("triagem", "t-1", "operador");
    flowStep("triagem", 0, "Checklist");
    flowFinish("triagem", "t-1", "aprovado", "operador");

    const chamadas = (window.gtag as unknown as ReturnType<typeof vi.fn>).mock.calls;
    const acoes = chamadas.map((chamada) => chamada[1]);
    expect(acoes).toEqual(["flow_start", "flow_step", "flow_finish"]);
  });

  it("mede a duracao entre start e finish e guarda a amostra", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-02T10:00:00Z"));
    flowStart("picking", "p-1");
    vi.setSystemTime(new Date("2026-12-02T10:00:30Z"));

    expect(flowFinish("picking", "p-1", "completo")).toBe(30);
    expect(percentisFluxo("picking")).toEqual({ p50: 30, p90: 30, amostras: 1 });
  });

  it("devolve null quando o inicio nao foi registrado (recarregou no meio)", () => {
    expect(flowFinish("conferencia", "sem-inicio", "conferido")).toBeNull();
    expect(percentisFluxo("conferencia").amostras).toBe(0);
  });

  it("percentil ordena antes de cortar", () => {
    expect(percentil([30, 10, 20], 50)).toBe(20);
    expect(percentil([10, 20, 30, 40, 50, 60, 70, 80, 90, 100], 90)).toBe(90);
    expect(percentil([], 50)).toBeNull();
  });

  it("formata segundos como mm:ss", () => {
    expect(formatarSegundos(42)).toBe("0:42");
    expect(formatarSegundos(495)).toBe("8:15");
    expect(formatarSegundos(null)).toBeNull();
  });
});
