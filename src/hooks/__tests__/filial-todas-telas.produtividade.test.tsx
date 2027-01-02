import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * E467 ponto 4 — filtro de filial: producao (useProdutividade) e atividades (useAtividadeRecente).
 * Banco simulado com filiais A e B; trocar a filial muda o dado que a tela recebe.
 */

const estado = vi.hoisted(() => ({
  filial: null as string | null,
  registros: [] as { tabela: string; coluna: string; valor: unknown }[],
  dados: {
    profiles: [{ id: "u-1", nome: "Operador A", email: "a@x" }],
    user_roles: [{ id: "r-1", user_id: "u-1", role: "operador" }],
    tarefas: [
      {
        id: "t-a",
        warehouse_id: "A",
        operador_id: "u-1",
        status: "concluida",
        tipo: "separacao",
        updated_at: new Date().toISOString(),
        data_conclusao: new Date().toISOString(),
      },
      {
        id: "t-b",
        warehouse_id: "B",
        operador_id: "u-1",
        status: "concluida",
        tipo: "separacao",
        updated_at: new Date().toISOString(),
        data_conclusao: new Date().toISOString(),
      },
    ] as Record<string, unknown>[],
  } as Record<string, Record<string, unknown>[]>,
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
vi.mock("@/utils/logger", () => ({ logger: { error: vi.fn(), warn: vi.fn(), info: vi.fn() } }));

import { useProdutividade } from "@/hooks/useProdutividade";
import { useAtividadeRecente } from "@/features/dashboard/hooks/useAtividadeRecente";

const filtrosTarefas = () =>
  estado.registros
    .filter((r) => r.tabela === "tarefas" && r.coluna === "warehouse_id")
    .map((r) => r.valor);

describe("E467 ponto 4 — produtividade (Tela Produtividade /useProdutividade)", () => {
  beforeEach(() => {
    estado.registros = [];
    estado.filial = null;
  });

  it("com filial A conta so as tarefas concluidas de A", async () => {
    estado.filial = "A";
    const { result } = renderHook(() => useProdutividade(), {
      wrapper: ({ children }: { children: ReactNode }) =>
        QueryClientProvider({ client: new QueryClient(), children }),
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(filtrosTarefas()).toContain("A");
    expect(filtrosTarefas()).not.toContain("B");
  });

  it("com filial B conta so as tarefas concluidas de B", async () => {
    estado.filial = "B";
    estado.registros = [];
    const { result } = renderHook(() => useProdutividade(), {
      wrapper: ({ children }: { children: ReactNode }) =>
        QueryClientProvider({ client: new QueryClient(), children }),
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(filtrosTarefas()).toContain("B");
    expect(filtrosTarefas()).not.toContain("A");
  });

  it("sem filial resolvida nao filtra as tarefas", async () => {
    estado.filial = null;
    estado.registros = [];
    const { result } = renderHook(() => useProdutividade(), {
      wrapper: ({ children }: { children: ReactNode }) =>
        QueryClientProvider({ client: new QueryClient(), children }),
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(filtrosTarefas()).toEqual([]);
  });
});

describe("E467 ponto 4 — atividades recentes (Tela Dashboard /useAtividadeRecente)", () => {
  beforeEach(() => {
    estado.registros = [];
    estado.filial = null;
    estado.dados.tarefas = [
      {
        id: "t-a",
        warehouse_id: "A",
        operador_id: "u-1",
        status: "concluida",
        tipo: "separacao",
        updated_at: new Date().toISOString(),
        data_conclusao: new Date().toISOString(),
      },
      {
        id: "t-b",
        warehouse_id: "B",
        operador_id: "u-1",
        status: "concluida",
        tipo: "separacao",
        updated_at: new Date().toISOString(),
        data_conclusao: new Date().toISOString(),
      },
    ];
  });

  it("com filial A a atividade de tarefa mostra so A", async () => {
    estado.filial = "A";
    const { result } = renderHook(() => useAtividadeRecente(10));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(
      result.current.atividades.filter((a) => a.id.startsWith("tarefa-")).map((a) => a.id)
    ).toEqual(["tarefa-t-a"]);
  });

  it("trocando para filial B a atividade de tarefa mostra so B", async () => {
    estado.filial = "B";
    const { result } = renderHook(() => useAtividadeRecente(10));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(
      result.current.atividades.filter((a) => a.id.startsWith("tarefa-")).map((a) => a.id)
    ).toEqual(["tarefa-t-b"]);
  });

  it("com filial A a consulta de tarefas leva warehouse_id=A", async () => {
    estado.filial = "A";
    estado.registros = [];
    renderHook(() => useAtividadeRecente(10));
    await waitFor(() => expect(filtrosTarefas()).toContain("A"));
  });
});
