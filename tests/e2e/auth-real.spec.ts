import { test, expect } from "@playwright/test";

/**
 * Fluxo autenticado REAL contra o Supabase do ambiente.
 *
 * Diferente dos demais specs, NÃO usa o fixture de sessão mock
 * (`fixtures/auth.ts`, que responde todo `rest/v1/**` com `[]`): faz login de
 * verdade e valida, com o JWT real, que as consultas chegam ao PostgREST e que
 * as RPCs de picking estão autorizadas para `authenticated`.
 *
 * Sem `E2E_USER_EMAIL`/`E2E_USER_PASSWORD` o arquivo inteiro é ignorado, então o
 * gate padrão do CI não muda de comportamento.
 */
const EMAIL = process.env.E2E_USER_EMAIL ?? "";
const PASSWORD = process.env.E2E_USER_PASSWORD ?? "";
const SUPABASE_URL = process.env.VITE_SUPABASE_URL ?? "";
const ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY ?? "";

test.skip(!EMAIL || !PASSWORD, "E2E_USER_EMAIL/E2E_USER_PASSWORD não definidos");

// Repo público: trace, vídeo e screenshot de uma falha subiriam como artefato com a
// senha de teste, o token da sessão e dados de produção.
test.use({ trace: "off", screenshot: "off", video: "off" });

test.describe("fluxo logado real (sem mocks)", () => {
  test("login, sessão real e RPCs de picking autorizadas", async ({ page, request }) => {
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
        `login não redirecionou. url=${page.url()} mensagens=${JSON.stringify(alerts)}`
      );
    }

    const token = await page.evaluate(() => {
      const key = Object.keys(localStorage).find(
        (k) => k.startsWith("sb-") && k.endsWith("-auth-token")
      );
      if (!key) return null;
      try {
        return (
          (JSON.parse(localStorage.getItem(key) ?? "{}") as { access_token?: string })
            .access_token ?? null
        );
      } catch {
        return null;
      }
    });
    expect(token, "sessão real deve conter access_token").not.toBeNull();

    // system_settings: leitura autenticada passa pelo RLS do tenant.
    // As chamadas usam a API de request (fora do navegador): um fetch dentro da
    // pagina logo apos o login e abortado pela navegacao e vira "Failed to fetch".
    const settings = await request.get(`${SUPABASE_URL}/rest/v1/system_settings?select=*&limit=1`, {
      headers: { apikey: ANON_KEY, Authorization: `Bearer ${token}` },
    });
    const settingsBody = (await settings.text()).slice(0, 200);
    expect(
      settings.status(),
      `system_settings recusou o usuário logado: ${settingsBody}`
    ).toBeLessThan(400);

    // Erro de negócio (tarefa inexistente) é esperado; erro de PERMISSÃO não.
    const rpcs = [
      ["iniciar_tarefa_picking", { p_tarefa_id: "00000000-0000-0000-0000-000000000001" }],
      [
        "concluir_tarefa_picking",
        { p_tarefa_id: "00000000-0000-0000-0000-000000000001", p_quantidade: 1 },
      ],
    ] as const;

    for (const [fn, payload] of rpcs) {
      const res = await request.post(`${SUPABASE_URL}/rest/v1/rpc/${fn}`, {
        headers: {
          apikey: ANON_KEY,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        data: payload,
      });
      const out = { status: res.status(), body: (await res.text()).slice(0, 400) };
      expect(out.status, `${fn} recusou o usuário logado: ${out.body}`).not.toBe(401);
      expect(out.body, `${fn} devolveu erro de permissão: ${out.body}`).not.toContain(
        "permission denied"
      );
    }

    // Edges com sessao obrigatoria (`_shared/auth.ts`): o JWT real tem de
    // continuar passando — sem isso a guarda viraria regressao nas telas que
    // as chamam (Painel, Relatorios, Simulacao).
    for (const fn of ["abc-analysis", "calculate-kpis"]) {
      const res = await request.post(`${SUPABASE_URL}/functions/v1/${fn}`, {
        headers: {
          apikey: ANON_KEY,
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        data: {},
      });
      const out = { status: res.status(), body: (await res.text()).slice(0, 200) };
      expect(out.status, `${fn} recusou o usuário logado: ${out.body}`).toBeLessThan(400);
    }

    // Configurações: a tela abre com sessão real, sem estado de erro.
    await page.goto("/configuracoes");
    await expect(page.getByText("Ops! Algo deu errado")).toHaveCount(0);
    await expect(page.getByText("Configurações").first()).toBeVisible();

    // Picking: a rota carrega sem cair no RouteErrorBoundary E a consulta da
    // lista responde de fato — ou existe tarefa pendente com "Iniciar", ou o
    // vazio explícito aparece. Skeleton eterno, erro de RLS ou lista em branco
    // por falta de permissão não passam daqui.
    await page.goto("/picking");
    await expect(page.getByText("Ops! Algo deu errado")).toHaveCount(0);
    await expect(
      page
        .getByRole("button", { name: /^Iniciar/ })
        .first()
        .or(page.getByText("Nenhuma tarefa de picking pendente."))
    ).toBeVisible({ timeout: 25_000 });
  });

  test("edge com sessao obrigatoria recusa a chave publica sem login", async ({ request }) => {
    // A chave publica esta no bundle do site: se ela sozinha executar a funcao,
    // qualquer visitante consome IA, envia e-mail e le estoque com service role.
    for (const fn of ["abc-analysis", "calculate-kpis"]) {
      const r = await request.post(`${SUPABASE_URL}/functions/v1/${fn}`, {
        headers: { apikey: ANON_KEY, Authorization: `Bearer ${ANON_KEY}` },
        data: {},
      });
      expect(r.status(), `${fn} aceitou chamada sem sessão`).toBe(401);
    }
  });
});

