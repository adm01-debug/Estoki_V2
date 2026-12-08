import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { initAnalytics } from "@/lib/analytics";

const scriptGa = () =>
  document.head.querySelector<HTMLScriptElement>('script[src*="googletagmanager"]');

describe("initAnalytics · loader do GA4", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    document.head.innerHTML = "";
    delete window.gtag;
    delete window.dataLayer;
  });

  it("sem VITE_GA_ID não injeta script nem define gtag", () => {
    vi.stubEnv("VITE_GA_ID", "");
    initAnalytics();

    expect(scriptGa()).toBeNull();
    expect(window.gtag).toBeUndefined();
  });

  it("com VITE_GA_ID injeta o script, define gtag e envia config", () => {
    vi.stubEnv("VITE_GA_ID", "G-TESTE123");
    initAnalytics();

    expect(scriptGa()?.src).toContain("G-TESTE123");
    expect(typeof window.gtag).toBe("function");
    expect(window.dataLayer).toContainEqual(["js", expect.any(Date)]);
    expect(window.dataLayer).toContainEqual(["config", "G-TESTE123"]);
  });
});

describe("boot · validação de ambiente e telemetria ligadas no main.tsx", () => {
  const main = readFileSync(join(process.cwd(), "src/main.tsx"), "utf8");

  it("chama validateConfig, initPerformanceTracking e initAnalytics", () => {
    expect(main).toContain("validateConfig()");
    expect(main).toContain("initPerformanceTracking()");
    expect(main).toContain("initAnalytics()");
  });
});
