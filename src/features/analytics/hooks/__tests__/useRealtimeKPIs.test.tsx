import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { vi, describe, it, expect, beforeEach } from "vitest";
import { useRealtimeKPIs } from "../useRealtimeKPIs";
import { filtroRealtimePorTenant } from "@/lib/realtime";
import { TenantContext } from "@/contexts/TenantContext";

type Handler = (payload: { eventType: string; new: Record<string, unknown> }) => void;

const captured = vi.hoisted(() => ({
  handlers: new Map<string, Handler>(),
  filters: new Map<string, Record<string, unknown>>(),
}));

vi.mock("@/integrations/supabase/client", () => {
  const channel = () => {
    const builder: Record<string, unknown> = {};
    builder.on = vi.fn(
      (_type: string, filter: { table: string } & Record<string, unknown>, cb: Handler) => {
        captured.handlers.set(filter.table, cb);
        captured.filters.set(filter.table, filter);
        return builder;
      }
    );
    builder.subscribe = vi.fn((cb?: (status: string) => void) => {
      cb?.("SUBSCRIBED");
      return builder;
    });
    return builder;
  };
  return { supabase: { channel: vi.fn(channel), removeChannel: vi.fn() } };
});

function createQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false } } });
}

const TENANT_ID = "11111111-1111-1111-1111-111111111111";

// Mesmo cenario de producao: useRealtimeKPIs roda dentro do <TenantProvider>,
// com o tenant ja resolvido, senao o canal sobe sem filtro (F241).
function renderRealtime(client: QueryClient, tenantAtual: string | null = TENANT_ID) {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>
      <TenantContext.Provider
        value={{
          tenants: [],
          tenantAtual,
          setTenant: () => {},
          filiais: [],
          filialAtual: null,
          setFilialAtual: () => {},
          isLoading: false,
          error: null,
        }}
      >
        {children}
      </TenantContext.Provider>
    </QueryClientProvider>
  );
  return renderHook(() => useRealtimeKPIs({ showToasts: false }), { wrapper });
}

// Cada tabela precisa invalidar as queryKeys REAIS do app (E-154).
const EXPECTED: Array<[string, string[][]]> = [
  ["metricas_operacionais", [["metricas-operacionais"], ["metas-kpi"]]],
  [
    "posicoes_estoque",
    [["estoque-posicoes"], ["ocupacao-visual-v2"], ["operational-live"], ["dashboard-stats"]],
  ],
  ["estoque_posicao", [["estoque-posicoes"], ["posicao-detalhe"], ["dashboard-stats"]]],
  [
    "eventos_triagem",
    [["triagens"], ["fornecedor-scores"], ["dashboard-stats"], ["operational-live"]],
  ],
  ["eventos_picking", [["operational-live"], ["picking-tasks"]]],
  ["tarefas", [["tarefas"], ["picking-tasks"], ["putaway-tasks"], ["operational-live"]]],
  [
    "lotes",
    [
      ["recebimentos"],
      ["lotes-list"],
      ["kanban-lotes"],
      ["curva-abc"],
      ["dashboard-stats"],
      ["operational-live"],
    ],
  ],
  ["alertas_historico", [["alertas_historico"], ["operational-live"]]],
  ["rastreamento_historico", [["rastreamento_historico"], ["curva-abc"], ["dashboard-stats"]]],
];

describe("useRealtimeKPIs", () => {
  let client: QueryClient;
  let invalidateSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    captured.handlers.clear();
    captured.filters.clear();
    client = createQueryClient();
    invalidateSpy = vi.spyOn(client, "invalidateQueries");
  });

  it("assina as nove tabelas de KPI", () => {
    renderRealtime(client);
    expect(Array.from(captured.handlers.keys()).sort()).toEqual(
      EXPECTED.map(([table]) => table).sort()
    );
  });

  it.each(EXPECTED)("invalida as chaves reais quando %s muda", async (table, keys) => {
    renderRealtime(client);

    const handler = captured.handlers.get(table);
    expect(handler).toBeDefined();
    handler?.({ eventType: "INSERT", new: {} });

    await waitFor(() => {
      keys.forEach((key) => {
        expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: key });
      });
    });
  });

  it("nao invalida chaves inexistentes (bug do E-154)", async () => {
    renderRealtime(client);

    captured.handlers.forEach((handler) => handler({ eventType: "UPDATE", new: {} }));

    await waitFor(() => expect(invalidateSpy).toHaveBeenCalled());

    const invalidatedKeys = invalidateSpy.mock.calls.map((call) => call[0]?.queryKey);
    const legacy = [
      "dashboard",
      "posicoes_estoque",
      "posicoes_estoque_count",
      "ocupacao_por_porta_palete",
      "estoque_posicao",
      "triagem_por_produto",
      "eventos_triagem",
      "eventos_picking",
      "ondas_separacao",
      "lotes",
      "alertas",
      "atividades_recentes",
      "metricas_operacionais",
    ];

    legacy.forEach((key) => expect(invalidatedKeys).not.toContainEqual([key]));
  });
  it("amarra o canal ao tenant em uso (F241)", async () => {
    const client = createQueryClient();
    renderRealtime(client);

    await waitFor(() => expect(captured.filters.size).toBe(9));
    captured.filters.forEach((filter) =>
      expect(filter.tenant_id).toBe(`eq.${TENANT_ID}`)
    );
  });

  it("nao assina canal enquanto o tenant nao resolveu (F241)", () => {
    const client = createQueryClient();
    renderRealtime(client, null);

    // Tenant nasce null e so chega depois da RPC: assinar agora abriria
    // canal sem filtro que jamais seria recriado com o tenant.
    expect(captured.filters.size).toBe(0);
  });
});

describe("filtroRealtimePorTenant (F241)", () => {
  it("devolve filtro eq por tenant quando ha tenant", () => {
    expect(filtroRealtimePorTenant("u-1")).toEqual({ tenant_id: "eq.u-1" });
  });

  it("devolve filtro vazio sem tenant, para a RLS decidir", () => {
    expect(filtroRealtimePorTenant(null)).toEqual({});
    expect(filtroRealtimePorTenant(undefined)).toEqual({});
    expect(filtroRealtimePorTenant("")).toEqual({});
  });
});
