import { act, renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * E467 ponto 4 — filtro de filial nos hooks que ja obedecem a filial na main.
 *
 * O banco e simulado com DUAS filiais de dados diferentes (A = Matriz, B = Filial SP):
 * cada consulta registra o filtro aplicado e devolve somente as linhas da filial filtrada.
 * Trocar a filial no seletor tem de mudar o dado que a tela recebe (A -> so A, B -> so B),
 * e sem filial resolvida a lista segue sem filtro (comportamento anterior).
 */

const estado = vi.hoisted(() => ({
  filial: null as string | null,
  filialSetter: vi.fn(),
  registros: [] as Record<string, unknown>[],
  dados: {
    tarefas: [
      {
        id: "t-a",
        warehouse_id: "A",
        status: "pendente",
        tipo: "armazenagem",
        prioridade: "normal",
        created_at: "2026-12-01T10:00:00Z",
      },
      {
        id: "t-b",
        warehouse_id: "B",
        status: "pendente",
        tipo: "armazenagem",
        prioridade: "normal",
        created_at: "2026-12-01T11:00:00Z",
      },
    ] as Record<string, unknown>[],
  },
}));

vi.mock("@/integrations/supabase/client", () => {
  const cliente = () => {
    const registro = {
      tabela: "",
      filtros: [] as { coluna: string; valor: unknown }[],
      faixa: [0, 499] as [number, number],
    };
    return registro;
  };
  const responder = (r: ReturnType<typeof cliente>) => {
    const dados = estado.dados[r.tabela as keyof typeof estado.dados] ?? [];
    const linhas = dados.filter((linha) => r.filtros.every((f) => linha[f.coluna] === f.valor));
    return { data: linhas.slice(r.faixa[0], r.faixa[1] + 1), error: null, count: linhas.length };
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
              metodo: "eq",
              coluna: args[0],
              valor: args[1],
            });
          }
          if (prop === "range") {
            registro.faixa = [Number(args[0]), Number(args[1])];
          }
          return encadeado(registro);
        };
      },
    });
  return {
    supabase: {
      from: (tabela: string) => {
        const registro = cliente();
        registro.tabela = tabela;
        return encadeado(registro);
      },
      rpc: () => Promise.resolve({ data: [], error: null }),
    },
  };
});

vi.mock("@/contexts/TenantContext", () => ({ useFilialAtual: () => estado.filial }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "operador-1" } }) }));
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast: vi.fn() }) }));

import { useTarefas } from "@/hooks/useTarefas";
import { usePutaway } from "@/hooks/usePutaway";
import { useNotificationOperations } from "@/hooks/useNotificationOperations";

function montar() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return ({ children }: { children: ReactNode }) => QueryClientProvider({ client, children });
}

function filtrosPorTabela(tabela: string) {
  return estado.registros
    .filter((r) => r.tabela === tabela && r.metodo === "eq" && r.coluna === "warehouse_id")
    .map((r) => r.valor);
}

describe("E467 ponto 4 — filial em tarefas (Tela Tarefas /useTarefas)", () => {
  beforeEach(() => {
    estado.registros = [];
    estado.filial = null;
  });

  it("com filial A devolve so A e filtra warehouse_id=A", async () => {
    estado.filial = "A";
    const { result } = renderHook(() => useTarefas(), { wrapper: montar() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.tarefas.map((t) => t.id)).toEqual(["t-a"]);
    expect(filtrosPorTabela("tarefas")).toContain("A");
  });

  it("trocando para filial B a tela passa a devolver so B", async () => {
    estado.filial = "A";
    const { result, rerender } = renderHook(() => useTarefas(), { wrapper: montar() });
    await waitFor(() => expect(result.current.tarefas.map((t) => t.id)).toEqual(["t-a"]));
    estado.filial = "B";
    rerender();
    await waitFor(() => expect(result.current.tarefas.map((t) => t.id)).toEqual(["t-b"]));
    expect(filtrosPorTabela("tarefas")).toContain("B");
  });

  it("sem filial resolvida segue sem filtro (todas)", async () => {
    estado.filial = null;
    estado.registros = [];
    const { result } = renderHook(() => useTarefas(), { wrapper: montar() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.tarefas.map((t) => t.id).sort()).toEqual(["t-a", "t-b"]);
    expect(filtrosPorTabela("tarefas")).toEqual([]);
  });
});

describe("E467 ponto 4 — filial em armazenagem (Tela Putaway /usePutaway)", () => {
  beforeEach(() => {
    estado.registros = [];
    estado.filial = null;
    estado.dados.tarefas = [
      {
        id: "t-a",
        warehouse_id: "A",
        status: "pendente",
        tipo: "armazenagem",
        prioridade: "normal",
        created_at: "2026-12-01T10:00:00Z",
      },
      {
        id: "t-b",
        warehouse_id: "B",
        status: "pendente",
        tipo: "armazenagem",
        prioridade: "normal",
        created_at: "2026-12-01T11:00:00Z",
      },
    ];
  });

  it("com filial A so lista armazenagem A", async () => {
    estado.filial = "A";
    const { result } = renderHook(() => usePutaway(), { wrapper: montar() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.tasks.map((t) => t.id)).toEqual(["t-a"]);
    expect(filtrosPorTabela("tarefas")).toContain("A");
  });

  it("trocando para filial B so lista armazenagem B", async () => {
    estado.filial = "B";
    const { result } = renderHook(() => usePutaway(), { wrapper: montar() });
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.tasks.map((t) => t.id)).toEqual(["t-b"]);
    expect(filtrosPorTabela("tarefas")).toContain("B");
  });
});

describe("E467 ponto 4 — filial nas notificacoes operacionais (useNotificationOperations)", () => {
  beforeEach(() => {
    estado.registros = [];
    estado.filial = null;
  });

  it("com filial A a fila de tarefas e filtrada por warehouse_id=A", async () => {
    estado.filial = "A";
    const { result } = renderHook(() => useNotificationOperations({ id: "u-1" }, "operador"), {
      wrapper: montar(),
    });
    await act(async () => {
      await result.current.fetchNotifications();
    });
    expect(filtrosPorTabela("tarefas")).toContain("A");
  });

  it("com filial B a fila de tarefas e filtrada por warehouse_id=B", async () => {
    estado.filial = "B";
    const { result } = renderHook(() => useNotificationOperations({ id: "u-1" }, "operador"), {
      wrapper: montar(),
    });
    await act(async () => {
      await result.current.fetchNotifications();
    });
    expect(filtrosPorTabela("tarefas")).toContain("B");
  });

  it("sem filial resolved a fila de tarefas nao recebe filtro de warehouse_id", async () => {
    estado.filial = null;
    estado.registros = [];
    const { result } = renderHook(() => useNotificationOperations({ id: "u-1" }, "operador"), {
      wrapper: montar(),
    });
    await act(async () => {
      await result.current.fetchNotifications();
    });
    expect(filtrosPorTabela("tarefas")).toEqual([]);
  });
});
