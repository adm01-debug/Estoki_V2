import { test, expect } from "./fixtures/auth";

/**
 * WCAG 2.5.8 (Target Size, Minimum) no bottom nav e no FAB.
 *
 * O axe-core dos dois sweeps de a11y (`a11y-smoke`, `a11y-private`) nao cobre
 * 2.5.8 por padrao, entao o alvo de toque do nav mobile — justamente o que o
 * operador usa de luva, com o celular em uma mao — nao tinha nenhum guarda: a
 * classe `min-h-[48px] min-w-[64px]` podia sair num refactor e nada reclamava.
 *
 * Mede a caixa renderizada, nao a classe: `boundingBox()` do que o browser
 * realmente pintou. Roda so nos projetos mobile, onde o nav existe (a faixa e
 * `md:hidden`).
 */
const MINIMO_PX = 48;
const PROJETOS_MOBILE = ["Mobile Chrome", "Mobile Safari"];

// Playwright exige destructuring no 1o argumento do hook; o skip depende do projeto.
// eslint-disable-next-line no-empty-pattern
test.beforeEach(({}, testInfo) => {
  test.skip(
    !PROJETOS_MOBILE.includes(testInfo.project.name),
    `bottom nav e md:hidden — roda em ${PROJETOS_MOBILE.join(", ")}`
  );
});

test("bottom nav e FAB respeitam o alvo de toque minimo de 48px", async ({ authenticatedPage }) => {
  const page = authenticatedPage;
  await page.emulateMedia({ reducedMotion: "reduce" });

  const resp = await page.goto("/dashboard", { waitUntil: "domcontentloaded" });
  if (!resp || resp.status() >= 400) test.skip(true, "rota /dashboard indisponivel");
  await expect(page.locator(".initial-loader")).toHaveCount(0, { timeout: 15000 });

  // O app roda no idioma do navegador (o Pixel 5 do Playwright é en-US), então o
  // nav acessível chega como "Mobile navigation"; sem o fallback em inglês o teste
  // só passava em pt-BR.
  const nav = page.getByRole("navigation", {
    name: /navega(ç|c)(ã|a)o mobile|mobile navigation/i,
  });
  await expect(nav).toBeVisible();

  const botoes = nav.getByRole("button");
  const total = await botoes.count();
  expect(total).toBeGreaterThanOrEqual(5); // contextual + 4 itens + FAB

  const pequenos: string[] = [];
  for (let i = 0; i < total; i++) {
    const botao = botoes.nth(i);
    const caixa = await botao.boundingBox();
    const nome = (await botao.getAttribute("aria-label")) ?? (await botao.innerText());
    if (!caixa || caixa.height < MINIMO_PX || caixa.width < MINIMO_PX) {
      pequenos.push(`${nome.trim()}: ${caixa ? `${caixa.width}x${caixa.height}` : "sem caixa"}`);
    }
  }
  expect(pequenos, `alvos abaixo de ${MINIMO_PX}px`).toEqual([]);

  // O FAB fica no meio, sobreposto (`-mt-10`): precisa de folga horizontal para
  // o vizinho, senao o toque na borda do FAB acerta o item do nav.
  const fab = nav.getByRole("button", { name: /a(ç|c)(õ|o)es r(á|a)pidas|quick actions/i });
  const caixaFab = await fab.boundingBox();
  expect(caixaFab).not.toBeNull();

  for (let i = 0; i < total; i++) {
    const caixa = await botoes.nth(i).boundingBox();
    if (!caixa || !caixaFab || caixa.x === caixaFab.x) continue;
    const sobreposicao =
      Math.min(caixa.x + caixa.width, caixaFab.x + caixaFab.width) - Math.max(caixa.x, caixaFab.x);
    expect(sobreposicao, "FAB sobrepondo alvo vizinho").toBeLessThanOrEqual(0);
  }
});
