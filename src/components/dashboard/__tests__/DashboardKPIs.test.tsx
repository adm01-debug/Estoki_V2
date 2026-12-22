import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DashboardKPIs } from "../DashboardKPIs";
import type { DashboardKPIs as KPIs } from "@/features/dashboard/hooks/useDashboard";

const kpis: KPIs = {
  totalPosicoes: 100,
  posicoesOcupadas: 40,
  taxaOcupacao: 40,
  itensParados30dias: 2,
  pesoParadoKg: 1000,
  giroMedio: 5,
  entradasHoje: 7,
  saidasHoje: 3,
  triagensHoje: 4,
  triagensPendentes: 1,
};

const serie = [
  { dia: "01/12", entradas: 1, saidas: 2 },
  { dia: "02/12", entradas: 5, saidas: 3 },
  { dia: "03/12", entradas: 2, saidas: 6 },
];

describe("DashboardKPIs", () => {
  it("desenha o sparkline de 7 dias quando ha serie", () => {
    const { container } = render(<DashboardKPIs kpis={kpis} movimentacoes7dias={serie} />);
    const bloco = screen.getByTestId("sparkline-7dias");
    expect(bloco.querySelectorAll("svg")).toHaveLength(2);
    expect(container.querySelectorAll('path[stroke="hsl(var(--success))"]')).toHaveLength(1);
    expect(container.querySelectorAll('path[stroke="hsl(var(--destructive))"]')).toHaveLength(1);
  });

  it("omite o sparkline sem serie suficiente", () => {
    render(<DashboardKPIs kpis={kpis} movimentacoes7dias={[serie[0]]} />);
    expect(screen.queryByTestId("sparkline-7dias")).toBeNull();
  });

  it("nao quebra sem a prop de serie", () => {
    render(<DashboardKPIs kpis={kpis} />);
    expect(screen.getByText("Fluxo Operacional")).toBeInTheDocument();
  });
});
