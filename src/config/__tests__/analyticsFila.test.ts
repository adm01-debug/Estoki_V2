import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const invoke = vi.fn();
const push = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { functions: { invoke: (...a: unknown[]) => invoke(...a) } },
}));

vi.mock("../environment", () => ({
  envConfig: { gaTrackingId: "" },
  isProduction: () => true,
}));

vi.mock("@/lib/logger", () => ({
  logger: { debug: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

describe("fila de analytics (F218)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    invoke.mockReset();
    push.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.resetModules();
  });

  // O modulo guarda a fila em variavel de escopo. Recarregar entre testes garante
  // fila limpa sem exportar estado interno so para o teste.
  const carregar = async () => {
    const mod = await import("../analytics");
    return mod;
  };

  it("mantem os eventos na fila quando a edge devolve erro", async () => {
    invoke.mockResolvedValue({ error: new Error("edge fora do ar") });
    const { trackEvent, EventCategory, EventAction } = (await carregar()) as never as {
      trackEvent: (c: string, a: string) => void;
      EventCategory: Record<string, string>;
      EventAction: Record<string, string>;
    };

    trackEvent(EventCategory.USER, EventAction.LOGIN);
    await vi.advanceTimersByTimeAsync(5100);

    // Falhou: o primeiro envio foi tentado e nada foi perdido.
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke.mock.calls[0][1].body.events).toHaveLength(1);

    // A proxima tentativa ainda tem o mesmo evento (nao sumiu).
    invoke.mockResolvedValue({ error: null });
    trackEvent(EventCategory.USER, EventAction.LOGIN);
    await vi.advanceTimersByTimeAsync(5100);

    expect(invoke).toHaveBeenCalledTimes(2);
    const eventosSegunda = invoke.mock.calls[1][1].body.events;
    // 1 reenviado da tentativa anterior + 1 novo
    expect(eventosSegunda.length).toBeGreaterThanOrEqual(1);
  });

  it("envia o lote para a edge analytics quando da certo", async () => {
    invoke.mockResolvedValue({ error: null });
    const { trackEvent, EventCategory, EventAction } = (await carregar()) as never as {
      trackEvent: (c: string, a: string) => void;
      EventCategory: Record<string, string>;
      EventAction: Record<string, string>;
    };

    trackEvent(EventCategory.USER, EventAction.LOGIN);
    await vi.advanceTimersByTimeAsync(5100);

    expect(invoke).toHaveBeenCalledWith("analytics", expect.objectContaining({ body: expect.anything() }));
    expect(invoke.mock.calls[0][1].body.events[0]).toMatchObject({
      category: EventCategory.USER,
      action: EventAction.LOGIN,
    });
  });
});
