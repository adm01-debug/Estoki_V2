import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ProductCardGrid } from "@/components/produtos/ProductCardGrid";
import type { Produto } from "@/types/product";

const amanha = new Date(Date.now() + 20 * 60 * 60 * 1000).toISOString();
const longe = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString();
let lotes: { produto_id: string; data_validade: string }[] = [];

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => {
      const saldos = [
        { produto_id: "p1", quantidade: 3 },
        { produto_id: "p1", quantidade: 4 },
      ];
      const chain = {
        select: () => chain,
        in: () => chain,
        gt: () => chain,
        eq: () => chain,
        not: () => chain,
        order: () => chain,
        range: async () => ({ data: tabela === "lotes" ? lotes : saldos, error: null }),
      };
      return chain;
    },
  },
}));

const produto = {
  id: "p1",
  nome: "Caneca",
  sku: "CAN-1",
  unidade: "UN",
  curva_abc: null,
  estoque_minimo: 10,
} as Produto;

describe("ProductCardGrid", () => {
  it("soma o saldo de todas as posições e não inventa curva", async () => {
    const noop = vi.fn();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ProductCardGrid
          produtos={[produto]}
          onViewDetails={noop}
          onViewHistory={noop}
          onGenerateLabel={noop}
        />
      </QueryClientProvider>
    );

    expect(await screen.findByText("7")).toBeInTheDocument();
    expect(screen.getByText("Sem curva")).toBeInTheDocument();
    expect(screen.getByText("Crítico")).toBeInTheDocument();
  });

  const abrir = () => {
    const noop = vi.fn();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <ProductCardGrid
          produtos={[produto]}
          onViewDetails={noop}
          onViewHistory={noop}
          onGenerateLabel={noop}
        />
      </QueryClientProvider>
    );
  };

  it("avisa pelo lote que vence primeiro", async () => {
    lotes = [
      { produto_id: "p1", data_validade: amanha },
      { produto_id: "p1", data_validade: longe },
    ];
    abrir();
    expect(await screen.findByText(/loteVence|Vence em/)).toBeInTheDocument();
  });

  it("validade distante não vira aviso", async () => {
    lotes = [{ produto_id: "p1", data_validade: longe }];
    abrir();
    await screen.findByText("7");
    expect(screen.queryByText(/loteVence|Vence em/)).not.toBeInTheDocument();
  });
});
