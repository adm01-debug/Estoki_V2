import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import "@testing-library/jest-dom";
import i18n from "@/i18n";

const { calcularMock, contarMock, toastErro, listarRegrasMock, salvarRegraMock, removerRegraMock } =
  vi.hoisted(() => ({
    calcularMock: vi.fn(),
    contarMock: vi.fn(),
    toastErro: vi.fn(),
    listarRegrasMock: vi.fn(),
    salvarRegraMock: vi.fn(),
    removerRegraMock: vi.fn(),
  }));

// Radix Select mede o trigger com ResizeObserver, que o jsdom nao implementa.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
} as unknown as typeof ResizeObserver;

vi.mock("sonner", () => ({ toast: { error: toastErro, success: vi.fn() } }));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/layout/PageTransition", () => ({
  PageTransition: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("../../services/estoqueSegurancaService", async () => {
  const real = await vi.importActual<typeof import("../../services/estoqueSegurancaService")>(
    "../../services/estoqueSegurancaService"
  );
  return {
    ...real,
    estoqueSegurancaService: { calcular: calcularMock, contarSemGiro: contarMock },
  };
});

vi.mock("../../services/regraPontoPedidoService", async () => {
  const real = await vi.importActual<typeof import("../../services/regraPontoPedidoService")>(
    "../../services/regraPontoPedidoService"
  );
  return {
    ...real,
    regraPontoPedidoService: {
      listar: listarRegrasMock,
      salvar: salvarRegraMock,
      remover: removerRegraMock,
    },
  };
});

const EstoqueSegurancaPage = (await import("../EstoqueSegurancaPage")).default;

function item(n: number, extra: Record<string, unknown> = {}) {
  return {
    produto_id: `p-${n}`,
    sku: `SKU-${n}`,
    nome: `Produto ${n}`,
    giro_mensal: 30,
    estoque_atual: 2,
    estoque_seguranca: 45,
    ponto_pedido: 60,
    estoque_maximo: null,
    abaixo_do_seguro: false,
    abaixo_do_ponto: true,
    quantidade_sugerida: 58,
    ...extra,
  };
}

function resposta(produtos: ReturnType<typeof item>[]) {
  return {
    total_produtos: 100,
    total_abaixo_do_seguro: 3,
    total_abaixo_do_ponto: produtos.length,
    produtos,
    timestamp: "2026-12-07T00:00:00Z",
  };
}

