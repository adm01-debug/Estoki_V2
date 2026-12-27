import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import BackendHealthPage from "../BackendHealthPage";
import { invokeFn } from "@/lib/edge/invoke";
import i18n from "@/i18n";
import "@testing-library/jest-dom";

vi.mock("@/lib/edge/invoke", () => ({ invokeFn: vi.fn() }));
vi.mock("@/components/layout/AppLayout", () => ({
  AppLayout: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("@/components/templates/BasePageTemplate", () => ({
  BasePageTemplate: ({ children }: { children: ReactNode }) => children,
}));

const relatorio = (total: number) => ({
  generated_at: new Date().toISOString(),
  window_hours: 24,
  db: {
    database: { size_mb: 10, cache_hit_ratio_pct: 99 },
    connections: { total: 5, active: 1, idle: 4, max: 60, saturation_pct: 8 },
    slow_queries: [],
    largest_tables: [],
  },
  queries: {
    total,
    errors: 0,
    errorRatePct: 0,
    latency: { avgMs: 0, p50Ms: 0, p95Ms: total ? 900 : 0, p99Ms: 0 },
    topOperations: [],
  },
  audit: { total_events: 0, by_action: {} },
  alerts: { total: 0, by_severity: {} },
  recentErrors: [],
});

const renderizar = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <BackendHealthPage />
    </QueryClientProvider>
  );

describe("BackendHealthPage — telemetria sem coleta", () => {
  // o jsdom anuncia en-US; o teste assere o texto em pt-BR.
  beforeAll(async () => {
    await i18n.changeLanguage("pt-BR");
  });
  beforeEach(() => vi.clearAllMocks());

  it("sem nenhuma linha diz 'Sem coleta' em vez de zeros", async () => {
    vi.mocked(invokeFn).mockResolvedValue(relatorio(0));
    renderizar();

    expect(await screen.findAllByText("Sem coleta")).toHaveLength(2);
    expect(screen.queryByText("0ms")).not.toBeInTheDocument();
    expect(screen.queryByText(/Taxa de erro/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Nenhum erro registrado/)).not.toBeInTheDocument();
  });

  it("com telemetria mostra os números", async () => {
    vi.mocked(invokeFn).mockResolvedValue(relatorio(7));
    renderizar();

    expect(await screen.findByText("900ms")).toBeInTheDocument();
    expect(screen.queryByText("Sem coleta")).not.toBeInTheDocument();
    expect(screen.getByText(/Nenhum erro registrado/)).toBeInTheDocument();
  });
});
