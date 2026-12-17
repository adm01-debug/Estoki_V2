import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import { ProdutoDetailDialog } from "../ProdutoDetailDialog";
import type { Produto } from "@/types/product";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        eq: () => ({ order: () => ({ limit: () => Promise.resolve({ data: [], error: null }) }) }),
      }),
    }),
  },
}));

vi.mock("@/components/versioning", () => ({ VersionHistory: () => null }));

const base = {
  id: "p1",
  nome: "Caneta Azul",
  sku: "SKU-1",
  ativo: true,
  barcode: null,
  created_at: "2026-01-01",
  updated_at: "2026-01-01",
} as unknown as Produto;

const renderDialog = (produto: Produto) =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <ProdutoDetailDialog produto={produto} onClose={() => {}} getCurvaBadge={() => null} />
    </QueryClientProvider>
  );

describe("ProdutoDetailDialog", () => {
  it("renderiza o codigo de barras quando o produto tem barcode", () => {
    renderDialog({ ...base, barcode: "7891234567895" } as Produto);
    const bloco = screen.getByText("Código de Barras").parentElement;
    expect(bloco?.querySelector("svg")).toBeTruthy();
  });

  it("omite o bloco quando o produto nao tem barcode", () => {
    renderDialog(base);
    expect(screen.queryByText("Código de Barras")).toBeNull();
  });
});
