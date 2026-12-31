import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Produtos from "../Produtos";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import * as useProdutosHook from "@/hooks/useProdutos";
import "@testing-library/jest-dom";

vi.mock("@/hooks/useProdutos", () => ({ useProdutos: vi.fn() }));
// A pagina usa o hook real so para o loading; aqui ele devolve o mock acima.
vi.mock("@/hooks/useAuditLog", () => ({ useAuditLog: () => ({ log: { custom: vi.fn() } }) }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ role: "operador" }) }));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: any) => <div data-testid="app-layout">{children}</div>,
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

const produtos = Array.from({ length: 12 }, (_, i) => ({
  id: `p-${i + 1}`,
  nome: `Produto ${String.fromCharCode(65 + i)}`,
  sku: `SKU-${i + 1}`,
  unidade: "UN",
  curva_abc: "A",
  estoque_minimo: 0,
  estoque_maximo: null,
  fornecedor_principal: null,
  ativo: true,
  created_at: new Date().toISOString(),
}));

const montarHook = (overrides: Record<string, unknown> = {}) => {
  (useProdutosHook.useProdutos as any).mockReturnValue({
    produtos,
    total: produtos.length,
    page: 1,
    pageCount: 1,
    loading: false,
    isFetching: false,
    error: null,
    refetch: vi.fn(),
    stats: { total: 12, curvaA: 12, curvaB: 0, curvaC: 0 },
    createProduto: { isPending: false, mutateAsync: vi.fn() },
    updateProduto: { isPending: false, mutateAsync: vi.fn() },
    inativarProduto: { isPending: false, mutateAsync: vi.fn() },
    reativarProduto: { isPending: false, mutateAsync: vi.fn() },
    ...overrides,
  });
};

const renderizar = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <HelmetProvider>
        <MemoryRouter>
          <Produtos />
        </MemoryRouter>
      </HelmetProvider>
    </QueryClientProvider>
  );

describe("Produtos — tabela com ordenar, filtrar e paginar (DataTable)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("mostra os produtos numa tabela com cabecalho ordenavel e pagina", async () => {
    montarHook();
    const user = userEvent.setup();
    renderizar();

    // A lista agora e' uma <table> de verdade (DataTable), com cabecalho de colunas.
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Nome" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "SKU" })).toBeInTheDocument();

    // Ordenar por Nome: o cabecalho alterna a direcao a cada clique.
    const linhas = () => within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(linhas()[0]).toHaveTextContent("Produto A");

    await user.click(screen.getByRole("columnheader", { name: "Nome" }));
    expect(linhas()[0]).toHaveTextContent("Produto L");

    await user.click(screen.getByRole("columnheader", { name: "Nome" }));
    expect(linhas()[0]).toHaveTextContent("Produto A");
  });

  it("filtra a tabela pela busca interna do DataTable", async () => {
    montarHook();
    const user = userEvent.setup();
    renderizar();

    const buscaTabela = screen.getByPlaceholderText("Buscar...");
    await user.type(buscaTabela, "Produto C");

    const linhas = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(linhas).toHaveLength(1);
    expect(linhas[0]).toHaveTextContent("Produto C");
  });

  it("pagina a tabela em 10 linhas e avanca para a proxima pagina", async () => {
    montarHook();
    const user = userEvent.setup();
    renderizar();

    const linhasPagina1 = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(linhasPagina1).toHaveLength(10);

    await user.click(screen.getByRole("button", { name: /Pr.xima p.gina/ }));
    const linhasPagina2 = within(screen.getByRole("table")).getAllByRole("row").slice(1);
    expect(linhasPagina2).toHaveLength(2);
  });

  it("mostra o aviso de vazio quando nao ha produto e recarrega no erro", () => {
    const refetch = vi.fn();
    montarHook({ produtos: [], total: 0, error: new Error("falhou"), refetch });
    renderizar();

    expect(screen.getByText("Nenhum produto encontrado", { selector: "td" })).toBeInTheDocument();
    expect(screen.getByText(/carregar os produtos/)).toBeInTheDocument();
    screen.getByRole("button", { name: "Tentar novamente" }).click();
    expect(refetch).toHaveBeenCalled();
  });

  it("abre o detalhe ao clicar na linha e tambem pelo teclado", async () => {
    montarHook();
    const user = userEvent.setup();
    renderizar();

    await user.click(screen.getByRole("row", { name: /Produto B/ }));
    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");

    const linhaA = screen.getByRole("row", { name: /Produto A/ });
    linhaA.focus();
    await user.keyboard("{Enter}");
    expect(screen.getAllByRole("dialog").length).toBeGreaterThan(0);
  });
});
