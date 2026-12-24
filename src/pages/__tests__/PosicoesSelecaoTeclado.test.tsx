import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import PosicoesPage from "@/pages/Posicoes";

const posicoes = [
  {
    id: "p1",
    codigo: "A-01-01",
    tipo: "box",
    status: "livre",
    created_at: "2026-01-01",
    updated_at: "2026-01-01",
    saldos: [],
  },
];

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/layout/PageTransition", () => ({
  PageTransition: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-router-dom")>()),
  useSearchParams: () => [new URLSearchParams(), vi.fn()],
}));
vi.mock("@/components/common/AsyncStates", () => ({ ErrorState: () => null }));
vi.mock("@/features/inventory/components/NovaPosicaoDialog", () => ({
  NovaPosicaoDialog: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/features/inventory/components/PosicaoDetalhesDialog", () => ({
  PosicaoDetalhesDialog: () => null,
}));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn(), info: vi.fn() } }));
vi.mock("@/features/inventory/hooks/useEstoque", () => ({
  useEstoque: () => ({
    posicoes,
    loading: false,
    error: null,
    refetch: vi.fn(),
    updatePosicao: { mutateAsync: vi.fn(), isPending: false },
    deletePosicao: { mutateAsync: vi.fn(), isPending: false },
    getEstatisticas: () => ({
      total: 1,
      ocupados: 0,
      livres: 1,
      bloqueados: 0,
      reservados: 0,
      taxaOcupacao: 0,
      taxaOcupacaoPortaPalete: 0,
      taxaOcupacaoBox: 0,
    }),
  }),
}));

describe("F157: selecao em massa pelo proprio checkbox", () => {
  it("marcar o checkbox seleciona — antes so o clique no wrapper funcionava", async () => {
    const user = userEvent.setup();
    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <PosicoesPage />
      </QueryClientProvider>
    );

    const caixa = screen.getByRole("checkbox", {
      name: /selecionar posicao/i,
    }) as HTMLInputElement;
    expect(caixa.checked).toBe(false);

    // Clique no proprio controle, como o teclado faz (Space no checkbox focado).
    await user.click(caixa);

    expect(caixa.checked).toBe(true);
    expect(await screen.findByText(/1 selecionado/)).toBeInTheDocument();
  });
});
