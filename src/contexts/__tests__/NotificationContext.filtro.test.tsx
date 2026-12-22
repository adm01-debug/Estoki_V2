import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";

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

// Sem `act`: um `await` dentro do act deixa o poll de 60s aberto e o teste trava.
// O callback e sincrono; o React 18 ja agrupa o setState.
const insertar = (linha: Record<string, unknown>) => {
  estado.callbacks.forEach((cb) => cb({ new: linha }));
};

describe("NotificationContext — F378 descarta evento de outro usuario", () => {
  beforeEach(() => {
    estado.callbacks.length = 0;
    estado.canais.length = 0;
    estado.toasts.length = 0;
    estado.som.mockClear();
    localStorage.setItem("notification-sound-enabled", "true");
    // Desmonta antes de trocar os mocks: o poll de 60s do provider tem que morrer
    // enquanto o `limit` mockado ainda responde.
    cleanup();
  });

  it("canal de notificacoes assina filtrado pelo proprio user_id", async () => {
    render(
      <NotificationProvider>
        <Sonda />
      </NotificationProvider>
    );
    await waitFor(() => {
      const canal = estado.canais.find((c) => c.tabela === "notificacoes");
      expect(canal?.filtro).toBe("user_id=eq.u-eu");
    });
  });

  it("operador nao assina o canal de alertas_historico", async () => {
    render(
      <NotificationProvider>
        <Sonda />
      </NotificationProvider>
    );
    await waitFor(() => expect(estado.canais.length).toBeGreaterThan(0));
    expect(estado.canais.some((c) => c.tabela === "alertas_historico")).toBe(false);
  });

  it("INSERT de outro usuario nao aparece na lista, no toast nem no som", async () => {
    render(
      <NotificationProvider>
        <Sonda />
      </NotificationProvider>
    );
    await waitFor(() => expect(estado.callbacks.length).toBeGreaterThan(0));
    insertar({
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
    render(
      <NotificationProvider>
        <Sonda />
      </NotificationProvider>
    );
    await waitFor(() => expect(estado.callbacks.length).toBeGreaterThan(0));
    insertar({
      id: "n-meu",
      user_id: "u-eu",
      tipo: "estoque_baixo",
      titulo: "Meu aviso",
      mensagem: "x",
      lida: false,
      created_at: new Date().toISOString(),
    });

    // O setState do handler roda fora de um ato de teste; espera o re-render.
    await waitFor(() => expect(screen.getByText("Meu aviso")).toBeTruthy());
  });
});
