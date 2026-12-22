import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";

// F378: notificacao destinada a outro usuario nao pode entrar na lista nem tocar
// som/toast/push. A RLS filtra a leitura, mas o `postgres_changes` do realtime NAO
// aplica RLS: sem guarda, o INSERT de qualquer usuario chega ao handler.
const estado = vi.hoisted(() => ({
  callbacks: [] as ((p: { new?: Record<string, unknown> }) => void)[],
  canais: [] as { tabela: string; filtro?: string }[],
  som: vi.fn(),
  toasts: [] as string[],
}));

vi.mock("@/integrations/supabase/client", () => {
  const canal = {
    on: (_evento: string, config: { table: string; filter?: string }, cb: (p: unknown) => void) => {
      estado.canais.push({ tabela: config.table, filtro: config.filter });
      estado.callbacks.push(cb as (p: { new?: Record<string, unknown> }) => void);
      return canal;
    },
    subscribe: () => canal,
  };
  return {
    supabase: {
      from: () => {
        const builder: Record<string, unknown> = {};
        builder.select = () => builder;
        builder.eq = () => builder;
        builder.in = () => builder;
        builder.order = () => builder;
        builder.limit = () => Promise.resolve({ data: [], error: null });
        return builder;
      },
      channel: () => canal,
      removeChannel: () => Promise.resolve(),
    },
  };
});

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "u-eu" }, role: "operador" }),
}));

vi.mock("@/contexts/TenantContext", () => ({
  useFilialAtual: () => null,
}));

vi.mock("@/hooks/usePushNotifications", () => ({
  usePushNotifications: () => ({
    permission: "denied",
    requestPermission: vi.fn(),
    showNotification: vi.fn(),
  }),
}));

vi.mock("@/components/notification/notificationHelpers", () => ({
  getTipoSeveridade: () => "info",
  playNotificationSound: estado.som,
  showNotificationToast: (t: { title: string }) => estado.toasts.push(t.title),
}));

vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));

const { NotificationProvider, useNotifications } = await import("@/contexts/NotificationContext");

function Sonda() {
  const { notificacoes } = useNotifications();
  return (
    <ul>
      {notificacoes.map((n) => (
        <li key={n.id}>{n.titulo}</li>
      ))}
    </ul>
  );
}

const envolver = (children: ReactNode) => <NotificationProvider>{children}</NotificationProvider>;

const insertar = async (linha: Record<string, unknown>) => {
  await act(async () => {
    estado.callbacks.forEach((cb) => cb({ new: linha }));
    // Deixa o setState do handler e o poll ja disparado terminarem antes de sair do act.
    await new Promise((r) => setTimeout(r, 0));
  });
};

describe("NotificationContext — F378 descarta evento de outro usuario", () => {
  beforeEach(() => {
    estado.callbacks.length = 0;
    estado.canais.length = 0;
    estado.toasts.length = 0;
    estado.som.mockClear();
    localStorage.setItem("notification-sound-enabled", "true");
    // O provider faz poll a cada 60s; um intervalo vivo impede o `act` de fechar.
    vi.useFakeTimers({ shouldAdvanceTime: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("canal de notificacoes assina filtrado pelo proprio user_id", async () => {
    render(envolver(<Sonda />));
    await waitFor(() => {
      const canal = estado.canais.find((c) => c.tabela === "notificacoes");
      expect(canal?.filtro).toBe("user_id=eq.u-eu");
    });
  });

  it("operador nao assina o canal de alertas_historico", async () => {
    render(envolver(<Sonda />));
    await waitFor(() => expect(estado.canais.length).toBeGreaterThan(0));
    expect(estado.canais.some((c) => c.tabela === "alertas_historico")).toBe(false);
  });

  it("INSERT de outro usuario nao aparece na lista, no toast nem no som", async () => {
    render(envolver(<Sonda />));
    await waitFor(() => expect(estado.callbacks.length).toBeGreaterThan(0));
    await insertar({
      id: "n-outro",
      user_id: "u-outro",
      tipo: "estoque_baixo",
      titulo: "Aviso de outro",
      mensagem: "x",
      lida: false,
      created_at: new Date().toISOString(),
    });

    expect(screen.queryByText("Aviso de outro")).toBeNull();
    expect(estado.toasts).toHaveLength(0);
    expect(estado.som).not.toHaveBeenCalled();
  });

  it("INSERT do proprio usuario aparece na lista", async () => {
    render(envolver(<Sonda />));
    await waitFor(() => expect(estado.callbacks.length).toBeGreaterThan(0));
    await insertar({
      id: "n-meu",
      user_id: "u-eu",
      tipo: "estoque_baixo",
      titulo: "Meu aviso",
      mensagem: "x",
      lida: false,
      created_at: new Date().toISOString(),
    });

    expect(screen.getByText("Meu aviso")).toBeTruthy();
  });
});
