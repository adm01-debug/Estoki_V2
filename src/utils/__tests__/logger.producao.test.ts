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

  it("limita o buffer a 200 entradas", async () => {
    const { logger } = await import("@/utils/logger");
    for (let i = 0; i < 250; i++) logger.info(`m${i}`);
    expect(logger.getBuffer()).toHaveLength(200);
  });
});
