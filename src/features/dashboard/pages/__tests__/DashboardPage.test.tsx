import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@testing-library/jest-dom";

// F416: a camada de dashboard tinha testes de hook mas nenhum de pagina. Um erro no
// calculo dos cards (ou um hook devolvendo undefined) passava sem ninguem perceber.

const estado = vi.hoisted(() => ({
  loadingKpis: false,
  stats: null as null | Record<string, unknown>,
  recebimentos: [] as { status: string }[],
  atividades: [] as unknown[],
  loadingEstoque: false,
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (k: string) => k, i18n: { language: "pt-BR" } }),
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ profile: { nome: "Ana Souza" }, user: { email: "ana@exemplo.test" } }),
}));

// Le os campos do objeto de estado em CADA render (getter), nao no import do modulo:
// um objeto literal congelaria os valores antes do beforeEach do teste rodar.
vi.mock("@/features/dashboard/hooks/useDashboard", () => ({
  useDashboard: () => ({
    get kpis() {
      return estado.stats;
    },
    get loading() {
      return estado.loadingKpis;
    },
  }),
}));

vi.mock("@/features/dashboard/hooks/useAtividadeRecente", () => ({
  useAtividadeRecente: () => ({ atividades: estado.atividades, loading: false }),
}));

vi.mock("@/features/receiving/hooks/useRecebimentos", () => ({
  useRecebimentos: () => ({ recebimentos: estado.recebimentos }),
}));

vi.mock("@/features/inventory/hooks/useEstoque", () => ({
  useEstoque: () => ({
    get loading() {
      return estado.loadingEstoque;
    },
    getEstatisticas: () => ({
      posicoesOcupadas: 1234,
      posicoesLivres: 766,
      taxaOcupacaoPortaPalete: 61.4,
      taxaOcupacaoBox: 38.6,
    }),
  }),
}));

vi.mock("@/features/analytics/hooks/useRealtimeKPIs", () => ({
  useRealtimeKPIs: () => ({ status: "connected" }),
}));

// Componentes pesados da pagina: o alvo do teste e o calculo dos cards, nao o desenho.
vi.mock("../components/IndexHero", () => ({
  IndexHero: ({ userName }: { userName: string }) => <div data-testid="hero">{userName}</div>,
}));
vi.mock("@/features/dashboard/components/IndexHero", () => ({
  IndexHero: ({ userName }: { userName: string }) => <div data-testid="hero">{userName}</div>,
}));
vi.mock("../components/SystemHealthMonitor", () => ({
  SystemHealthMonitor: () => <div data-testid="health" />,
}));
vi.mock("@/features/dashboard/components/SystemHealthMonitor", () => ({
  SystemHealthMonitor: () => <div data-testid="health" />,
}));
vi.mock("../components/IndexKPIs", () => ({
  IndexKPIs: ({ items }: { items: { label: string; value: unknown }[] }) => (
    <div data-testid="kpis">
      {items.map((i, n) => (
        <span key={n} data-testid={`kpi-${i.label}`}>
          {String(i.value)}
        </span>
      ))}
    </div>
  ),
}));
vi.mock("@/features/dashboard/components/IndexKPIs", () => ({
  IndexKPIs: ({ items }: { items: { label: string; value: unknown }[] }) => (
    <div data-testid="kpis">
      {items.map((i, n) => (
        <span key={n} data-testid={`kpi-${i.label}`}>
          {String(i.value)}
        </span>
      ))}
    </div>
  ),
}));
vi.mock("../components/IndexOcupacaoCard", () => ({
  IndexOcupacaoCard: () => <div data-testid="ocupacao" />,
}));
vi.mock("@/features/dashboard/components/IndexOcupacaoCard", () => ({
  IndexOcupacaoCard: () => <div data-testid="ocupacao" />,
}));
vi.mock("../components/IndexQuickStats", () => ({
  IndexQuickStats: () => <div data-testid="quickstats" />,
}));
vi.mock("@/features/dashboard/components/IndexQuickStats", () => ({
  IndexQuickStats: () => <div data-testid="quickstats" />,
}));
vi.mock("../components/IndexOperations", () => ({
  IndexOperations: () => <div data-testid="operations" />,
}));
vi.mock("@/features/dashboard/components/IndexOperations", () => ({
  IndexOperations: () => <div data-testid="operations" />,
}));
vi.mock("../components/IndexAtividade", () => ({
  IndexAtividade: () => <div data-testid="atividade" />,
}));
vi.mock("@/features/dashboard/components/IndexAtividade", () => ({
  IndexAtividade: () => <div data-testid="atividade" />,
}));
vi.mock("@/components/layout/PageTransition", () => ({
  PageTransition: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/common/RouteLoadingFallback", () => ({
  RouteLoadingFallback: () => <div data-testid="loading" />,
}));
vi.mock("@/plugins/host/PluginSlot", () => ({ PluginSlot: () => null }));

import Dashboard from "../DashboardPage";

function montar() {
  // A pagina usa hooks de cache do react-query, entao o provider e obrigatorio.
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>
        <Dashboard />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

beforeEach(() => {
  estado.loadingKpis = false;
  estado.stats = { triagensPendentes: 7 };
  estado.recebimentos = [];
  estado.atividades = [];
  estado.loadingEstoque = false;
});

describe("DashboardPage (F416)", () => {
  it("mostra a primeira palavra do nome do usuario", async () => {
    montar();
    await waitFor(() => expect(screen.getByTestId("hero")).toHaveTextContent("Ana"));
  });

  it("conta recebimentos aguardando e em transito no card de Aguardando", async () => {
    estado.recebimentos = [
      { status: "aguardando" },
      { status: "em_transito" },
      { status: "divergencia" },
      { status: "concluido" },
    ];
    montar();
    await waitFor(() => expect(screen.getByTestId("kpi-Aguardando")).toHaveTextContent("2"));
  });

  it("usa triagensPendentes dos KPIs no card de Triagem", async () => {
    estado.stats = { triagensPendentes: 7 };
    montar();
    await waitFor(() => expect(screen.getByTestId("kpi-Triagem")).toHaveTextContent("7"));
  });

  it("mostra zero de triagem quando o KPI ainda nao chegou", async () => {
    estado.stats = null;
    montar();
    await waitFor(() => expect(screen.getByTestId("kpi-Triagem")).toHaveTextContent("0"));
  });

  it("so mostra a tela de carregamento quando KPIs e estoque ainda nao chegaram", async () => {
    estado.loadingKpis = true;
    estado.loadingEstoque = true;
    estado.stats = null;
    montar();
    expect(screen.getByTestId("loading")).toBeInTheDocument();
  });

  it("nao trava em carregamento quando os KPIs ja chegaram", async () => {
    estado.loadingKpis = true;
    estado.loadingEstoque = true;
    estado.stats = { triagensPendentes: 1 };
    montar();
    await waitFor(() => expect(screen.queryByTestId("loading")).not.toBeInTheDocument());
  });
});
