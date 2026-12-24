import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PosicoesPage from "@/pages/Posicoes";

const { mutateAsync, toastError, posicoes } = vi.hoisted(() => {
  const comSaldo = {
    id: "p1",
    codigo: "A-01-01",
    tipo: "box",
    status: "ocupado",
    created_at: "2026-01-01",
    updated_at: "2026-01-01",
    saldos: [
      { id: "s1", produto_id: "pr1", lote_id: null, quantidade: 5, data_entrada: "2026-01-01" },
    ],
  };
  const vazia = {
    id: "p2",
    codigo: "A-01-02",
    tipo: "box",
    status: "livre",
    created_at: "2026-01-01",
    updated_at: "2026-01-01",
    saldos: [],
  };
  return {
    mutateAsync: vi.fn(() => Promise.resolve(undefined)),
    toastError: vi.fn(),
    posicoes: [comSaldo, vazia],
  };
});

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/layout/PageTransition", () => ({
  PageTransition: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
// A pagina le `?posicao=<id>` (busca global); os testes montam a pagina sem Router.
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
vi.mock("sonner", () => ({
  toast: { error: toastError, success: vi.fn(), info: vi.fn() },
}));
vi.mock("@/features/inventory/hooks/useEstoque", () => ({
  useEstoque: () => ({
    posicoes,
    loading: false,
    error: null,
    refetch: vi.fn(),
    updatePosicao: { mutateAsync, isPending: false },
    deletePosicao: { mutateAsync: vi.fn(), isPending: false },
    getEstatisticas: () => ({
      total: posicoes.length,
      ocupados: 1,
      livres: 1,
      bloqueados: 0,
      reservados: 0,
      taxaOcupacao: 50,
      taxaOcupacaoPortaPalete: 0,
      taxaOcupacaoBox: 50,
    }),
  }),
}));

const renderPage = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <PosicoesPage />
    </QueryClientProvider>
  );

const selecionarPrimeira = async (user: ReturnType<typeof userEvent.setup>) => {
  const checkbox = screen.getAllByRole("checkbox")[0];
  // F157: o checkbox passou a ter o proprio handler; clicar no wrapper nao seleciona mais.
  await user.click(checkbox);
  await screen.findByText(/1 selecionado/);
};

describe("Posicoes: bloquear/liberar em massa", () => {
  beforeEach(() => {
    mutateAsync.mockClear();
    toastError.mockClear();
  });

  it("nao altera nada ao clicar em Liberar: abre a confirmacao", async () => {
    const user = userEvent.setup();
    renderPage();
    await selecionarPrimeira(user);

    await user.click(screen.getByRole("button", { name: /Liberar/ }));

    expect(await screen.findByText(/Liberar 1 posição\(ões\)\?/)).toBeInTheDocument();
    expect(mutateAsync).not.toHaveBeenCalled();
  });

  it("avisa quantas selecionadas tem saldo e seriam recusadas", async () => {
    const user = userEvent.setup();
    renderPage();
    await selecionarPrimeira(user);

    await user.click(screen.getByRole("button", { name: /Liberar/ }));

    expect(await screen.findByText(/1 das selecionadas ainda têm saldo/)).toBeInTheDocument();
  });

  it("confirma e aplica o status escolhido no lote", async () => {
    const user = userEvent.setup();
    renderPage();
    await selecionarPrimeira(user);

    await user.click(screen.getByRole("button", { name: /Bloquear/ }));
    const confirmar = await screen.findByRole("button", { name: /^Bloquear$/ });
    await user.click(confirmar);

    await waitFor(() =>
      expect(mutateAsync).toHaveBeenCalledWith({ ids: ["p1"], status: "bloqueado" })
    );
  });

  it("mostra a recusa do servidor em vez de mensagem generica", async () => {
    mutateAsync.mockRejectedValueOnce(
      new Error(
        "Posição com saldo não pode ficar livre: A-01-01. Transfira o estoque antes de liberar."
      )
    );
    const user = userEvent.setup();
    renderPage();
    await selecionarPrimeira(user);

    await user.click(screen.getByRole("button", { name: /Liberar/ }));
    await user.click(await screen.findByRole("button", { name: /^Liberar$/ }));

    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith(
        "Posição com saldo não pode ficar livre: A-01-01. Transfira o estoque antes de liberar."
      )
    );
  });
});
