import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * E467 ponto 4 — filial no picking (usePicking/pickingService) e na distribuicao
 * (useDistribuicaoTarefas/distribuicaoTarefasService), e no monitor operacional
 * (useOperationalLive: tarefas por status na filial; contadores de lotes/posicoes ainda somam tudo).
 */

const estado = vi.hoisted(() => ({
  filial: null as string | null,
  registros: [] as { tabela: string; coluna: string; valor: unknown }[],
  dados: {} as Record<string, Record<string, unknown>[]>,
}));

vi.mock("@/integrations/supabase/client", () => {
  const cliente = () => ({ tabela: "", filtros: [] as { coluna: string; valor: unknown }[] });
  const responder = (r: ReturnType<typeof cliente>) => {
    const dados = estado.dados[r.tabela] ?? [];
    const linhas = dados.filter((linha) => r.filtros.every((f) => linha[f.coluna] === f.valor));
    return { data: linhas, error: null, count: linhas.length };
  };
  const encadeado = (registro: ReturnType<typeof cliente>): any =>
    new Proxy({} as any, {
      get(_alvo, prop) {
        if (prop === "then") {
          return (onFulfilled: (r: unknown) => unknown) =>
            Promise.resolve(responder(registro)).then(onFulfilled);
        }
        return (...args: unknown[]) => {
          if (prop === "eq") {
            registro.filtros.push({ coluna: String(args[0]), valor: args[1] });
            estado.registros.push({
              tabela: registro.tabela,
              coluna: String(args[0]),
              valor: args[1],
            });
          }
          return encadeado(registro);
        };
      },
    });
  const canal = () => {
    const c: any = { on: () => c, subscribe: () => c, unsubscribe: () => {} };
    return c;
  };
  return {
    supabase: {
      from: (tabela: string) => {
        const registro = cliente();
        registro.tabela = tabela;
        return encadeado(registro);
      },
      rpc: () => Promise.resolve({ data: [], error: null }),
      channel: () => canal(),
      removeChannel: () => Promise.resolve("ok"),
    },
  };
});

const invokeFn = vi.hoisted(() => vi.fn());
vi.mock("@/services/distribuicaoTarefasService", async (orig) => {
  const real = await orig<typeof import("@/services/distribuicaoTarefasService")>();
  return {
    ...real,
    listarOperadores: (filial: string | null) => {
      invokeFn("listarOperadores", filial);
      return Promise.resolve({ operadores: [], responsaveis: [] });
    },
    atribuirTarefa: vi.fn(),
    distribuirAutomaticamente: vi.fn(),
    mensagemErroDistribuicao: real.mensagemErroDistribuicao,
  };
});

vi.mock("@/contexts/TenantContext", () => ({
  useFilialAtual: () => estado.filial,
  useTenantAtualId: () => "tenant-1",
}));
vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "op-1" }, hasRole: () => true }),
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => ({ hasRole: () => true }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));
vi.mock("@/utils/logger", () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));
vi.mock("@/lib/realtime", () => ({ filtroRealtimePorTenant: () => ({}) }));
vi.mock("@/features/analytics/hooks/useRealtimeKPIs", () => ({
  useRealtimeKPIs: () => "conectado",
}));

import { usePicking } from "@/features/picking/hooks/usePicking";
import { useDistribuicaoTarefas } from "@/hooks/useDistribuicaoTarefas";
import { useOperationalLive } from "@/features/analytics/hooks/useOperationalLive";

const wrapper = ({ children }: { children: ReactNode }) =>
  QueryClientProvider({
    client: new QueryClient({ defaultOptions: { queries: { retry: false } } }),
    children,
  });

const eqs = (tabela: string, coluna: string) =>
  estado.registros.filter((r) => r.tabela === tabela && r.coluna === coluna).map((r) => r.valor);

