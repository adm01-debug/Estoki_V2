import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("logger.info em producao (F345)", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.doMock("@/config/environment", () => ({
      isProduction: () => true,
      envConfig: { sentryDsn: "" },
    }));
  });

  afterEach(() => {
    vi.doUnmock("@/config/environment");
    delete (window as any).Sentry;
  });

  it("nao descarta a metrica: entra no buffer consultavel", async () => {
    const { logger } = await import("@/utils/logger");
    logger.info("[Perf - LCP]", { value: 1234 });
    const buf = logger.getBuffer();
    expect(buf).toHaveLength(1);
    expect(buf[0]).toMatchObject({
      level: "info",
      message: "[Perf - LCP]",
      metadata: { value: 1234 },
    });
  });

  it("repassa para o Sentry como breadcrumb quando configurado", async () => {
    const addBreadcrumb = vi.fn();
    (window as any).Sentry = { captureException: vi.fn(), addBreadcrumb };
    const { logger } = await import("@/utils/logger");
    logger.info("[Perf - CLS]", { value: 0.02 });
    expect(addBreadcrumb).toHaveBeenCalledWith(
      expect.objectContaining({ level: "info", message: "[Perf - CLS]" })
    );
  });

  // F695: `extra` e `data` iam crus para o Sentry. Um `email` de cliente no metadata
  // vazava para o provedor de erro, mesmo com o console ja mascarando.
  it("mascara PII no metadata enviado ao Sentry", async () => {
    const addBreadcrumb = vi.fn();
    const captureException = vi.fn();
    (window as any).Sentry = { captureException, addBreadcrumb };
    const { logger } = await import("@/utils/logger");

    logger.info("[Login]", { email: "cliente@example.com", id: "abc" });
    expect(addBreadcrumb).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ email: "***" }) })
    );

    // `error` so vai ao Sentry com DSN configurado (o guard do proprio logger).
    vi.doMock("@/config/environment", () => ({
      isProduction: () => true,
      envConfig: { sentryDsn: "https://chave@sentry.example/1" },
    }));
    vi.resetModules();
    const { logger: loggerComDsn } = await import("@/utils/logger");
    loggerComDsn.error("[Falha]", new Error("boom"), {
      email: "cliente@example.com",
      id: "abc",
    });
    expect(captureException).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ extra: expect.objectContaining({ email: "***" }) })
    );
  });

  it("limita o buffer a 200 entradas", async () => {
    const { logger } = await import("@/utils/logger");
    for (let i = 0; i < 250; i++) logger.info(`m${i}`);
    expect(logger.getBuffer()).toHaveLength(200);
  });
});
