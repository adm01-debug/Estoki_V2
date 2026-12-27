import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import RecebimentoPage from "../pages/RecebimentoPage";
import "@testing-library/jest-dom";

const papel = { atual: "operador" as "operador" | "supervisor" | "admin" };

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ role: papel.atual }),
}));

const lotes = { atuais: [] as Record<string, unknown>[] };

vi.mock("../hooks/useRecebimentos", () => ({
  useRecebimentos: () => ({ recebimentos: lotes.atuais, isLoading: false, error: null }),
}));

const loteEmConferencia = {
  id: "lote-1",
  numero_lote: "LOTE-1",
  status: "em_conferencia",
  quantidade_atual: 2,
  quantidade_pedida: 4,
  quantidade_inicial: 4,
  fornecedor: "Fornecedor X",
  created_at: new Date().toISOString(),
};

vi.mock("@/components/layout/AppLayout", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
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
      <div data-testid="header-actions">{headerActions}</div>
      {children}
    </div>
  ),
}));

vi.mock("@/components/common/SEO", () => ({
  SEO: () => null,
}));

vi.mock("@/components/charts/WMSModuleCharts", () => ({
  RecebimentoCharts: () => null,
}));

vi.mock("@/components/common/EmptyState", () => ({
  EmptyState: () => null,
}));

vi.mock("../components/NovoRecebimentoDialog", () => ({
  NovoRecebimentoDialog: () => <button type="button" data-testid="dialogo-novo" />,
}));

vi.mock("../components/ImportarNFDialog", () => ({
  ImportarNFDialog: () => <button type="button" data-testid="dialogo-importar" />,
}));

const renderizar = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <RecebimentoPage />
      </MemoryRouter>
    </QueryClientProvider>
  );

describe("RecebimentoPage — acoes de escrita por papel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    lotes.atuais = [];
  });

  it("nao oferece registrar nem importar para o operador, e explica o motivo", () => {
    papel.atual = "operador";
    renderizar();

    expect(screen.queryByTestId("dialogo-novo")).toBeNull();
    expect(screen.queryByTestId("dialogo-importar")).toBeNull();
    expect(screen.getByText(/exigem perfil de supervisor/i)).toBeInTheDocument();
  });

  it("oferece registrar e importar para o supervisor", () => {
    papel.atual = "supervisor";
    renderizar();

    expect(screen.getByTestId("dialogo-novo")).toBeInTheDocument();
    expect(screen.getByTestId("dialogo-importar")).toBeInTheDocument();
  });

  it("nao leva o operador a tela de conferencia pelo cartao", () => {
    papel.atual = "operador";
    lotes.atuais = [loteEmConferencia];
    renderizar();

    expect(screen.getByText("LOTE-1")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Continuar/i })).toBeNull();
  });

  it("leva o supervisor a tela de conferencia pelo cartao", () => {
    papel.atual = "supervisor";
    lotes.atuais = [loteEmConferencia];
    renderizar();

    expect(screen.getByRole("button", { name: /Continuar/i })).toBeInTheDocument();
  });

  it("operador registra a chegada do lote que ainda nao chegou", () => {
    papel.atual = "operador";
    lotes.atuais = [
      { ...loteEmConferencia, status: "aguardando", quantidade_atual: 0, recebido_em: null },
    ];
    renderizar();

    expect(screen.getByRole("button", { name: "chegada.registrar" })).toBeInTheDocument();
  });

  it("lote conferido e ja separado nao vira falta: compara a contagem, nao o saldo", () => {
    papel.atual = "supervisor";
    lotes.atuais = [
      {
        ...loteEmConferencia,
        status: "conferido",
        quantidade_atual: 1,
        quantidade_conferida: 4,
        quantidade_lancada: 4,
      },
    ];
    renderizar();

    expect(screen.getByText("4 / 4")).toBeInTheDocument();
    expect(screen.queryByText(/-3 UN/)).toBeNull();
  });
});
