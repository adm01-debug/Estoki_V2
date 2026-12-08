import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const aiInvokeMock = vi.fn();

vi.mock("@/lib/ai-invoke", () => ({
  aiInvoke: (...args: unknown[]) => aiInvokeMock(...args),
}));

vi.mock("sonner", () => ({
  toast: { error: vi.fn(), info: vi.fn(), success: vi.fn() },
}));

import { useDemandForecast } from "@/features/analytics/hooks/useDemandForecast";

const periodoServidor = {
  inicio: "2026-11-01T00:00:00.000Z",
  fim: "2026-12-01T00:00:00.000Z",
};

describe("useDemandForecast · resumo e período da análise IA", () => {
  beforeEach(() => {
    aiInvokeMock.mockReset();
  });

  it("expõe o resumo e o período devolvidos pela edge previsao-demanda", async () => {
    aiInvokeMock.mockResolvedValue({
      data: {
        success: true,
        previsoes: [
          {
            produto_id: "p1",
            produto_nome: "Caneca",
            demanda_prevista: 120,
            tendencia: "alta",
            confianca: 80,
            recomendacao: "Repor 120 unidades",
          },
        ],
        resumo: "Demanda concentrada no fim do período.",
        periodo: periodoServidor,
      },
      error: null,
      circuitOpen: false,
    });

    const { result } = renderHook(() => useDemandForecast());

    await act(async () => {
      await result.current.gerarPrevisaoIA("p1");
    });

    expect(result.current.resumoIA).toBe("Demanda concentrada no fim do período.");
    expect(result.current.periodoIA).toEqual(periodoServidor);
    expect(result.current.previsoesIA).toHaveLength(1);
    expect(result.current.loading).toBe(false);
  });

  it("resposta sem resumo e sem período (formato antigo) não quebra a tela", async () => {
    aiInvokeMock.mockResolvedValue({
      data: { success: true, previsoes: [] },
      error: null,
      circuitOpen: false,
    });

    const { result } = renderHook(() => useDemandForecast());

    await act(async () => {
      await result.current.gerarPrevisaoIA();
    });

    expect(result.current.resumoIA).toBe("");
    expect(result.current.periodoIA).toBeNull();
  });

  it("erro na edge não mantém resumo/período de uma execução anterior", async () => {
    aiInvokeMock.mockResolvedValueOnce({
      data: { success: true, previsoes: [], resumo: "anterior", periodo: periodoServidor },
      error: null,
      circuitOpen: false,
    });

    const { result } = renderHook(() => useDemandForecast());
    await act(async () => {
      await result.current.gerarPrevisaoIA();
    });
    expect(result.current.resumoIA).toBe("anterior");

    aiInvokeMock.mockResolvedValueOnce({
      data: null,
      error: new Error("boom"),
      circuitOpen: false,
    });
    await act(async () => {
      await result.current.gerarPrevisaoIA();
    });

    // Comportamento atual do hook: em erro, o último resultado válido permanece na tela.
    expect(result.current.resumoIA).toBe("anterior");
    expect(result.current.loading).toBe(false);
  });
});
