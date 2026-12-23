import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AjustesEstoquePage from "@/pages/AjustesEstoque";

// O Radix Select usa a Pointer Events API, que o jsdom nao implementa.
if (!Element.prototype.hasPointerCapture) {
  Element.prototype.hasPointerCapture = () => false;
  Element.prototype.releasePointerCapture = () => {};
  Element.prototype.setPointerCapture = () => {};
}
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}
// O seletor de produto usa cmdk, que observa o tamanho da lista.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

const createAdjustment = vi.fn(() => Promise.resolve({}));
const updateStatus = vi.fn();

// A lista de ajustes vem daqui para o teste poder injetar um pendente.
let lista: Record<string, unknown>[] = [];

const lotes = [
  {
    id: "lote-1",
    numero_lote: "LOTE-A",
    quantidade_atual: 7,
    data_validade: "2027-01-01",
    data_recebimento: "2026-12-01",
    produto_id: "prod-1",
  },
];

vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/layout/PageTransition", () => ({
  PageTransition: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "user-1" }, role: "admin" }),
}));
vi.mock("@/hooks/useAdjustments", () => ({
  useAdjustments: () => ({
    adjustments: lista,
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
    createAdjustment: { mutateAsync: createAdjustment, isPending: false },
    updateStatus: { mutate: updateStatus, isPending: false },
  }),
}));

vi.mock("@/integrations/supabase/client", () => {
  const chain: Record<string, unknown> = {};
  chain.select = vi.fn(() => chain);
  chain.eq = vi.fn((coluna: string) =>
    coluna === "produto_id" ? Promise.resolve({ data: lotes, error: null }) : chain
  );
  // A busca de produto agora termina em `.limit()` (50 por vez, no servidor).
  chain.order = vi.fn(() => chain);
  // A rotacao FEFO filtra `.gt("quantidade_atual", 0)` e so entao resolve.
  chain.gt = vi.fn(() => Promise.resolve({ data: lotes, error: null }));
  chain.limit = vi.fn(() =>
    Promise.resolve({
      data: [{ id: "prod-1", nome: "Fone", sku: "FONE-1" }],
      error: null,
    })
  );
  (globalThis as any).__dbgChain = chain;
  return { supabase: { from: vi.fn(() => chain) } };
});

const renderPagina = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  (globalThis as any).__qc = queryClient;
  return render(
    <QueryClientProvider client={queryClient}>
      <AjustesEstoquePage />
    </QueryClientProvider>
  );
};

describe("AjustesEstoque — lote obrigatorio", () => {
  beforeEach(() => {
    createAdjustment.mockClear();
    updateStatus.mockClear();
    lista = [];
  });

  it("nao envia ajuste sem lote escolhido", async () => {
    const usuario = userEvent.setup();
    renderPagina();

    await usuario.click(screen.getByRole("button", { name: /novo ajuste/i }));

    const enviar = screen.getByRole("button", { name: /enviar para aprovação/i });
    expect(enviar).toBeDisabled();

    await usuario.click(screen.getByRole("combobox", { name: /produto/i }));
    const opcoes = await screen.findAllByText(/Fone/);
    await usuario.click(opcoes[opcoes.length - 1]);

    // produto escolhido, lote ainda nao: o envio continua bloqueado
    await waitFor(() => expect(enviar).toBeDisabled());
    expect(createAdjustment).not.toHaveBeenCalled();
  });
});

describe("AjustesEstoque — aprovacao confirmada", () => {
  beforeEach(() => {
    updateStatus.mockClear();
    lista = [
      {
        id: "adj-1",
        produto_id: "prod-1",
        lote_id: "lote-1",
        posicao_id: null,
        quantidade_anterior: 7,
        quantidade_nova: 5,
        diferenca: -2,
        motivo: "quebra",
        observacoes: null,
        status: "pendente",
        operador_id: "user-2",
        created_at: "2026-12-01T10:00:00Z",
        produto: { nome: "Fone", sku: "FONE-1" },
        lote: { numero_lote: "LOTE-A" },
      },
    ];
  });

  it("so chama a aprovacao depois da confirmacao", async () => {
    const usuario = userEvent.setup();
    renderPagina();

    const aprovar = await screen.findByRole("button", { name: "Aprovar ajuste" });
    await usuario.click(aprovar);

    // clicou no icone: nada foi aplicado ainda, e o dialogo pede confirmacao
    expect(updateStatus).not.toHaveBeenCalled();
    expect(await screen.findByText(/Aprovar este ajuste\?/)).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: /^Aprovar$/ }));
    await waitFor(() =>
      expect(updateStatus).toHaveBeenCalledWith({ id: "adj-1", status: "aprovado" })
    );
  });

  it("cancelar fecha a confirmacao sem mexer no ajuste", async () => {
    const usuario = userEvent.setup();
    renderPagina();

    await usuario.click(await screen.findByRole("button", { name: "Rejeitar ajuste" }));
    expect(await screen.findByText(/Rejeitar este ajuste\?/)).toBeInTheDocument();

    await usuario.click(screen.getByRole("button", { name: /^Cancelar$/ }));
    await waitFor(() => expect(screen.queryByText(/Rejeitar este ajuste\?/)).toBeNull());
    expect(updateStatus).not.toHaveBeenCalled();
  });
});

describe("AjustesEstoque — validacao de dominio (F020)", () => {
  beforeEach(() => {
    createAdjustment.mockClear();
    updateStatus.mockClear();
    lista = [];
  });

  it("nao deixa enviar quando a nova quantidade e igual a atual", async () => {
    const usuario = userEvent.setup();
    renderPagina();

    await usuario.click(screen.getByRole("button", { name: /novo ajuste/i }));
    await usuario.click(screen.getByRole("combobox", { name: /produto/i }));
    const opcoes = await screen.findAllByText(/Fone/);
    await usuario.click(opcoes[opcoes.length - 1]);

    const combo = document.getElementById("lote") as HTMLElement;
    await new Promise((r) => setTimeout(r, 1500));
    const q = (globalThis as any).__qc;
    console.log("DBG4:", JSON.stringify(q?.getQueryCache().getAll().map((x: any) => [String(x.queryKey), x.state.status, x.state.error?.message])));
    await waitFor(() => expect(combo).not.toBeDisabled());
    await usuario.click(combo);
    const lote = await screen.findByText(/LOTE-A/);
    await usuario.click(lote);

    const enviar = screen.getByRole("button", { name: /enviar para aprovação/i });
    // ajuste 0 -> 0 nao muda nada no estoque; antes o botao ficava habilitado
    await waitFor(() => expect(enviar).toBeDisabled());

    await usuario.type(screen.getByLabelText(/nova qtd/i), "3");
    await waitFor(() => expect(enviar).toBeEnabled());
  });

  it("quantidade vazia nao vira NaN", async () => {
    const usuario = userEvent.setup();
    renderPagina();
    await usuario.click(screen.getByRole("button", { name: /novo ajuste/i }));

    const atual = screen.getByLabelText(/qtd. atual/i) as HTMLInputElement;
    await usuario.clear(atual);
    expect(atual.value).toBe("0");
  });
});
