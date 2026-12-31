import { defineConfig, devices } from "@playwright/test";
import { supabaseEnvPadrao } from "./tests/e2e/fixtures/auth";

// O dev server le as VITE_* do processo; sem elas o app lanca "Missing Supabase
// environment variables" e a pagina fica em "Carregando..." no WebKit/Mobile Safari
// (tests/e2e/devolucao-sem-papel.spec.ts). Ver supabaseEnvPadrao em fixtures/auth.ts.
const supabaseEnv = supabaseEnvPadrao();

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: "./tests/e2e",
  /* Run tests in files in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Opt out of parallel tests on CI. */
  workers: process.env.CI ? 1 : undefined,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [["html"], ["list"]],
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('/')`. */
    // PW_BASE_URL próprio: VITE_APP_URL é a URL de runtime do app (ver .env.example)
    // e não deve decidir contra qual servidor o teste roda.
    baseURL: process.env.PW_BASE_URL || "http://localhost:5173",

    // pt-BR fixo: sem isto o i18next detecta o locale do navegador (en-US no CI) e a
    // UI troca de idioma, quebrando as assercoes em portugues dos testes e2e.
    locale: "pt-BR",

    /* Retém trace, vídeo e screenshot somente quando o teste falhar — essenciais para debug no CI */
    trace: "retain-on-failure",
    video: "retain-on-failure",
    screenshot: "only-on-failure",
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },

    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },

    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },

    /* Test against mobile viewports. */
    {
      name: "Mobile Chrome",
      use: { ...devices["Pixel 5"] },
    },
    {
      name: "Mobile Safari",
      use: { ...devices["iPhone 12"] },
    },
  ],

  /* Run a local server before tests.
   * PW_TARGET=build  -> serve production bundle via `vite preview` (porta 4173)
   * default          -> dev server (porta 5173)
   */
  webServer:
    process.env.PW_TARGET === "build"
      ? {
          command: "npm run build && npm run preview -- --port 4173 --strictPort",
          url: "http://localhost:4173",
          reuseExistingServer: !process.env.CI,
          timeout: 180 * 1000,
        }
      : {
          command: "npm run dev -- --port 5173 --strictPort",
          url: "http://localhost:5173",
          reuseExistingServer: !process.env.CI,
          timeout: 120 * 1000,
          env: {
            ...process.env,
            VITE_SUPABASE_URL: supabaseEnv.url,
            VITE_SUPABASE_ANON_KEY: supabaseEnv.anonKey,
          },
        },
});