test("telas ligadas na auditoria de órfãos funcionam com sessão real", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/auth");
  await page.fill("#login-email", EMAIL);
  await page.fill("#login-password", PASSWORD);
  await page.locator('form button[type="submit"]').first().click();
  await page.waitForURL((u) => !u.pathname.startsWith("/auth"), { timeout: 25_000 });

  // Somente leitura: qualquer escrita REST disparada pela navegação é abortada.
  await page.route(/\/rest\/v1\/(?!rpc\/)/, (route) => {
    const metodo = route.request().method();
    if (["GET", "HEAD", "OPTIONS"].includes(metodo)) return route.continue();
    console.log(`PROVA escrita-abortada ${metodo} ${new URL(route.request().url()).pathname}`);
    return route.abort();
  });

  // Só tabela, status e contagem vão para o log; nunca o conteúdo das linhas.
  const vistas = new Map<string, { status: number; linhas: unknown[] }>();
  page.on("response", async (res) => {
    const caminho = new URL(res.url()).pathname;
    if (!caminho.startsWith("/rest/v1/") || res.request().method() === "OPTIONS") return;
    const tabela = caminho.slice("/rest/v1/".length);
    const corpo: unknown = await res.json().catch(() => null);
    const linhas = Array.isArray(corpo) ? corpo : [];
    vistas.set(tabela, { status: res.status(), linhas });
    console.log(`PROVA rest ${tabela} status=${res.status()} linhas=${linhas.length}`);
  });

  await page.goto("/gamificacao");
  await expect
    .poll(() => vistas.has("conquistas_definicoes") && vistas.has("conquistas_usuarios"), {
      timeout: 25_000,
    })
    .toBe(true);
  const aviso = await page
    .getByText(/Nova Conquista/)
    .first()
    .waitFor({ timeout: 6_000 })
    .then(
      () => true,
      () => false
    );
  console.log(`PROVA gamificacao aviso-de-conquista=${aviso}`);

  const filiaisAtivas = (vistas.get("armazens")?.linhas ?? []).filter(
    (a) => (a as { ativo?: boolean }).ativo
  ).length;
  const filial = page.getByRole("combobox", { name: "Filial em uso" });
  const unidade = page.getByRole("combobox", { name: "Unidade em uso" });
  console.log(
    `PROVA header filiais-ativas=${filiaisAtivas} seletor-filial=${await filial.isVisible()} seletor-unidade=${await unidade.isVisible()}`
  );
  expect(await filial.isVisible()).toBe(filiaisAtivas >= 2);
  if (filiaisAtivas >= 2) {
    await filial.click();
    await expect(page.getByRole("option")).toHaveCount(filiaisAtivas);
    await page.keyboard.press("Escape");
  }

  await page.goto("/inventory/movements");
  const nova = page.getByRole("button", { name: "Nova movimentação" });
  await expect
    .poll(async () => page.url().includes("/unauthorized") || (await nova.isVisible()), {
      timeout: 25_000,
    })
    .toBe(true);
  if (page.url().includes("/unauthorized")) {
    console.log("PROVA movimentacao usuario-sem-papel redirecionou=/unauthorized");
  } else {
    await nova.click();
    const dialogo = page.getByRole("dialog");
    await expect(dialogo.getByText("Tipo de Movimento:")).toBeVisible();
    await expect(dialogo.getByText(/DETALHES/)).toBeVisible();
    await dialogo.getByText("Remanejamento").click();
    await expect(dialogo.getByLabel("Localização Origem")).toBeVisible();
    await dialogo.getByRole("button", { name: "Cancelar" }).click();
    await expect(dialogo).toBeHidden();
    console.log("PROVA movimentacao dialogo=ok origem-no-remanejamento=ok");
  }

  await page.goto("/auth/reset-password");
  await page.fill("#password", "abc");
  await expect(page.locator("#password-forca")).not.toBeEmpty();
  console.log("PROVA reset-password medidor-de-forca=ok");

  const recusadas = [...vistas]
    .filter(([, v]) => v.status === 401 || v.status === 403)
    .map(([tabela, v]) => `${tabela}:${v.status}`);
  expect(recusadas).toEqual([]);
  for (const tabela of ["conquistas_definicoes", "conquistas_usuarios", "armazens"]) {
    expect(vistas.get(tabela)?.status, tabela).toBe(200);
  }
});
