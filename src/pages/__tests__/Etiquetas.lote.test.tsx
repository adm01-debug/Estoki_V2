import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const lotesMock = vi.fn();
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => {
      const q = Promise.resolve({ data: [], error: null });
      const resultado = () => (tabela === "lotes" ? lotesMock() : q);
      const encadeado: any = {
        select: () => encadeado,
        eq: () => encadeado,
        order: () => encadeado,
        limit: () => Promise.resolve(resultado()),
      };
      return encadeado;
    },
  },
}));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: any) => <div>{children}</div>,
}));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/common/AsyncStates", () => ({ ErrorState: () => null }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

import Etiquetas from "../Etiquetas";

const renderComUrl = (url: string) =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <MemoryRouter initialEntries={[url]}>
        <Etiquetas />
      </MemoryRouter>
    </QueryClientProvider>
  );

describe("Etiquetas — etiquetar em lote pela seleção de tarefas", () => {
  it("mostra o aviso e já marca os lotes dos produtos das tarefas selecionadas", async () => {
    lotesMock.mockResolvedValue({
      data: [
        {
          id: "l1",
          numero_lote: "L-001",
          produto_id: "p1",
          quantidade_atual: 5,
          fornecedor: "F",
          data_recebimento: "2026-01-01",
          nf_entrada: null,
          produtos: { nome: "Caneca", sku: "CAN-1" },
        },
        {
          id: "l2",
          numero_lote: "L-002",
          produto_id: "p2",
          quantidade_atual: 3,
          fornecedor: "F",
          data_recebimento: "2026-01-01",
          nf_entrada: null,
          produtos: { nome: "Garrafa", sku: "GAR-1" },
        },
      ],
      error: null,
    });
    renderComUrl("/etiquetas?tarefas=t1,t2&produtos=p1,p2");
    await waitFor(() => expect(lotesMock).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByText(/Etiquetas em lote/)).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("Lotes (2)")).toBeInTheDocument());
    // O efeito seleciona os lotes dos produtos das tarefas; a contagem aparece no rodape.
    await waitFor(() => expect(screen.getByText(/Total: 2 etiqueta/)).toBeInTheDocument());
    expect(
      screen.getByText(/2 lote\(s\) dos produtos das tarefas selecionadas/)
    ).toBeInTheDocument();
  });
});
