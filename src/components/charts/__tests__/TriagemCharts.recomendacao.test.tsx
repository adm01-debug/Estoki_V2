import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { TriagemCharts } from "../TriagemCharts";
import "@testing-library/jest-dom";
// O componente usa t(); sem a instância real o teste recebe a chave crua.
// O detector de idioma segue o navigator do jsdom (en), então fixamos o pt-BR.
import i18n from "@/i18n";

i18n.changeLanguage("pt-BR");

// recharts mede o container para desenhar; no jsdom nada renderiza sem este mock.
vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  PieChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Pie: () => null,
  Cell: () => null,
  BarChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Bar: () => null,
  LineChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Line: () => null,
  XAxis: () => null,
  YAxis: () => null,
  CartesianGrid: () => null,
  Tooltip: () => null,
  Legend: () => null,
}));

vi.mock("framer-motion", async () => {
  const real = await vi.importActual<typeof import("framer-motion")>("framer-motion");
  return { ...real, motion: new Proxy({}, { get: () => (p: object) => <div {...p} /> }) };
});

const agora = new Date();
const iso = (diasAtras: number) => {
  const d = new Date(agora);
  d.setDate(d.getDate() - diasAtras);
  return d.toISOString();
};

describe("TriagemCharts — recomendação estratégica", () => {
  it("deriva a recomendação das triagens reais e não de literais fixos", () => {
    render(
      <TriagemCharts
        items={[
          { resultado: "aprovado", data_fim: iso(1), created_at: iso(1) },
          { resultado: "aprovado", data_fim: iso(1), created_at: iso(1) },
          { resultado: "reprovado", data_fim: iso(2), created_at: iso(2) },
          { resultado: null, data_fim: null, created_at: iso(0) },
        ]}
      />
    );

    const texto = screen.getByText(/triagem.{0,4} em aberto/i);
    expect(texto).toHaveTextContent("50%");
    expect(texto).toHaveTextContent("1 triagem em aberto");
    expect(texto).toHaveTextContent("1 reprovada");
    expect(texto).not.toHaveTextContent("Platinum");
    expect(texto).not.toHaveTextContent("99.2%");
  });

  it("avisa quando não há triagem concluída no período", () => {
    render(<TriagemCharts items={[]} />);
    expect(
      screen.getByText(/Ainda não há triagem concluída nos últimos 7 dias/)
    ).toBeInTheDocument();
  });
});
