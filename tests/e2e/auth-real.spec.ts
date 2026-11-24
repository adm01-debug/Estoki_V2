import { test, expect } from "@playwright/test";

/**
 * Fluxo autenticado REAL contra o Supabase do ambiente.
 *
 * Diferente dos demais specs, N?O usa o fixture de sess?o mock
 * (`fixtures/auth.ts`, que responde todo `rest/v1/**` com `[]`): faz login de
 * verdade e valida que as consultas chegam ao PostgREST e que as RPCs de
 * picking est?o autorizadas para `authenticated`.
 *
 * Sem `E2E_USER_EMAIL`/`E2E_USER_PASSWORD` o arquivo inteiro ? ignorado, ent?o
 * o gate padr?o do CI n?o muda de comportamento.
 */
const EMAIL = process.env.E2E_USER_EMAIL ?? "";
const PASSWORD = process.env.E2E_USER_PASSWORD ?? "";
const SUPABASE_URL = process.env.VITE_SUPABASE_URL ?? "";
const ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY ?? "";

test.skip(!EMAIL || !PASSWORD, "E2E_USER_EMAIL/E2E_USER_PASSWORD n?o definidos");

test.describe("fluxo logado real (sem mocks)", () => {
  test("login, configura??es do banco e RPCs de picking autorizadas", async ({ page }) => {
    const settingsResponse = page
      .waitForResponse((r) => r.url().includes("/rest/v1/system_settings"), { timeout: 30_000 })
      .catch(() => null);

    await page.goto("/auth");
    await page.fill("#login-email", EMAIL);
    await page.fill("#login-password", PASSWORD);
    await page.locator('form button[type="submit"]').first().click();

    const loggedIn = await page
      .waitForURL((u) => !u.pathname.startsWith("/auth"), { timeout: 25_000 })
      .then(() => true)
      .catch(() => false);
    if (!loggedIn) {
      const alerts = await page
        .locator('[role="alert"], [data-sonner-toast], .text-destructive')
        .allInnerTexts()
        .catch(() => [] as string[]);
      throw new Error(
        `login nao redirecionou. url=${page.url()} mensagens=${JSON.stringify(alerts)}`
      );
    }

    // Configura??es do Sistema: rota protegida por role admin, l? system_settings.
    await page.goto("/admin/configuracoes");
    await expect(page.getByText("Configura??es do Sistema").first()).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.locator("#nome-da-unidade")).not.toHaveValue("");

    const res = await settingsResponse;
    if (res) {
      expect(res.status(), "system_settings deve responder 2xx para usu?rio logado").toBeLessThan(
        400
      );
    }

    // Picking: a rota carrega sem cair no RouteErrorBoundary.
    await page.goto("/picking");
    await expect(page.getByText("Ops! Algo deu errado")).toHaveCount(0);

    const token = await page.evaluate(() => {
      const key = Object.keys(localStorage).find(
        (k) => k.startsWith("sb-") && k.endsWith("-auth-token")
      );
      if (!key) return null;
      try {
        return (JSON.parse(localStorage.getItem(key) ?? "{}") as { access_token?: string })
          .access_token ?? null;
      } catch {
        return null;
      }
    });
    expect(token, "sess?o real deve conter access_token").not.toBeNull();

    // Erro de neg?cio (tarefa inexistente) ? esperado; erro de PERMISS?O n?o.
    const rpcs = [
      ["iniciar_tarefa_picking", { p_tarefa_id: "00000000-0000-0000-0000-000000000001" }],
      [
        "concluir_tarefa_picking",
        { p_tarefa_id: "00000000-0000-0000-0000-000000000001", p_quantidade: 1 },
      ],
    ] as const;

    for (const [fn, body] of rpcs) {
      const out = await page.evaluate(
        async ([url, anon, jwt, name, payload]) => {
          const r = await fetch(`${url}/rest/v1/rpc/${name}`, {
            method: "POST",
            headers: {
              apikey: anon,
              Authorization: `Bearer ${jwt}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          });
          return { status: r.status, body: (await r.text()).slice(0, 400) };
        },
        [SUPABASE_URL, ANON_KEY, token as string, fn, body] as const
      );
      expect(out.status, `${fn} recusou o usu?rio logado: ${out.body}`).not.toBe(401);
      expect(out.body).not.toContain("permission denied");
    }
  });
});
