import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const invoke = vi.fn();

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { functions: { invoke: (...a: unknown[]) => invoke(...a) } },
}));

vi.mock("../environment", () => ({
  envConfig: { gaTrackingId: "" },
  isProduction: () => true,
}));

type Mod = typeof import("../analytics");

describe("fila de analytics (F218)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    invoke.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // A fila vive em variavel de escopo do modulo; recarregar por teste evita
  // estado acumulado sem expor internals so para o teste.
  const carregar = async (): Promise<Mod> => {
    vi.resetModules();
    return import("../analytics");
  };

  it("reenvia o lote que a edge rejeitou em vez de perder", async () => {
    const { trackEvent, EventCategory, EventAction } = await carregar();

    invoke.mockResolvedValueOnce({ error: new Error("edge fora do ar") });
    trackEvent(EventCategory.USER, EventAction.LOGIN);
    await vi.advanceTimersByTimeAsync(5100);

    expect(invoke).toHaveBeenCalledTimes(1);

    // Segunda rodada: a edge volta. O evento da rodada anterior tem que reaparecer.
    invoke.mockResolvedValue({ error: null });
    // O flush so e reagendado quando entra evento novo; sem isso o retry nunca rodaria
    // neste teste e a assercao abaixo nao provaria nada.
    trackEvent(EventCategory.USER, EventAction.LOGOUT);
    await vi.advanceTimersByTimeAsync(5100);

    expect(invoke).toHaveBeenCalledTimes(2);
    const reenviados = invoke.mock.calls[1][1].body.events as Array<{ action: string }>;
    const acoes = reenviados.map((e) => e.action);
    // O da rodada que falhou (LOGIN) tem que estar junto do novo (LOGOUT).
    expect(acoes).toContain(EventAction.LOGIN);
    expect(acoes).toContain(EventAction.LOGOUT);
  });

  it("envia o lote para a edge analytics quando da certo", async () => {
    const { trackEvent, EventCategory, EventAction } = await carregar();

    invoke.mockResolvedValue({ error: null });
    trackEvent(EventCategory.USER, EventAction.LOGIN);
    await vi.advanceTimersByTimeAsync(5100);

    expect(invoke).toHaveBeenCalledWith(
      "analytics",
      expect.objectContaining({ body: expect.anything() })
    );
    expect(invoke.mock.calls[0][1].body.events[0]).toMatchObject({
      category: EventCategory.USER,
      action: EventAction.LOGIN,
    });
  });
});
