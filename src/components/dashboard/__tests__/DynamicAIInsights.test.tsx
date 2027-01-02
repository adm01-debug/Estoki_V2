import { beforeAll, describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DynamicAIInsights } from "../DynamicAIInsights";
import type { DashboardKPIs } from "@/features/dashboard/hooks/useDashboard";
import i18n from "@/i18n";

beforeAll(() => i18n.changeLanguage("pt-BR"));

const kpis = (parcial: Partial<DashboardKPIs>) =>
  ({
    taxaOcupacao: 0,
    giroMedio: 0,
    triagensPendentes: 0,
    itensParados30dias: 0,
    ...parcial,
  }) as DashboardKPIs;

describe("DynamicAIInsights", () => {
  it("o numero exibido acompanha os indicadores", () => {
    const { rerender } = render(<DynamicAIInsights kpis={kpis({ taxaOcupacao: 91 })} />);
    expect(screen.getByText(/91% de ocupação/)).toBeTruthy();
    rerender(<DynamicAIInsights kpis={kpis({ taxaOcupacao: 97 })} />);
    expect(screen.getByText(/97% de ocupação/)).toBeTruthy();
  });

  it("sem alerta nos dados, diz isso em vez de inventar previsao", () => {
    const { container } = render(<DynamicAIInsights kpis={kpis({})} />);
    expect(screen.getByText("Nenhum alerta nos indicadores atuais.")).toBeTruthy();
    expect(container.textContent).not.toMatch(/\d+%/);
  });
});
