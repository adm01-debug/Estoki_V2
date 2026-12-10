// UPDATE barrado pela RLS afeta 0 linhas e volta SEM erro no PostgREST. Sem
// `.select("id")` + checagem de linha afetada, markAsRead/markAllAsRead
// engoliam esse caso e a tela mostrava "lida" sem gravação real.
import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Notification } from "@/types/notifications";

const { linhasPorTabela } = vi.hoisted(() => ({
  linhasPorTabela: {} as Record<string, { id: string }[]>,
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (tabela: string) => ({
      update: () => ({
        eq: () => ({
          select: () => Promise.resolve({ data: linhasPorTabela[tabela] ?? [], error: null }),
        }),
        in: () => ({
          select: () => Promise.resolve({ data: linhasPorTabela[tabela] ?? [], error: null }),
        }),
      }),
    }),
  },
}));

const { useNotificationOperations } = await import("@/hooks/useNotificationOperations");

const user = { id: "u-1" };

describe("useNotificationOperations — linha afetada no UPDATE de lida", () => {
  beforeEach(() => {
    linhasPorTabela.notificacoes = [];
    linhasPorTabela.alertas_historico = [];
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
