import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@testing-library/jest-dom";

// E415: sem saida e sem giro a tela assumia 1 un/dia e sugeria compra.
const banco = vi.hoisted(() => ({
  tabelas: {} as Record<string, unknown[]>,
  filtros: [] as string[],
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => {
      const consulta: Record<string, unknown> = new Proxy(
        {},
        {
          get(_alvo, metodo: string) {
            if (metodo === "then") {
              const resposta = { data: banco.tabelas[tabela] ?? [], error: null };
              return Promise.resolve(resposta).then.bind(Promise.resolve(resposta));
            }
            return (...args: unknown[]) => {
              if (metodo === "eq") banco.filtros.push(`${tabela}.${String(args[0])}`);
              return consulta;
            };
          },
        }
      );
      return consulta;
    },
  },
}));
vi.mock("@/components/ui/select", () => ({
  Select: ({
    value,
    onValueChange,
    children,
  }: {
    value?: string;
    onValueChange?: (v: string) => void;
    children: React.ReactNode;
  }) => (
    <select aria-label="Produto" value={value} onChange={(e) => onValueChange?.(e.target.value)}>
      <option value="">-</option>
      {children}
    </select>
  ),
  SelectTrigger: () => null,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  SelectItem: ({ value, children }: { value: string; children: React.ReactNode }) => (
    <option value={value}>{children}</option>
  ),
}));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("recharts", () => {
  const Nada = ({ children }: { children?: React.ReactNode }) => <>{children}</>;
  return {
    ResponsiveContainer: () => <div data-testid="grafico" />,
    AreaChart: Nada,
    Area: Nada,
    XAxis: Nada,
    YAxis: Nada,
    CartesianGrid: Nada,
    Tooltip: Nada,
    ReferenceLine: Nada,
  };
});

import PrevisaoDemandaIA from "../DemandForecastPage";

async function prever(giro_mensal: number | null) {
  banco.tabelas.produtos = [
    { id: "p1", nome: "Caneca", sku: "CAN-1", giro_mensal, estoque_minimo: 10, ponto_pedido: 0 },
  ];
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={["/previsao?produto=p1"]}>
        <PrevisaoDemandaIA />
      </MemoryRouter>
    </QueryClientProvider>
  );
  await screen.findByRole("option", { name: /CAN-1/ });
  await userEvent.click(screen.getByRole("button", { name: /Prever/ }));
  await screen.findByText("Dias até Ruptura");
}

const valorDe = (rotulo: string) => screen.getByText(rotulo).parentElement;

describe("Previsão de demanda sem base (E415)", () => {
  beforeEach(() => {
    banco.tabelas = {};
  });

  it("sem saida e sem giro: Sem dado, sem grafico e sem sugestao de compra", async () => {
    await prever(null);
    for (const rotulo of [
      "Consumo/dia",
      "Dias até Ruptura",
      "Sugestão Compra",
      "Previsão 30 dias",
      "Previsão 60 dias",
      "Previsão 90 dias",
    ]) {
      expect(valorDe(rotulo)).toHaveTextContent("Sem dado");
    }
    expect(screen.getByText("Base: não há saída nem giro para calcular.")).toBeInTheDocument();
    expect(screen.queryByTestId("grafico")).not.toBeInTheDocument();
  });

  it("com giro cadastrado: calcula, sugere compra e desenha o grafico", async () => {
    await prever(60);
    expect(valorDe("Consumo/dia")).toHaveTextContent("2");
    expect(valorDe("Previsão 30 dias")).toHaveTextContent("60 un");
    expect(valorDe("Sugestão Compra")).toHaveTextContent("70");
    expect(screen.getByTestId("grafico")).toBeInTheDocument();
    expect(screen.queryByText("Sem dado")).not.toBeInTheDocument();
  });
});
