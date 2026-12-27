import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.tsx"],
    // Vitest only owns the unit/component tests under src/. Playwright e2e specs
    // (tests/e2e) and Deno edge-function tests (supabase/functions) have their own
    // runners and break when collected here, so they are excluded explicitly.
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    exclude: ["node_modules", "dist", "tests/e2e/**", "supabase/**"],
    // Teste que estoura o teto de 5s por contencao do runner (nao por regressao)
    // derrubava o Quality Gate e travava a PR por 30+ min. Repetir uma vez separa
    // os dois casos: teste que depende de tempo real/networkidle continua falhando.
    retry: 1,
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov", "html", "json-summary"],
      reportsDirectory: ".qa-report/coverage",
      include: ["src/services/**", "src/features/**/services/**", "src/lib/**", "src/hooks/**"],
      exclude: [
        "**/*.d.ts",
        "**/__tests__/**",
        "**/*.test.{ts,tsx}",
        "**/*.spec.{ts,tsx}",
        "src/lib/schemas/**",
      ],
      // Coverage gate — ancorado no medido em 23/12/2026 (lines 30,23 · branches 33,36 ·
      // functions 23,41 · statements 28,95), arredondado para baixo. Os valores antigos
      // (6/8/5/6) deixavam a cobertura cair a um quinto do real sem reprovar a CI, ou seja,
      // não eram gate de nada. Sobe conforme a cobertura sobe, até 70/60/60/70.
      thresholds: {
        lines: 29,
        branches: 32,
        functions: 22,
        statements: 28,
      },
    },
    // Dummy Supabase credentials so the auto-generated client (which calls
    // createClient at module load) does not throw "supabaseUrl is required"
    // when a component graph is imported in tests.
    env: {
      VITE_SUPABASE_URL: "http://localhost:54321",
      VITE_SUPABASE_PUBLISHABLE_KEY: "test-publishable-key",
      VITE_SUPABASE_ANON_KEY: "test-anon-key",
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
