import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import AlertasInteligentes from "../AlertasInteligentes";
import { TenantContext } from "@/contexts/TenantContext";
import "@testing-library/jest-dom";

const papel = { atual: "operador" as "operador" | "supervisor" | "admin" };
const hierarquia = { operador: 1, supervisor: 2, admin: 3 } as const;

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "u-1" },
    hasRole: (exigido: "operador" | "supervisor" | "admin") =>
      hierarquia[papel.atual] >= hierarquia[exigido],
  }),
}));

const { update, filtroStatus, toastErro, toastSucesso, removeChannel, subscribe, topicos } =
  vi.hoisted(() => ({
    update: vi.fn(),
    topicos: [] as string[],
    filtroStatus: vi.fn(),
    toastErro: vi.fn(),
    toastSucesso: vi.fn(),
    removeChannel: vi.fn(),
    subscribe: vi.fn(),
  }));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => ({
      select: () => ({
        order: () => ({
          limit: () => Promise.resolve({ data: [], error: null }),
        }),
      }),
      update: (...args: unknown[]) => {
        update(...args);
        return {
          eq: () => ({
            in: (coluna: string, valores: unknown) => {
              filtroStatus(coluna, valores);
              return { select: () => Promise.resolve({ data: [{ id: "a-1" }] }) };
            },
            select: () => Promise.resolve({ data: [{ id: "a-1" }] }),
          }),
        };
      },
    }),
    channel: (topico: string) => {
      topicos.push(topico);
      const canal = {
        on: () => canal,
        subscribe: () => {
          subscribe();
          return canal;
        },
      };
      return canal;
    },
    removeChannel,
  },
}));

vi.mock("sonner", () => ({
  toast: { error: toastErro, success: toastSucesso },
}));

vi.mock("@/components/charts/WMSModuleCharts", () => ({ AlertasCharts: () => null }));
vi.mock("@/components/common/SEO", () => ({ SEO: () => null }));
vi.mock("@/components/layout/AppLayout", () => ({
  __esModule: true,
  default: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
  AppLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("@/features/analytics/hooks/useKPIAlerts", () => ({
  useKPIAlerts: () => ({ criticalAlerts: [], hasCriticalAlerts: false }),
}));
vi.mock("@/hooks/useSavedFilters", () => ({
  useApplyDefaultSavedFilter: () => undefined,
}));
vi.mock("@/components/filters/SavedFiltersDropdown", () => ({
  SavedFiltersDropdown: () => null,
}));
vi.mock("@/components/alertas/AlertasResumoCards", () => ({ AlertasResumoCards: () => null }));
vi.mock("@/components/alertas/AlertasConfigTable", () => ({ AlertasConfigTable: () => null }));
vi.mock("@/components/alertas/AlertasHistoricoTable", () => ({
  AlertasHistoricoTable: ({ onReconhecer }: { onReconhecer: (id: string) => void }) => (
    <button type="button" onClick={() => onReconhecer("a-1")}>
      Reconhecer
    </button>
  ),
}));

// F241: o realtime so assina com o tenant resolvido, como em producao (AppProviders).
const TENANT_ID = "33333333-3333-3333-3333-333333333333";

const renderizar = () =>
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <TenantContext.Provider
        value={{
          tenants: [],
          tenantAtual: TENANT_ID,
          setTenant: () => {},
          filiais: [],
          filialAtual: null,
          setFilialAtual: () => {},
          isLoading: false,
          error: null,
        }}
      >
        <AlertasInteligentes />
      </TenantContext.Provider>
    </QueryClientProvider>
  );

describe("AlertasInteligentes — reconhecer alerta por papel", () => {
  beforeEach(() => {
    update.mockClear();
    filtroStatus.mockClear();
    toastErro.mockClear();
    toastSucesso.mockClear();
    removeChannel.mockClear();
    subscribe.mockClear();
    topicos.length = 0;
  });

  it("nao grava nada quando o papel nao pode tratar alerta", async () => {
    papel.atual = "operador";
    renderizar();

    fireEvent.click(await screen.findByRole("button", { name: "Reconhecer" }));

    await waitFor(() => expect(toastErro).toHaveBeenCalled());
    expect(update).not.toHaveBeenCalled();
  });

  it("grava o reconhecimento quando o papel e supervisor", async () => {
    papel.atual = "supervisor";
    renderizar();

    fireEvent.click(await screen.findByRole("button", { name: "Reconhecer" }));

    await waitFor(() => expect(update).toHaveBeenCalled());
    expect(update.mock.calls[0][0]).toMatchObject({
      status: "reconhecido",
      reconhecido_por: "u-1",
    });
  });

  it("so reconhece alerta que ainda esta ativo (filtro de status de origem)", async () => {
    papel.atual = "supervisor";
    renderizar();

    fireEvent.click(await screen.findByRole("button", { name: "Reconhecer" }));

    await waitFor(() => expect(filtroStatus).toHaveBeenCalled());
    expect(filtroStatus).toHaveBeenCalledWith("status", ["ativo"]);
  });

  it("assina o realtime de alertas_historico e solta o canal no unmount", async () => {
    papel.atual = "supervisor";
    const { unmount } = renderizar();

    await waitFor(() => expect(subscribe).toHaveBeenCalled());
    unmount();
    expect(removeChannel).toHaveBeenCalled();
  });

  it("F056: cada montagem assina um topico proprio, sem colidir entre abas", async () => {
    papel.atual = "supervisor";
    const primeira = renderizar();
    await waitFor(() => expect(subscribe).toHaveBeenCalledTimes(1));
    primeira.unmount();

    renderizar();
    await waitFor(() => expect(subscribe).toHaveBeenCalledTimes(2));

    expect(topicos).toHaveLength(2);
    expect(topicos[0]).not.toBe(topicos[1]);
    expect(topicos[0]).toContain("alertas_inteligentes_page");
  });
});
