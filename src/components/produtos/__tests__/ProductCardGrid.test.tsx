import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ProductCardGrid } from "@/components/produtos/ProductCardGrid";
import type { Produto } from "@/types/product";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        in: () => ({
          order: () => ({
            range: async () => ({
              data: [
                { produto_id: "p1", quantidade: 3 },
                { produto_id: "p1", quantidade: 4 },
              ],
              error: null,
            }),
          }),
        }),
      }),
    }),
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
});
