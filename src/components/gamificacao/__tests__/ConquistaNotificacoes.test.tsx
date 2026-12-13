import { renderHook, waitFor } from "@testing-library/react";
import { Trophy } from "lucide-react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ConquistaCompleta } from "@/hooks/useConquistas";

import { useConquistaNotificacoes } from "../ConquistaNotificacoes";

const toast = vi.fn();
vi.mock("@/hooks/use-toast", () => ({ useToast: () => ({ toast }) }));

const conquista = (id: string, desbloqueado: boolean): ConquistaCompleta => ({
  id,
  codigo: id,
  nome: `Conquista ${id}`,
  descricao: "descricao",
  icone: "trophy",
  raridade: "raro",
  categoria: "produtividade",
  pontos: 50,
  meta: null,
  criterio: "x",
  progresso: 100,
  desbloqueado,
  dataDesbloqueio: desbloqueado ? new Date(0) : null,
  IconComponent: Trophy,
});

beforeEach(() => {
  toast.mockClear();
  localStorage.clear();
});

afterEach(() => localStorage.clear());

describe("useConquistaNotificacoes", () => {
  it("avisa a conquista desbloqueada que ainda nao foi notificada", async () => {
    const onNewAchievement = vi.fn();
    renderHook(() =>
      useConquistaNotificacoes([conquista("a", true), conquista("b", false)], {
        showBrowserNotification: false,
        onNewAchievement,
      })
    );

    await waitFor(() => expect(onNewAchievement).toHaveBeenCalledTimes(1));
    expect(onNewAchievement.mock.calls[0][0].id).toBe("a");
    expect(toast).toHaveBeenCalledTimes(1);
    expect(JSON.parse(localStorage.getItem("notified_achievements") ?? "[]")).toEqual(["a"]);
  });

  it("nao avisa de novo o que ja esta no localStorage", async () => {
    localStorage.setItem("notified_achievements", JSON.stringify(["a"]));
    const onNewAchievement = vi.fn();
    renderHook(() =>
      useConquistaNotificacoes([conquista("a", true)], {
        showBrowserNotification: false,
        onNewAchievement,
      })
    );

    await new Promise((r) => setTimeout(r, 50));
    expect(onNewAchievement).not.toHaveBeenCalled();
    expect(toast).not.toHaveBeenCalled();
  });

  it("nao avisa nada com enabled false", async () => {
    const onNewAchievement = vi.fn();
    renderHook(() =>
      useConquistaNotificacoes([conquista("a", true)], {
        enabled: false,
        showBrowserNotification: false,
        onNewAchievement,
      })
    );

    await new Promise((r) => setTimeout(r, 50));
    expect(onNewAchievement).not.toHaveBeenCalled();
  });
});
