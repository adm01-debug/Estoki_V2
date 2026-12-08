import { describe, expect, it, vi } from "vitest";

const validateConfig = vi.hoisted(() => vi.fn());

vi.mock("@/config/environment", () => ({
  validateConfig,
  isProduction: () => false,
  isDevelopment: () => true,
  isStaging: () => false,
  envConfig: {
    name: "development",
    apiUrl: "https://api.teste",
    limits: { apiTimeout: 10000, cacheExpiry: 60000 },
    supabaseUrl: "https://teste.supabase.co",
    supabaseAnonKey: "anon",
    sentryDsn: "https://exemplo@sentry.io/1",
    gaTrackingId: "G-TESTE",
  },
}));

import { initializeApp } from "../index";

describe("initializeApp (V36/V41)", () => {
  it("devolve true e nao avisa quando a configuracao esta completa", async () => {
    validateConfig.mockReturnValueOnce({ valid: true, errors: [] });
    await expect(initializeApp()).resolves.toBe(true);
    expect(validateConfig).toHaveBeenCalled();
  });

  it("devolve false quando falta variavel obrigatoria", async () => {
    validateConfig.mockReturnValueOnce({
      valid: false,
      errors: ["VITE_SUPABASE_URL nao configurado"],
    });
    await expect(initializeApp()).resolves.toBe(false);
  });
});
