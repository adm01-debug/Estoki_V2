import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HelmetProvider } from "react-helmet-async";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
// A tela migrou os rotulos (cards, titulos de secao, colunas) para t("automacoes.pagina.*").
// Sem inicializar o i18next o react-i18next devolve a chave crua e as assercoes por texto
// deixam de encontrar os rotulos.
import i18n from "@/i18n";
import AutomacoesPage from "@/pages/admin/AutomacoesPage";

const { toastError, toastSuccess } = vi.hoisted(() => ({
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
}));

vi.mock("sonner", () => ({ toast: { success: toastSuccess, error: toastError } }));

const updateMock = vi.fn();

const logs = [
  {
    id: "log-1",
    integration: "sap_b1",
    action: "get_items",
    request: { action: "get_items" },
    response: { value: [] },
    status: null,
    created_at: new Date().toISOString(),
  },
  {
    id: "log-2",
    integration: "totvs_protheus",
    action: "get_products",
    request: { action: "get_products" },
    response: { error: "timeout" },
    status: null,
    created_at: new Date().toISOString(),
  },
];

const sugestoes = [
  {
    id: "sug-1",
    product_name: "Fone Bluetooth",
    sku: "FONE-001",
    current_stock: 2,
    reorder_point: 10,
    suggested_quantity: 40,
    supplier_name: "Fornecedor A",
    estimated_delivery: "2026-12-01",
    status: "pending",
    created_at: new Date().toISOString(),
    quantidade_ajustada: null,
    decidido_em: null,
    observacao: null,
  },
  {
    id: "sug-2",
    product_name: "Cabo USB-C",
    sku: "CABO-002",
    current_stock: 0,
    reorder_point: 5,
    suggested_quantity: 20,
    supplier_name: null,
    estimated_delivery: null,
    status: "approved",
    created_at: new Date().toISOString(),
    quantidade_ajustada: 30,
    decidido_em: "2026-12-26T10:00:00.000Z",
    observacao: null,
  },
];

// F268: uma decisao ja registrada pela trigger, para a tela exibir o rastro.
const historico = [
  {
    id: "hist-1",
    suggestion_id: "sug-2",
    product_id: "prod-2",
    status_anterior: "pending",
    status_novo: "approved",
    quantidade_sugerida: 20,
    quantidade_ajustada: 30,
    usuario_id: "usuario-12345678",
    criado_em: "2026-12-26T10:00:00.000Z",
  },
];

const saude = {
  crons: [
    {
      jobid: 35,
      jobname: "produtos-sync-catalogo",
      schedule: "*/30 * * * *",
      ultima_execucao: new Date().toISOString(),
      ultimo_status: "succeeded",
      falhas_48h: 0,
    },
    {
      jobid: 39,
      jobname: "dashboard-mv-refresh",
      schedule: "20 7 * * *",
      ultima_execucao: null,
      ultimo_status: "failed",
      falhas_48h: 3,
    },
  ],
  catalogo: {
    produtos: 20814,
    cursor_ate: "2026-11-26T09:51:00Z",
    cursor_sku: "SKU-999",
    ultima_execucao: new Date().toISOString(),
    ultima_duracao_ms: 1838,
    ultimo_resultado: { modo: "incremental", replicados: 0 },
  },
  gerado_em: new Date().toISOString(),
};

const tabela = (nome: string) => {
  const resultado = {
    data:
      nome === "integration_logs"
        ? logs
        : nome === "reorder_suggestions"
          ? sugestoes
          : nome === "historico_reposicao"
            ? historico
            : [],
    error: null,
  };
  const chain: Record<string, unknown> = {};
  chain.select = vi.fn(() => chain);
  chain.order = vi.fn(() => chain);
  chain.gte = vi.fn(() => chain);
  chain.eq = vi.fn(() => chain);
  chain.limit = vi.fn(() => Promise.resolve(resultado));
  chain.update = updateMock.mockImplementation(() => ({
    // `.select("id")` no fim do update: devolver a linha e obrigatorio desde a etapa 285
    // (`exigirLinhaAfetada`), senao a tela reporta "sem permissao" em todo update.
    eq: vi.fn(() => ({
      select: vi.fn(() => Promise.resolve({ data: [{ id: "sugestao-1" }], error: null })),
    })),
  }));
  return chain;
};

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: vi.fn((nome: string) => tabela(nome)),
    rpc: vi.fn(() => Promise.resolve({ data: saude, error: null })),
  },
}));

