import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import "@testing-library/jest-dom";

// E-136: o botao "Acoes" da barra de selecao so disparava haptics.error() -- a selecao existia
// sem nenhuma acao em massa. Agora abre o menu com exportar, priorizar fila e limpar.

const { atualizarVarias, refetch, exportRowsToCSV, toastErro, toastSucesso } = vi.hoisted(() => ({
  atualizarVarias: vi.fn(async () => ({ atualizadas: 2, linhas: [] })),
  refetch: vi.fn(async () => undefined),
  exportRowsToCSV: vi.fn(),
  toastErro: vi.fn(),
  toastSucesso: vi.fn(),
}));

const TRIAGENS = [
  {
    id: "11111111-1111-4111-8111-111111111111",
    lote_id: "aaaaaaaa-1111-4111-8111-111111111111",
    fila: "programada",
    resultado: null,
    data_fim: null,
    data_inicio: "2026-12-24T10:00:00Z",
    lotes: { numero_lote: "L-1", produtos: { nome: "Caneca", sku: "CN-1" } },
  },
  {
    id: "22222222-2222-4222-8222-222222222222",
    lote_id: "aaaaaaaa-1111-4111-8111-111111111111",
    fila: "diaria",
    resultado: "aprovado",
    data_fim: "2026-12-24T12:00:00Z",
    data_inicio: "2026-12-24T11:00:00Z",
    lotes: { numero_lote: "L-1", produtos: { nome: "Caneca", sku: "CN-1" } },
  },
];

vi.mock("@/hooks/useMeuDesempenho", () => ({
  useMeuNivel: () => ({ data: null, isError: false }),
}));

vi.mock("../../hooks/useTriagens", () => ({
  useTriagens: () => ({
    triagens: TRIAGENS,
    isLoading: false,
    error: null,
    refetch,
    createTriagem: { mutateAsync: vi.fn(), isPending: false },
    updateTriagem: { mutateAsync: vi.fn(), isPending: false },
  }),
}));

vi.mock("@/services/qualityService", () => ({
  qualityService: { atualizarVarias },
}));

vi.mock("@/lib/export", () => ({ exportRowsToCSV }));

vi.mock("sonner", () => ({
  toast: { success: toastSucesso, error: toastErro, info: vi.fn(), warning: vi.fn() },
}));

vi.mock("framer-motion", () => ({
  motion: { div: ({ children }: { children?: React.ReactNode }) => <div>{children}</div> },
  AnimatePresence: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (chave: string) => chave }),
}));

vi.mock("@/components/layout/AppLayout", () => ({
  default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("@/components/templates/BasePageTemplate", () => ({
  BasePageTemplate: ({
    children,
    headerActions,
  }: {
    children?: React.ReactNode;
    headerActions?: React.ReactNode;
  }) => (
    <div>
      {headerActions}
      {children}
    </div>
  ),
}));

vi.mock("@/components/charts/WMSModuleCharts", () => ({
  TriagemCharts: () => <div data-testid="charts" />,
}));

vi.mock("@/components/mobile/SwipeableListItem", () => ({
  PullToRefreshIndicator: () => null,
}));

vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));

vi.mock("../../components/triagem-page/QuickScanner", () => ({ QuickScanner: () => null }));
vi.mock("../../components/IniciarTriagemDialog", () => ({ IniciarTriagemDialog: () => null }));

// O item da lista e o unico caminho para marcar linhas: aqui ele so precisa marcar as duas.
vi.mock("../../components/triagem-page/TriagemListItem", () => ({
  TriagemListItem: () => null,
}));

import TriagemPage from "../TriagemPage";

const renderPagina = () =>
  render(
    <MemoryRouter initialEntries={["/triagem"]}>
      <TriagemPage />
    </MemoryRouter>
  );

describe("TriagemPage - acoes em massa (E-136)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    window.sessionStorage.setItem("selecao:triagem", JSON.stringify(TRIAGENS.map((t) => t.id)));
  });

  it("o menu Acoes oferece exportar, priorizar e limpar", async () => {
    renderPagina();
    const botao = await screen.findByRole("button", { name: /ações/i });
    await userEvent.click(botao);

    expect(await screen.findByText(/Exportar selecionadas/i)).toBeInTheDocument();
    expect(screen.getByText(/Priorizar como urgente/i)).toBeInTheDocument();
    expect(screen.getByText(/Limpar seleção/i)).toBeInTheDocument();
  });

  it("exportar selecionadas gera o CSV das duas triagens marcadas", async () => {
    renderPagina();
    await userEvent.click(await screen.findByRole("button", { name: /ações/i }));
    await userEvent.click(await screen.findByText(/Exportar selecionadas/i));

    await waitFor(() => expect(exportRowsToCSV).toHaveBeenCalledTimes(1));
    const [headers, rows] = exportRowsToCSV.mock.calls[0] as unknown as [string[], unknown[][]];
    expect(headers).toContain("SKU");
    expect(rows).toHaveLength(2);
    expect(rows[0][4]).toBe("CN-1");
  });

  it("priorizar como urgente atualiza so as selecionadas depois de confirmar", async () => {
    renderPagina();
    await userEvent.click(await screen.findByRole("button", { name: /ações/i }));
    await userEvent.click(await screen.findByText(/Priorizar como urgente/i));

    await userEvent.click(await screen.findByRole("button", { name: /^Priorizar$/i }));

    await waitFor(() => expect(atualizarVarias).toHaveBeenCalledTimes(1));
    expect(atualizarVarias).toHaveBeenCalledWith(
      TRIAGENS.map((t) => t.id),
      { fila: "urgente" }
    );
    expect(refetch).toHaveBeenCalled();
    expect(toastSucesso).toHaveBeenCalled();
  });
});