describe("E467 ponto 4 — picking (Tela Picking /usePicking -> pickingService.getTasks)", () => {
  beforeEach(() => {
    estado.registros = [];
    estado.filial = null;
    estado.dados = {};
  });

  it("com filial A a fila de separacao e filtrada por warehouse_id=A", async () => {
    estado.filial = "A";
    const { result } = renderHook(() => usePicking({ enableRealtime: false }), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(eqs("tarefas", "warehouse_id")).toEqual(["A"]);
  });

  it("trocando para filial B a fila passa a levar warehouse_id=B", async () => {
    estado.filial = "B";
    estado.registros = [];
    const { result } = renderHook(() => usePicking({ enableRealtime: false }), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(eqs("tarefas", "warehouse_id")).toEqual(["B"]);
  });

  it("sem filial resolvida a consulta nao filtra por warehouse_id", async () => {
    estado.filial = null;
    estado.registros = [];
    const { result } = renderHook(() => usePicking({ enableRealtime: false }), { wrapper });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(eqs("tarefas", "warehouse_id")).toEqual([]);
  });
});

describe("E467 ponto 4 — distribuicao de tarefas (useDistribuicaoTarefas -> listarOperadores)", () => {
  beforeEach(() => {
    invokeFn.mockReset();
    estado.filial = null;
  });

  it("com filial A os operadores sao pedidos para a filial A", async () => {
    estado.filial = "A";
    renderHook(() => useDistribuicaoTarefas(), { wrapper });
    await waitFor(() => expect(invokeFn).toHaveBeenCalledWith("listarOperadores", "A"));
  });

  it("trocando para filial B os operadores sao pedidos para a filial B", async () => {
    estado.filial = "B";
    invokeFn.mockReset();
    const { result, rerender } = renderHook(() => useDistribuicaoTarefas(), { wrapper });
    await waitFor(() => expect(invokeFn).toHaveBeenCalledWith("listarOperadores", "B"));
    estado.filial = "A";
    rerender();
    await waitFor(() => expect(invokeFn).toHaveBeenCalledWith("listarOperadores", "A"));
  });
});

describe("E467 ponto 4 — monitor operacional (useOperationalLive): tarefas por filial, lotes/posicoes ainda somam todas", () => {
  beforeEach(() => {
    estado.registros = [];
    estado.filial = null;
    estado.dados = {
      eventos_picking: [],
      eventos_triagem: [],
      lotes: [
        { id: "l-a", status: "aguardando", warehouse_id: "A" },
        { id: "l-b", status: "aguardando", warehouse_id: "B" },
      ],
      tarefas: [
        { id: "t-a", status: "pendente", warehouse_id: "A" },
        { id: "t-a2", status: "pendente", warehouse_id: "A" },
        { id: "t-b", status: "pendente", warehouse_id: "B" },
      ],
      posicoes_estoque: [
        { id: "p-a", status: "ocupado", warehouse_id: "A" },
        { id: "p-b", status: "ocupado", warehouse_id: "B" },
      ],
      alertas_historico: [],
    };
  });

  it("com filial A as tarefas pendentes contam so A (2), e a consulta leva warehouse_id=A", async () => {
    estado.filial = "A";
    const { result } = renderHook(() => useOperationalLive(), { wrapper });
    await waitFor(() => expect(result.current.data?.tarefasPendentes).toBe(2));
    expect(eqs("tarefas", "warehouse_id")).toContain("A");
  });

  it("trocando para filial B as tarefas pendentes contam so B (1)", async () => {
    estado.filial = "B";
    const { result } = renderHook(() => useOperationalLive(), { wrapper });
    await waitFor(() => expect(result.current.data?.tarefasPendentes).toBe(1));
  });

  it("lotes e posicoes ainda somam todas as filiais (documenta limitacao conhecida na main)", async () => {
    estado.filial = "A";
    const { result } = renderHook(() => useOperationalLive(), { wrapper });
    await waitFor(() => expect(result.current.data).not.toBeNull());
    expect(result.current.data?.lotesAguardando).toBe(2);
  });
});
