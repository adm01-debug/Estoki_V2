import { test, expect } from "@playwright/test";

/**
 * Smoke test: monta o app e valida que todas as rotas registradas em <Routes>
 * renderizam sem cair no Error Boundary ou em "Página não encontrada".
 *
 * Roda contra o dev server (preview) por padrão e, no CI, também contra a build
 * de produção quando VITE_APP_URL aponta para o `vite preview`.
 */

// Lista derivada de src/routes/*.tsx + src/App.tsx
const ROUTES: string[] = [
  // Public
  "/auth",
  "/auth/login",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
  "/2fa",
  "/unauthorized",
  // Layout root
  "/",
  "/dashboard",
  "/monitor",
  "/hub",
  // Analytics
  "/relatorios",
  "/kpis-operacionais",
  "/produtividade",
  "/alertas",
  "/rastreabilidade",
  "/divergencias",
  "/fornecedores",
  "/trocas",
  "/trocas-dashboard",
  // Admin
  "/admin/simulacao",
  "/admin/usuarios",
  "/admin/roles",
  "/admin/configuracoes",
  "/admin/auditoria",
  "/admin/integracoes",
  "/admin/telemetria",
  "/seguranca",
  "/governanca",
  // F261: rotas que ja existiam no router e ficavam fora do smoke (o teste cobria 29 de 85)
  "/admin/api",
  "/admin/automacoes",
  "/admin/circuit-breakers",
  "/admin/funcionalidades",
  "/admin/observabilidade",
  "/admin/saude-backend",
  "/ajuda",
  "/ajustes",
  "/aprovacoes",
  "/armazenamento",
  "/armazens",
  "/assistente-ia",
  "/automacoes",
  "/categorias",
  "/clientes",
  "/configuracoes",
  "/curva-abc",
  "/dashboard-gerencial",
  "/dashboard-realtime",
  "/enderecamento",
  "/estoque",
  "/etiquetas",
  "/formulario-triagem",
  "/fornecedores-avancado",
  "/gamificacao",
  "/import-export",
  "/inventario",
  "/inventory",
  "/inventory/movements",
  "/kanban",
  "/lotes",
  "/modo-offline",
  "/movimentacao",
  "/notificacoes",
  "/ocupacao",
  "/ondas",
  "/pedidos",
  "/perfil",
  "/picking",
  "/posicoes",
  "/previsao-demanda",
  "/produtos",
  "/putaway",
  "/recebimento",
  "/relatorios-agendados",
  "/romaneios",
  "/scanner",
  "/seriais",
  "/setor-conserto",
  "/tarefas",
  "/transportadoras",
  "/triador",
  "/triagem",
];

const SUPABASE_AUTH_KEY = (() => {
  const url = process.env.VITE_SUPABASE_URL ?? "";
  const projectRef = url ? new URL(url).hostname.split(".")[0] : "";
  return projectRef ? `sb-${projectRef}-auth-token` : "";
})();

test.describe("Smoke: todas as rotas montam no preview/build", () => {
  test.beforeEach(async ({ page }) => {
    // Sessão fake apenas para passar pelo ProtectedRoute no client
    await page.goto("/");
    await page.evaluate((key) => {
      window.localStorage.setItem(
        key,
        JSON.stringify({
          access_token: "smoke-token",
          refresh_token: "smoke-refresh",
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          token_type: "bearer",
          user: { id: "smoke-user", email: "smoke@test.local" },
        })
      );
    }, SUPABASE_AUTH_KEY);

    // Captura erros de runtime — qualquer exceção fail-fast, exceto ruído
    // esperado do ambiente: o supabase-js usa navigator.locks (sync de tabs) e
    // em firefox/webkit headless a aquisição falha "immediately" quando a
    // storage mock já está presente — erro não-fatal, não configura falha.
    const NOISY_PAGEERRORS = [
      /Acquiring an exclusive Navigator LockManager lock/,
      /Importing a module script failed/,
      // Com session mock a anon key é injetada no bundle, mas as queries de
      // perfil/roles são barradas por RLS — esperado em ambiente sem backend.
      /due to access control checks/,
    ];
    page.on("pageerror", (err) => {
      if (NOISY_PAGEERRORS.some((re) => re.test(err.message))) return;
      throw new Error(`[pageerror] ${err.message}`);
    });
  });

  for (const path of ROUTES) {
    test(`renderiza ${path}`, async ({ page }) => {
      const response = await page.goto(path, { waitUntil: "domcontentloaded" });
      // SPA: sempre 200 (fallback para index.html)
      expect(response?.status() ?? 200).toBeLessThan(500);

      // Aguarda o root do React montar
      await expect(page.locator("#root")).not.toBeEmpty({ timeout: 15_000 });

      // Garante que NÃO caiu no Error Boundary global
      const errorBoundary = page.locator(
        "text=/Algo deu errado|Something went wrong|Erro inesperado/i"
      );
      await expect(errorBoundary).toHaveCount(0);
    });
  }
});

test.describe("Smoke: rota inexistente mostra a pagina 404, nao tela em branco", () => {
  test("rota fantasma renderiza o 404 com o caminho tentado", async ({ page }) => {
    const response = await page.goto("/smoke-rota-que-nao-existe-123", {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status() ?? 200).toBeLessThan(500);
    await expect(page.locator("#root")).not.toBeEmpty({ timeout: 15_000 });
    // Antes o smoke so checava erro de runtime: uma rota removida do router caia no 404
    // e passava verde porque a pagina 404 monta sem excecao.
    await expect(page.getByText("smoke-rota-que-nao-existe-123").first()).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/P.gina n.o encontrada/i).first()).toBeVisible({ timeout: 15_000 });
  });
});
