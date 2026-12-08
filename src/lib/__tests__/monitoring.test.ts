import { beforeEach, describe, expect, it, vi } from "vitest";

const { rpcMock, captureExceptionMock, addBreadcrumbMock } = vi.hoisted(() => ({
  rpcMock: vi.fn(() => Promise.resolve({ error: null })),
  captureExceptionMock: vi.fn(),
  addBreadcrumbMock: vi.fn(),
}));

vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: rpcMock } }));
vi.mock("@/lib/sentry", () => ({
  captureException: captureExceptionMock,
  addBreadcrumb: addBreadcrumbMock,
}));

// O dedupe vive no estado do modulo: cada teste carrega uma copia limpa.
const carregar = async () => {
  vi.resetModules();
  return import("@/lib/monitoring");
};

describe("logError", () => {
  beforeEach(() => {
    rpcMock.mockClear();
    captureExceptionMock.mockClear();
  });

  it("grava uma vez por erro distinto, mas sempre reporta ao Sentry", async () => {
    const { logError } = await carregar();
    const erro = new Error("Cannot read properties of undefined");

    logError(erro, { origem: "window.error" });
    logError(erro, { origem: "window.error" });
    logError(erro, { origem: "window.error" });

    expect(rpcMock).toHaveBeenCalledTimes(1);
    expect(rpcMock).toHaveBeenCalledWith(
      "log_audit_event",
      expect.objectContaining({ p_action: "error", p_entity_type: "system" })
    );
    expect(captureExceptionMock).toHaveBeenCalledTimes(3);
  });

  it("trata a mesma mensagem de origens diferentes como registros distintos", async () => {
    const { logError } = await carregar();
    const erro = new Error("Falha de rede");

    logError(erro, { origem: "window.error" });
    logError(erro, { origem: "unhandledrejection" });

    expect(rpcMock).toHaveBeenCalledTimes(2);
  });

  it("para de gravar depois de 20 mensagens distintas na mesma sessao", async () => {
    const { logError } = await carregar();

    for (let i = 0; i < 25; i++) logError(new Error(`erro ${i}`), { origem: "window.error" });

    expect(rpcMock).toHaveBeenCalledTimes(20);
  });
});

describe("trackEvent", () => {
  it("vira breadcrumb no Sentry", async () => {
    const { trackEvent } = await carregar();

    trackEvent("cobranca_aberta", { id: "abc" });

    expect(addBreadcrumbMock).toHaveBeenCalledWith("event", "cobranca_aberta", { id: "abc" });
  });
});
