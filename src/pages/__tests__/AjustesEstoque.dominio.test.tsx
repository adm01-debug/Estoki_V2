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
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

const toast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));

const createAdjustment = vi.fn(() => Promise.resolve({}));
vi.mock("@/hooks/useAdjustments", () => ({
  useAdjustments: () => ({
    adjustments: [],
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
    createAdjustment: { mutateAsync: createAdjustment, isPending: false },
    updateStatus: { mutate: vi.fn(), isPending: false },
  }),
}));

// Todas as consultas desta tela terminam vazias; o alvo do teste e o pedido ao hook.
vi.mock("@/integrations/supabase/client", () => {
  const chain: Record<string, unknown> = {};
  chain.select = vi.fn(() => chain);
  chain.eq = vi.fn(() => chain);
  chain.gt = vi.fn(() => chain);
  chain.order = vi.fn(() => chain);
  chain.limit = vi.fn(() => Promise.resolve({ data: [], error: null }));
  chain.or = vi.fn(() => chain);
  chain.maybeSingle = vi.fn(() => Promise.resolve({ data: null, error: null }));
  return { supabase: { from: vi.fn(() => chain) } };
});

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
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (k: string) => k }) }));
vi.mock("@/components/ui/select", () => ({
  Select: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectTrigger: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectValue: () => null,
  SelectContent: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  SelectItem: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

const renderPagina = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <AjustesEstoquePage />
    </QueryClientProvider>
  );
};

const novaQtd = () => screen.getByLabelText(/nova qtd/i) as HTMLInputElement;
const qtdAtual = () => screen.getByLabelText(/qtd. atual/i) as HTMLInputElement;
const enviar = () => screen.getByRole("button", { name: /enviar para aprovação/i });

async function abrirDialogo() {
  const usuario = userEvent.setup();
  renderPagina();
  await usuario.click(screen.getByRole("button", { name: /novo ajuste/i }));
  return usuario;
}

describe("AjustesEstoque — validacao de dominio (F020)", () => {
  beforeEach(() => {
    createAdjustment.mockClear();
    toast.mockClear();
  });

  it("aceita quantidade inteira maior que zero", async () => {
    const usuario = await abrirDialogo();
    await usuario.tripleClick(novaQtd());
    await usuario.keyboard("5");
    expect(novaQtd().value).toBe("5");
    // sem produto e sem destino o botao nem habilitaria; a validacao do envio
    // continua avisando em vez de falhar em silencio
    expect(createAdjustment).not.toHaveBeenCalled();
  });

  it("quantidade vazia vira 0 em vez de NaN", async () => {
    const usuario = await abrirDialogo();
    await usuario.tripleClick(qtdAtual());
    await usuario.keyboard("7");
    expect(qtdAtual().value).toBe("7");
    await usuario.clear(qtdAtual());
    expect(qtdAtual().value).toBe("0");
    expect(novaQtd().value).toBe("0");
  });

  it("input de quantidade e passo inteiro e nao aceita negativo", async () => {
    await abrirDialogo();
    expect(qtdAtual().getAttribute("step")).toBe("1");
    expect(novaQtd().getAttribute("step")).toBe("1");
    expect(qtdAtual().getAttribute("min")).toBe("0");
    expect(novaQtd().getAttribute("min")).toBe("0");
  });

  it("campo descartado nao vira NaN nem negativo no estado", async () => {
    const usuario = await abrirDialogo();
    await usuario.tripleClick(novaQtd());
    await usuario.keyboard("-3");
    // o sinal negativo nao fica no estado: o menor valor aceito e zero
    await waitFor(() => expect(novaQtd().value).toBe("0"));
  });
});
