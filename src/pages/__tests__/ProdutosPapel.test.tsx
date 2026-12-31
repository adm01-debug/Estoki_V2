import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { BrowserRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import * as useProdutosHook from "@/hooks/useProdutos";
import Produtos from "../Produtos";
import "@testing-library/jest-dom";

vi.mock("@/hooks/useProdutos", () => ({
  useProdutos: vi.fn(),
}));

vi.mock("@/hooks/useAuditLog", () => ({
  useAuditLog: () => ({ log: { custom: vi.fn() } }),
}));

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({
    children,
    title,
    rightAction,
  }: {
    children?: React.ReactNode;
    title?: string;
    rightAction?: React.ReactNode;
  }) => (
    <div data-testid="app-layout">
      <h1>{title}</h1>
      {rightAction}
      {children}
    </div>
  ),
}));

const papel = { atual: "operador" as "operador" | "supervisor" | "admin" };

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ role: papel.atual }),
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

const montarHook = () => {
  (
    useProdutosHook.useProdutos as unknown as { mockReturnValue: (v: unknown) => void }
  ).mockReturnValue({
    produtos: [
      {
        id: "1",
        nome: "Produto Real",
        sku: "REAL1",
        unidade: "UN",
        curva_abc: "A",
        estoque_minimo: 0,
        estoque_maximo: null,
        fornecedor_principal: null,
        created_at: new Date().toISOString(),
      },
    ],
    total: 1,
    page: 1,
    pageCount: 1,
    loading: false,
    isFetching: false,
    error: null,
    refetch: vi.fn(),
    stats: { total: 1, curvaA: 1, curvaB: 0, curvaC: 0 },
    createProduto: { isPending: false, mutateAsync: vi.fn() },
    updateProduto: { isPending: false, mutateAsync: vi.fn() },
    inativarProduto: { isPending: false, mutateAsync: vi.fn() },
    reativarProduto: { isPending: false, mutateAsync: vi.fn() },
  });
};

const renderizar = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <BrowserRouter>
          <Produtos />
        </BrowserRouter>
      </HelmetProvider>
    </QueryClientProvider>
  );

describe("ProdutosPage — acoes de escrita por papel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("esconde 'Novo Produto' e a importacao em massa do operador, mantendo Exportar", () => {
    papel.atual = "operador";
    montarHook();
    renderizar();

    expect(screen.queryByRole("button", { name: /Novo Produto/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Importar/i })).toBeNull();
    expect(screen.getByRole("button", { name: /Exportar/i })).toBeInTheDocument();
  });

  it("mostra 'Novo Produto' para supervisor", () => {
    papel.atual = "supervisor";
    montarHook();
    renderizar();

    expect(screen.getByRole("button", { name: /Novo Produto/i })).toBeInTheDocument();
  });

  it("nao oferece 'Editar produto' ao operador no detalhe aberto pelo grid", () => {
    papel.atual = "operador";
    montarHook();
    renderizar();

    fireEvent.click(screen.getByRole("row", { name: /Produto Real/ }));

    expect(screen.queryByTestId("produto-editar")).toBeNull();
  });

  it("oferece 'Editar produto' ao supervisor no detalhe aberto pelo grid", () => {
    papel.atual = "supervisor";
    montarHook();
    renderizar();

    fireEvent.click(screen.getByRole("row", { name: /Produto Real/ }));

    expect(screen.getByTestId("produto-editar")).toBeInTheDocument();
  });
});
