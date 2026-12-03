import { test, expect, clickNavByTour, concederPapel } from "./fixtures/auth";

/**
 * Fluxos críticos do sistema WMS mapeados contra a UI real.
 *
 * Estratégia: com sessão mock (sem Supabase real) as páginas com dados
 * renderizam seus estados de erro/loading próprios ("Erro ao carregar X"
 * + "Tentar novamente", ou ErrorState). O teste valida roteamento,
 * seletores estáveis (sidebar/breadcrumb/título) e resiliência — nunca
 * depende de dados reais que exigiriam RLS.
 */

test.describe("E2E: Fluxos Críticos do Sistema WMS", () => {
  test("Módulo: Inventário (estoque) - navegação e renderização", async ({
    authenticatedPage: page,
  }) => {
    await page.goto("/");

    // Navega pela navegação real (sidebar desktop ou drawer mobile)
    await clickNavByTour(page, "estoque");
    await expect(page).toHaveURL(/\/estoque$/);

    // A página monta sem cair no Error Boundary global nem em 404 —
    // com ou sem dados, o breadcrumb "Estoque" está presente no shell.
    await expect(page.getByRole("navigation", { name: /breadcrumb/i }).first()).toBeVisible({
      timeout: 10_000,
    });
    // `filter({ visible: true })`: no mobile a sidebar desktop fica montada
    // (`lg:flex` sobre `hidden`) e o `.first()` casava com o item oculto dela,
    // nunca com o drawer/breadcrumb visível.
    await expect(
      page.getByText("Estoque", { exact: true }).filter({ visible: true }).first()
    ).toBeVisible({
      timeout: 10_000,
    });
  });

  test("Módulo: Recebimento - renderização do módulo", async ({ authenticatedPage: page }) => {
    // Sem papel o RoleRoute mostra "Acesso Negado" e o modulo nao renderiza.
    await concederPapel(page);
    await page.goto("/");

    await clickNavByTour(page, "recebimento");
    await expect(page).toHaveURL(/\/recebimento$/);

    // Renderização íntegra: breadcrumb do módulo aparece (não 404 nem boundary);
    // com query falhando (sem dados), a UI expõe estado de erro com retry.
    await expect(page.getByRole("navigation", { name: /breadcrumb/i }).first()).toBeVisible({
      timeout: 10_000,
    });
    await expect(
      page.getByText(/tentar novamente|importar nf-e|novo recebimento/i).first()
    ).toBeVisible({ timeout: 10_000 });
  });

  test("Módulo: Romaneios - verificação de entrega", async ({ authenticatedPage: page }) => {
    // Sem papel o RoleRoute mostra "Acesso Negado" e o modulo nao renderiza.
    await concederPapel(page);
    await page.goto("/");

    await clickNavByTour(page, "romaneios");
    await expect(page).toHaveURL(/\/romaneios$/);

    // Renderiza o módulo (não caiu no Error Boundary nem 404)
    await expect(
      page.getByText(/romaneios de entrega|erro ao carregar romaneios/i).first()
    ).toBeVisible({ timeout: 10_000 });
  });

  test("Resiliência: Erro 404 e Navegação Segura", async ({ authenticatedPage: page }) => {
    await page.goto("/rota-inexistente", { waitUntil: "domcontentloaded" });
    // O 404 passou a ser a página útil: título do cabeçalho + a rota exata que
    // o usuário digitou. O literal "404" saiu da tela, então validamos o que a
    // página realmente entrega (título i18n e o caminho pedido).
    await expect(page.getByRole("heading").first()).toBeVisible({ timeout: 8000 });
    await expect(page.locator("main code", { hasText: "/rota-inexistente" }).first()).toBeVisible();
    // No desktop a sidebar tambem expoe um link "Home" (logo); escopo no conteudo.
    const homeLink = page
      .locator("main")
      .getByRole("link", { name: /^(Home|Início)$/, exact: true });
    await expect(homeLink).toBeVisible();

    // Link real leva de volta para a home
    await homeLink.click();
    await expect(page).toHaveURL(/\/$/);
  });
});