const renderPagina = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <AutomacoesPage />
      </QueryClientProvider>
    </HelmetProvider>
  );
};

describe("AutomacoesPage", () => {
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });

  beforeEach(() => {
    updateMock.mockClear();
    toastError.mockClear();
    toastSuccess.mockClear();
  });

  it("mostra os totais de execucoes, falhas e sugestoes pendentes", async () => {
    renderPagina();

    const valor = (rotulo: string) =>
      screen.getAllByText(rotulo)[0].parentElement?.textContent ?? "";

    await waitFor(() => expect(screen.getAllByText("SAP Business One").length).toBeGreaterThan(0));
    expect(valor("Execuções registradas")).toContain("2");
    expect(valor("Execuções com erro")).toContain("1");
    expect(valor("Sugestões pendentes")).toContain("1");
    expect(screen.getByText("TOTVS Protheus")).toBeInTheDocument();
  });

  it("mostra a saude dos jobs de cron e do catalogo replicado", async () => {
    renderPagina();

    await waitFor(() => expect(screen.getByText("Saúde da sincronização")).toBeInTheDocument());
    expect(await screen.findByText("20.814")).toBeInTheDocument();
    expect(screen.getByText("produtos-sync-catalogo")).toBeInTheDocument();
    expect(screen.getByText("dashboard-mv-refresh")).toBeInTheDocument();
    expect(screen.getByText("1 job(s) com falha")).toBeInTheDocument();
    expect(screen.getByText("Falhas nas últimas 48h")).toBeInTheDocument();
  });

  it("aprova uma sugestao de reposicao", async () => {
    const usuario = userEvent.setup();
    renderPagina();

    await waitFor(() => expect(screen.getAllByText("Fone Bluetooth").length).toBeGreaterThan(0));
    await usuario.click(screen.getAllByRole("button", { name: "Aprovar" })[0]);

    await waitFor(() =>
      expect(updateMock).toHaveBeenCalledWith(expect.objectContaining({ status: "approved" }))
    );
    await waitFor(() => expect(toastSuccess).toHaveBeenCalled());
  });

  // Etapa 285: RLS bloqueando o UPDATE nao gera erro no PostgREST (0 linhas, "sucesso").
  // Sem a checagem a tela mostrava "Sugestao de reposicao atualizada" sem ter alterado nada.
  it("avisa quando a aprovacao nao altera nenhuma linha", async () => {
    const usuario = userEvent.setup();
    updateMock.mockImplementationOnce(() => ({
      eq: vi.fn(() => ({
        select: vi.fn(() => Promise.resolve({ data: [], error: null })),
      })),
    }));
    renderPagina();

    await waitFor(() => expect(screen.getAllByText("Fone Bluetooth").length).toBeGreaterThan(0));
    await usuario.click(screen.getAllByRole("button", { name: "Aprovar" })[0]);

    await waitFor(() =>
      expect(toastError).toHaveBeenCalledWith(
        expect.stringContaining("Sem permissão para alterar a sugestão de reposição")
      )
    );
    expect(toastSuccess).not.toHaveBeenCalled();
  });

  // F268: aprovar sem digitar quantidade grava o sugerido, para o pedido de compra nao sair
  // sem numero quando o comprador so clica no botao.
  it("registra a quantidade pedida quando o comprador aprova", async () => {
    const usuario = userEvent.setup();
    renderPagina();

    await waitFor(() => expect(screen.getAllByText("Fone Bluetooth").length).toBeGreaterThan(0));
    await usuario.click(screen.getAllByRole("button", { name: "Aprovar" })[0]);

    await waitFor(() =>
      expect(updateMock).toHaveBeenCalledWith(
        expect.objectContaining({ status: "approved", quantidade_ajustada: 40 })
      )
    );
  });

  it("mostra o historico de decisoes de reposicao", async () => {
    renderPagina();

    await waitFor(() =>
      expect(screen.getByText("Histórico de decisões de reposição")).toBeInTheDocument()
    );
    expect(await screen.findByText("Pendente → Aprovada")).toBeInTheDocument();
    expect(screen.getAllByText("Cabo USB-C").length).toBeGreaterThanOrEqual(2);
  });
});
