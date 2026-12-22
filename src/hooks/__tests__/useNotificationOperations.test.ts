// UPDATE barrado pela RLS afeta 0 linhas e volta SEM erro no PostgREST. Sem
// `.select("id")` + checagem de linha afetada, markAsRead/markAllAsRead
// engoliam esse caso e a tela mostrava "lida" sem gravação real.
import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Notification } from "@/types/notifications";

const { linhasPorTabela, consultas } = vi.hoisted(() => ({
  linhasPorTabela: {} as Record<string, { id: string }[]>,
  consultas: [] as { tabela: string; filtros: Record<string, unknown>; limite?: number }[],
}));

vi.mock("@/contexts/TenantContext", () => ({
  useFilialAtual: () => null,
}));

vi.mock("@/integrations/supabase/client", () => {
  // Builder encadeavel: registra os filtros aplicados e resolve a promise quando
  // consumido. `.limit()` devolve a propria promise, como no supabase-js.
  const builder = (tabela: string, filtros: Record<string, unknown>) => {
    const resultado = () => Promise.resolve({ data: linhasPorTabela[tabela] ?? [], error: null });
    const encadeavel: Record<string, unknown> = {};
    encadeavel.select = () => encadeavel;
    encadeavel.eq = (coluna: string, valor: unknown) => {
      filtros[coluna] = valor;
      return encadeavel;
    };
    encadeavel.in = (coluna: string, valor: unknown) => {
      filtros[coluna] = valor;
      return encadeavel;
    };
    encadeavel.order = () => encadeavel;
    encadeavel.limit = (n: number) => {
      consultas[consultas.length - 1].limite = n;
      return resultado();
    };
    consultas.push({ tabela, filtros });
    return encadeavel;
  };

  return {
    supabase: {
      from: (tabela: string) => {
        const filtros: Record<string, unknown> = {};
        const base = builder(tabela, filtros) as Record<string, () => unknown>;
        return {
          select: () => base.select(),
          update: () => ({
            eq: () => ({
              select: () => Promise.resolve({ data: linhasPorTabela[tabela] ?? [], error: null }),
            }),
            in: () => ({
              select: () => Promise.resolve({ data: linhasPorTabela[tabela] ?? [], error: null }),
            }),
          }),
        };
      },
    },
  };
});

const { useNotificationOperations } = await import("@/hooks/useNotificationOperations");

const user = { id: "u-1" };

describe("useNotificationOperations — linha afetada no UPDATE de lida", () => {
  beforeEach(() => {
    linhasPorTabela.notificacoes = [];
    linhasPorTabela.alertas_historico = [];
    consultas.length = 0;
  });

  it("markAsRead propaga erro quando notificacoes e alertas_historico afetam 0 linhas", async () => {
    const { result } = renderHook(() => useNotificationOperations(user));

    await expect(act(() => result.current.markAsRead("id-1"))).rejects.toThrow();
  });

  it("markAsRead resolve sem cair no fallback quando notificacoes afeta 1 linha", async () => {
    linhasPorTabela.notificacoes = [{ id: "id-1" }];
    const { result } = renderHook(() => useNotificationOperations(user));

    await expect(act(() => result.current.markAsRead("id-1"))).resolves.toBeUndefined();
  });

  it("markAsRead cai no fallback de alertas_historico e resolve quando esse afeta 1 linha", async () => {
    linhasPorTabela.alertas_historico = [{ id: "id-1" }];
    const { result } = renderHook(() => useNotificationOperations(user));

    await expect(act(() => result.current.markAsRead("id-1"))).resolves.toBeUndefined();
  });

  it("markAllAsRead propaga erro quando o UPDATE em lote afeta 0 linhas", async () => {
    const { result } = renderHook(() => useNotificationOperations(user));
    const naoLidas: Notification[] = [
      {
        id: "id-1",
        type: "estoque_baixo",
        title: "t",
        message: "m",
        read: false,
        createdAt: new Date(),
        severity: "warning",
      },
    ];

    await expect(act(() => result.current.markAllAsRead(naoLidas))).rejects.toThrow();
  });
});

describe("useNotificationOperations — F378 filtra notificacoes por usuario", () => {
  beforeEach(() => {
    linhasPorTabela.notificacoes = [];
    linhasPorTabela.alertas_historico = [];
    consultas.length = 0;
  });

  it("fetchNotifications consulta notificacoes com user_id do proprio usuario", async () => {
    const { result } = renderHook(() => useNotificationOperations(user, "admin"));

    await act(() => result.current.fetchNotifications());

    const consultaNotif = consultas.find((c) => c.tabela === "notificacoes");
    expect(consultaNotif?.filtros.user_id).toBe("u-1");
    expect(consultaNotif?.limite).toBe(30);
  });

  it("fetchNotifications busca alertas_historico para admin e supervisor", async () => {
    for (const role of ["admin", "supervisor"]) {
      consultas.length = 0;
      const { result } = renderHook(() => useNotificationOperations(user, role));
      await act(() => result.current.fetchNotifications());
      expect(consultas.some((c) => c.tabela === "alertas_historico")).toBe(true);
    }
  });

  it("fetchNotifications nao consulta alertas_historico para operador", async () => {
    const { result } = renderHook(() => useNotificationOperations(user, "operador"));

    await act(() => result.current.fetchNotifications());

    expect(consultas.some((c) => c.tabela === "alertas_historico")).toBe(false);
    expect(consultas.some((c) => c.tabela === "notificacoes")).toBe(true);
  });
});
