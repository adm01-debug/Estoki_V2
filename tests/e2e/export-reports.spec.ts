import { test, expect } from "./fixtures/auth";
import { isIgnorable, semRedeDoSupabase } from "./console-guard";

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
    await semRedeDoSupabase(page);

    const consoleErrors: string[] = [];
    // Mesmo criterio do wms-flow: a montagem sem sessao derruba promises do
    // supabase-js. So conta erro depois que a tela estabiliza.
    let coletar = false;
    const pending: Promise<void>[] = [];
    page.on("console", (msg) => {
      if (!coletar) return;
      if (msg.type() !== "error") return;
      const text = msg.text();
      // console.error com args vira "[ERROR] JSHandle@object" no Firefox;
      // resolve os args e aplica a whitelist pelo conteudo.
      if (text.includes("[object Object]") || /JSHandle@object/.test(text)) {
        pending.push(
          Promise.all(msg.args().map((a) => a.jsonValue().catch(() => undefined))).then(
            (values) => {
              const joined = values
                .map((v) =>
                  v && typeof v === "object"
                    ? `[${JSON.stringify(v).slice(0, 300)}]`
                    : String(v ?? "")
                )
                .filter(Boolean)
                .join(" ");
              if (joined && !isIgnorable(joined)) consoleErrors.push(joined);
            }
          )
        );
        return;
      }
      if (!isIgnorable(text)) consoleErrors.push(text);
    });
    page.on("pageerror", (err) => {
      if (!coletar) return;
      const text = `[pageerror] ${err.message}`;
      if (!isIgnorable(text)) consoleErrors.push(text);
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

    await page.waitForTimeout(1500);
    coletar = true;
    await page.waitForTimeout(1200);

    await Promise.all(pending);
    expect(
      consoleErrors,
      `Console errors em /admin/auditoria: ${consoleErrors.join("\n")}`
    ).toEqual([]);
  });
});
