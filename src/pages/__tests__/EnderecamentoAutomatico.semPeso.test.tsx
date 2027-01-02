import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@testing-library/jest-dom";

// E415: produto sem peso usava 0,5 kg e produto sem curva aparecia como "C".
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

import EnderecamentoAutomatico from "../EndereçamentoAutomatico";

const posicao = {
  id: "pos-1",
  codigo: "A-01",
  zona: "A",
  secao: "1",
  nivel: "4",
  status: "livre",
  tipo: "prateleira",
  capacidade_kg: 500,
};

async function sugerir(produto: Record<string, unknown>) {
  banco.tabelas.produtos = [{ id: "p1", nome: "Caneca", sku: "CAN-1", ...produto }];
  banco.tabelas.posicoes_estoque = [posicao];
  render(<EnderecamentoAutomatico />);
  await screen.findByRole("option", { name: /CAN-1/ });
  await userEvent.selectOptions(screen.getByLabelText("Produto"), "p1");
  await userEvent.click(screen.getByRole("button", { name: /Sugerir Posição/ }));
  await screen.findByText("Posições Sugeridas");
}

describe("Endereçamento automático sem peso e sem curva (E415)", () => {
  beforeEach(() => {
    banco.tabelas = {};
    banco.filtros = [];
  });

  it("sem peso: N/D, motivo e nenhuma pontuacao por peso", async () => {
    await sugerir({ peso_unitario: null, curva_abc: null });
    expect(screen.getByText(/Peso total:/)).toHaveTextContent("Peso total: N/D");
    expect(screen.getByText("Peso não cadastrado")).toBeInTheDocument();
    expect(screen.queryByText("Capacidade de peso adequada")).not.toBeInTheDocument();
    expect(screen.queryByText(/Prateleira ideal/)).not.toBeInTheDocument();
    expect(screen.getByRole("option", { name: /Sem curva/ })).toBeInTheDocument();
    expect(screen.getByText(/Curva:/)).toHaveTextContent("Sem curva");
    expect(banco.filtros).not.toContain("produtos.curva_abc");
  });

  it("com peso e curva: soma o peso e busca a mesma curva", async () => {
    await sugerir({ peso_unitario: 2, curva_abc: "C" });
    expect(screen.getByText(/Peso total:/)).toHaveTextContent(/Peso total: \d+\.0 kg/);
    expect(screen.getByText("Capacidade de peso adequada")).toBeInTheDocument();
    expect(screen.queryByText("Peso não cadastrado")).not.toBeInTheDocument();
    expect(banco.filtros).toContain("produtos.curva_abc");
  });
});
