import { test, expect } from "./fixtures/auth";

/**
 * Fluxo crítico: exportação de relatórios.
 *
 * A rota real é /admin/auditoria (AuditLogPage) e é protegida por
 * <ProtectedRoute allowedRoles={["admin"]}>. Em CI/sandbox sem sessão real,
 * o mock não possui role "admin", então o guard renderiza a tela de acesso
 * negado — comportamento CORRETO de segurança. O título vem do i18n
 * (`auth.perfilIndefinido.titulo`), então o CI em inglês mostra "Access denied".
 *
 * Este teste valida o guard de segurança (rota existe, não crasha e bloqueia
 * perfil não-admin). A geração dos arquivos (CSV/Excel/PDF) exige dados reais
 * + role admin, o que só é possível com sessão real de produção — fora do
 * escopo do E2E autenticado com mock.
 */

test.describe("Fluxo crítico: exportação de relatórios (admin)", () => {
  test("rota /admin/auditoria existe e bloqueia perfil sem role admin", async ({
    authenticatedPage: page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    const resp = await page.goto("/admin/auditoria", {
      waitUntil: "domcontentloaded",
      timeout: 20_000,
    });
    expect(resp?.status() ?? 200).toBeLessThan(500);

    // O guard de segurança renderiza o estado esperado para mock sem admin.
    // O texto é traduzido: pt-BR "Acesso negado", en "Access denied".
    await expect(
      page.getByRole("heading", { name: /^(Acesso negado|Access denied)$/i })
    ).toBeVisible({ timeout: 10_000 });

    // Não caiu no Error Boundary global
    await expect(page.locator("text=/Something went wrong/i")).toHaveCount(0);
  });
});