function renderizar() {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <EstoqueSegurancaPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe("EstoqueSegurancaPage", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });
  beforeEach(() => {
    vi.clearAllMocks();
    contarMock.mockResolvedValue(0);
    listarRegrasMock.mockResolvedValue([]);
    salvarRegraMock.mockResolvedValue(undefined);
    removerRegraMock.mockResolvedValue(undefined);
  });

  it("lista produtos abaixo do ponto com a quantidade sugerida", async () => {
    calcularMock.mockResolvedValue(resposta([item(1, { abaixo_do_seguro: true })]));
    renderizar();
    expect(await screen.findByText("Produto 1")).toBeInTheDocument();
    expect(screen.getByText("SKU-1")).toBeInTheDocument();
    expect(screen.getByText("58")).toBeInTheDocument();
    expect(screen.getByText("Abaixo da segurança")).toBeInTheDocument();
    expect(calcularMock).toHaveBeenCalledWith({ fator_seguranca: 1.5, lead_time_dias: 15 });
  });

  it("mostra estado vazio quando nada está abaixo do ponto", async () => {
    calcularMock.mockResolvedValue(resposta([]));
    renderizar();
    expect(await screen.findByText("Nenhum produto abaixo do ponto de pedido")).toBeInTheDocument();
  });

  it("avisa quantos produtos estão sem giro mensal", async () => {
    calcularMock.mockResolvedValue(resposta([]));
    contarMock.mockResolvedValue(20977);
    renderizar();
    expect(
      await screen.findByText(/20977 de 100 produtos não têm giro mensal/)
    ).toBeInTheDocument();
  });

  it("erro: toast, mensagem e nova tentativa", async () => {
    calcularMock.mockRejectedValueOnce(new Error("falhou"));
    calcularMock.mockResolvedValueOnce(resposta([item(1)]));
    renderizar();
    expect(await screen.findByRole("alert")).toHaveTextContent("falhou");
    await waitFor(() => expect(toastErro).toHaveBeenCalled());
    await userEvent.click(screen.getByRole("button", { name: /tentar novamente/i }));
    expect(await screen.findByText("Produto 1")).toBeInTheDocument();
  });

  it("recalcula com os parâmetros informados no formulário", async () => {
    calcularMock.mockResolvedValue(resposta([item(1)]));
    renderizar();
    await screen.findByText("Produto 1");
    const fator = screen.getByLabelText(/Fator de segurança/);
    const lead = screen.getByLabelText(/Lead time/);
    await userEvent.clear(fator);
    await userEvent.type(fator, "2");
    await userEvent.clear(lead);
    await userEvent.type(lead, "30");
    await userEvent.click(screen.getByRole("button", { name: "Recalcular" }));
    await waitFor(() =>
      expect(calcularMock).toHaveBeenLastCalledWith({ fator_seguranca: 2, lead_time_dias: 30 })
    );
  });

  it("parâmetro fora do limite não chama o backend", async () => {
    calcularMock.mockResolvedValue(resposta([item(1)]));
    renderizar();
    await screen.findByText("Produto 1");
    const fator = screen.getByLabelText(/Fator de segurança/);
    await userEvent.clear(fator);
    await userEvent.type(fator, "5");
    await userEvent.click(screen.getByRole("button", { name: "Recalcular" }));
    expect(await screen.findByText(/Informe fator entre 1 e 3/)).toBeInTheDocument();
    expect(calcularMock).toHaveBeenCalledTimes(1);
  });

  it("abre a regra do produto e grava os valores informados", async () => {
    calcularMock.mockResolvedValue(resposta([item(1)]));
    renderizar();
    await screen.findByText("Produto 1");
    await userEvent.click(
      screen.getByRole("button", { name: "Definir regra de reposição de Produto 1" })
    );
    const quantidade = await screen.findByLabelText("Quantidade sugerida");
    await userEvent.clear(quantidade);
    await userEvent.type(quantidade, "25");
    await userEvent.click(screen.getByRole("button", { name: "Salvar" }));
    await waitFor(() =>
      expect(salvarRegraMock).toHaveBeenCalledWith(
        expect.objectContaining({ produto_id: "p-1", quantidade_pedido_sugerida: 25 })
      )
    );
  });

  it("produto com regra aparece marcado na tabela", async () => {
    calcularMock.mockResolvedValue(resposta([item(1)]));
    listarRegrasMock.mockResolvedValue([
      {
        produto_id: "p-1",
        tenant_id: "t-1",
        ativo: true,
        ponto_pedido: 60,
        estoque_minimo: 45,
        estoque_maximo: null,
        lead_time_dias: 7,
        quantidade_pedido_sugerida: null,
        fornecedor_preferencial: null,
      },
    ]);
    renderizar();
    expect(await screen.findByText("com regra")).toBeInTheDocument();
  });

  it("pagina no cliente com 20 linhas por página", async () => {
    calcularMock.mockResolvedValue(resposta(Array.from({ length: 25 }, (_, i) => item(i + 1))));
    renderizar();
    await screen.findByText("Produto 1");
    expect(screen.queryByText("Produto 21")).not.toBeInTheDocument();
    expect(screen.getByText("Página 1 de 2")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Próximo" }));
    expect(await screen.findByText("Produto 21")).toBeInTheDocument();
    expect(screen.queryByText("Produto 1")).not.toBeInTheDocument();
  });
});
