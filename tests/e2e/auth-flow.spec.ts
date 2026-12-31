import { test, expect, injectSession, expectAppAuthenticated } from "./fixtures/auth";

test.describe("Fluxo crítico: autenticação", () => {
  test("redireciona rotas protegidas para /auth quando deslogado", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/auth/);
    await expect(page.locator("#login-email")).toBeVisible();
  });

  test("sessão persistida no localStorage mantém acesso após reload", async ({ page }) => {
    await injectSession(page);
    await page.goto("/inventory");
    // A URL contendo "inventory" passava mesmo com a tela caída em /auth
    // (/auth?redirectTo=%2Finventory). A guarda exige a tela do app, não o login.
    await expectAppAuthenticated(page);
    await page.reload();
    await expect(page).toHaveURL(/inventory/);
    await expectAppAuthenticated(page);
  });

  test("credenciais inválidas exibem mensagem de erro", async ({ page }) => {
    await page.goto("/auth/login");
    await page.fill("#login-email", "invalido@estoki.dev");
    await page.fill("#login-password", "senha-errada-999");
    await page.click('button[type="submit"]');
    // Erro pode aparecer como toast (sonner) ou texto na tela.
    await expect(page.locator("body")).toContainText(/inválid|incorret|erro|invalid/i, {
      timeout: 8000,
    });
  });
});
