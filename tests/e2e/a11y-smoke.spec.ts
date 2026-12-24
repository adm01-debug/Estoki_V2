import { test, expect } from "@playwright/test";
import { test as authenticatedTest } from "./fixtures/auth";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Smoke a11y sweep — roda axe-core nas rotas públicas estáveis.
 * Falha em qualquer violação com impacto 'critical' ou 'serious'.
 *
 * Escopo: rotas públicas. `/auth/login` voltou a ser auditada depois do
 * ajuste de contraste da E-170: os textos do painel escuro usavam
 * `text-sidebar-foreground/30..50` (2.21–4.05:1 sobre #0d1016) e agora usam
 * `/70..80` (>= 6.8:1); o amber de marca ganhou o token `primary-bright`
 * para superfícies escuras. `text-primary` no tema claro foi escurecido
 * para 24 90% 37% (#b84f0a), que fecha 5.03:1 sobre branco.
 *
 * Aguardamos as animações (framer-motion) e o React terminar de hidratar
 * antes de rodar o axe, para não gerar falsos positivos de color-contrast
 * em estados `opacity: 0`.
 */

/**
 * F311 — o axe mede a cor computada no instante da varredura. `AppLayout`
 * envolve toda a pagina em `PageTransition` (fade de 0.3s) e varias paginas
 * aninham a sua propria transicao, entao durante a entrada do conteudo o
 * primario e o texto estao misturados com o fundo e o contraste calculado
 * varia a cada execucao (chegou a acusar 1.89:1 num botao que fecha 5.73:1
 * em repouso). Esperar um tempo fixo nao resolve: o valor lido depende do
 * frame em que o axe roda. Aqui esperamos todas as animacoes e transicoes
 * encerrarem antes de auditar.
 */
/**
 * F311 — o axe mede a cor computada no instante da varredura. `AppLayout`
 * envolve toda a pagina em `PageTransition` (fade de 0.3s do framer-motion) e
 * varias paginas aninham a sua propria transicao, entao durante a entrada do
 * conteudo o primario e o texto aparecem misturados ao fundo e o contraste
 * lido varia a cada execucao (chegou a acusar 1.89:1 num botao que fecha
 * 5.73:1 em repouso). `getAnimations()` nao resolve: o framer-motion anima no
 * compositor e a animacao nao aparece na lista.
 *
 * A saida e `prefers-reduced-motion`, que o proprio framer-motion respeita e
 * que o sistema ja honra para quem tem sensibilidade a movimento. Com ela as
 * paginas montam no estado final e o contraste e o de repouso — o mesmo que o
 * usuario ve.
 */
async function auditar(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  return new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
}

const PUBLIC_ROUTES = ["/", "/auth", "/auth/login"];

/**
 * F311 - o gate cobria so 3 rotas publicas de 93. A autenticacao e mockada
 * pela fixture (mesma sessao usada pelo routes-smoke), entao a varredura
 * alcanca o miolo do sistema: e ali que ficam tabelas, dialogs e formularios,
 * onde vivem os problemas de rotulo e de contraste.
 *
 * So entram rotas sem parametro obrigatorio: rota de detalhe (/triagem/:id)
 * sem id cai no error boundary e geraria falso positivo.
 */
const PRIVATE_ROUTES = [
  "/estoque",
  "/produtos",
  "/lotes",
  "/posicoes",
  "/picking",
  "/recebimento",
  "/triagem",
  "/romaneios",
  "/trocas",
  "/relatorios",
  "/kpis-operacionais",
  "/admin/usuarios",
  "/admin/roles",
];

/** Log de uma linha por violacao, com o HTML do no — sem isso o CI so diz "falhou". */
function descrever(blocking: { id: string; impact?: string | null; nodes: { html: string }[] }[]) {
  return blocking
    .map(
      (v) =>
        `${v.id} (${v.impact}) x${v.nodes.length}: ${(v.nodes[0] as { target?: unknown[] })?.target?.join(" ")} | ${(v.nodes[0] as { failureSummary?: string })?.failureSummary?.replace(/\n/g, " ").slice(0, 500)}`
    )
    .join(" || ");
}

for (const route of PUBLIC_ROUTES) {
  test(`a11y: ${route} has no critical/serious violations`, async ({ page }) => {
    const resp = await page.goto(route, { waitUntil: "domcontentloaded" });
    if (!resp || resp.status() >= 400) test.skip(true, `route ${route} not available`);

    // Deixa suspenses resolverem antes da auditoria
    await page.waitForTimeout(800);

    const results = await auditar(page);

    const blocking = results.violations.filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    );

    if (blocking.length) {
      console.log(`A11y violations em ${route}: ${descrever(blocking)}`);
    }
    expect(blocking, `Blocking a11y issues on ${route}`).toEqual([]);
  });
}

for (const route of PRIVATE_ROUTES) {
  authenticatedTest(
    `a11y: ${route} (autenticado) sem violacoes critical/serious`,
    async ({ authenticatedPage }) => {
      const page = authenticatedPage;
      const resp = await page.goto(route, { waitUntil: "domcontentloaded" });
      if (!resp || resp.status() >= 400) test.skip(true, `route ${route} not available`);

      // Mesmo motivo do loop publico: suspense em opacity 0 produziria falso
      // positivo de color-contrast se o axe rodar antes do conteudo montar.
      await page.waitForTimeout(800);

      const results = await auditar(page);

      const blocking = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );

      if (blocking.length) {
        console.log(`A11y violations em ${route}: ${descrever(blocking)}`);
      }
      expect(blocking, `Blocking a11y issues on ${route}`).toEqual([]);
    }
  );
}

/**
 * E-173 — o skip link precisa ser o primeiro elemento focável e mover o foco
 * para o `<main tabIndex={-1}>`; sem o tabIndex o hash muda mas o foco fica no
 * `<body>` (quem usa teclado/leitor de tela continua no começo da página).
 */
authenticatedTest("a11y: skip link foca o conteúdo principal", async ({ authenticatedPage }) => {
  const page = authenticatedPage;
  await page.goto("/", { waitUntil: "domcontentloaded" });

  const skipLink = page.getByRole("link", {
    name: /^(Pular para conteúdo principal|Skip to main content)$/,
  });
  // O layout monta depois da sessão mock. Tabular antes disso deixa o foco no
  // <body> e o primeiro Tab se perde (falha intermitente em webkit/Mobile
  // Safari no CI): esperar o link existir antes de tabular torna o teste
  // determinístico.
  await expect(skipLink).toBeVisible({ timeout: 10_000 });

  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});
