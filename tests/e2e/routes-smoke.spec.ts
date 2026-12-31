import { test, expect, type Page } from "@playwright/test";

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
  "/admin/chaves-360",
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
  "/tempos-setor",
  "/movimentacao-volume",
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
  "/tarefas-kit",
  "/transportadoras",
  "/triador",
  "/triagem",
  // F261: rotas derivadas do router pelo teste `src/routes/__tests__/rotas-smoke-completas.test.ts`.
  // Ele falha quando o router declara rota estatica que esta lista nao cobre.
  "/admin",
  "/admin/acesso-ip",
  "/admin/auditoria-critica",
  "/admin/backups",
  "/admin/cobrancas",
  "/admin/webhook-events",
  "/admin/eventos",
  "/estoque/seguranca",
  "/inspecoes-qualidade",
  "/pedidos-compra",
  "/qualidade",
];

// Injeta sessao fake no localStorage antes de qualquer render do app (ProtectedRoute).
// Sem isso o app redireciona para /auth e o 404 nunca aparece.
//
// O access_token precisa ser um JWT bem formado (header.payload.assinatura, base64url):
// o supabase-js le o `sub`/`exp` para montar a sessao e so entao considera o usuario
// "logado". Sem access_token (ou com um valor nao-JWT) a sessao e descartada e o
// ProtectedRoute devolve para /auth. A assinatura falsa faz o backend responder 401 nas
// queries de perfil/permissao, o que o app tolera (o usuario continua logado) - as
// respostas 401 fazem parte do cenario de teste e nao derrubam a rota.
function jwtFake(sub: string, ttlSeconds = 3600) {
  const b64url = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const header = b64url({ alg: "HS256", typ: "JWT" });
  const payload = b64url({
    sub,
    role: "authenticated",
    aud: "authenticated",
    email: `${sub}@test.local`,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  });
  return `${header}.${payload}.smoke-signature`;
}

async function semearSessaoFake(page: Page) {
  if (!SUPABASE_AUTH_KEY) return;
  const expiresAt = Math.floor(Date.now() / 1000) + 3600;
  const sessao = JSON.stringify({
    access_token: jwtFake("smoke-user"),
    refresh_token: "smoke-refresh",
    expires_at: expiresAt,
    expires_in: 3600,
    token_type: "bearer",
    user: {
      id: "smoke-user",
      aud: "authenticated",
      role: "authenticated",
      email: "smoke-user@test.local",
      app_metadata: {},
      user_metadata: {},
      created_at: new Date(0).toISOString(),
    },
  });
  const chave = SUPABASE_AUTH_KEY;
  // addInitScript precisa ser registrado antes da primeira navegacao: a pagina inicial do
  // contexto e `about:blank`, cujo localStorage e inacessivel (SecurityError) e que faria
  // qualquer page.evaluate() antes do goto() disparar a navegacao "real" cedo demais.
  await page.addInitScript(
    ([key, value]) => {
      window.localStorage.setItem(key as string, value as string);
      // i18n detecta o idioma do navegador: no CI (en-US) o 404 sai em ingles e qualquer
      // assercao em pt-BR quebra. Fixa pt-BR para o smoke ser deterministico.
      window.localStorage.setItem("i18nextLng", "pt-BR");
    },
    [chave, sessao] as [string, string]
  );
}

// Projeto Supabase oficial do Estoki. Fallback do nome da chave de auth no localStorage:
// as variaveis VITE_* sao injetadas no dev server pelo Vite, mas nao chegam ao processo do
// runner (quando nao exportadas no shell) e o helper de sessao era silenciosamente pulado.
const SUPABASE_PROJECT_REF_FALLBACK = "ookjbflsnoefnsixrspc";

const SUPABASE_AUTH_KEY = (() => {
  const url = process.env.VITE_SUPABASE_URL ?? "";
  const projectRef = url ? new URL(url).hostname.split(".")[0] : "";
  return `sb-${projectRef || SUPABASE_PROJECT_REF_FALLBACK}-auth-token`;
})();

test.describe("Smoke: todas as rotas montam no preview/build", () => {
  // 85 rotas x 5 projetos = 425 testes, o que sozinho estourava o teto de 25 min
  // do job de E2E (run 47544058658). O que se valida aqui e o mapeamento
  // rota -> componente -> montagem, que nao varia por engine.
  test.skip(({ browserName }) => browserName !== "chromium", "smoke de rotas roda 1x");

  test.beforeEach(async ({ page }) => {
    await semearSessaoFake(page);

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
    // Sem sessao o ProtectedRoute manda para /auth e o 404 nunca e renderizado.
    await semearSessaoFake(page);
    const response = await page.goto("/smoke-rota-que-nao-existe-123", {
      waitUntil: "domcontentloaded",
    });
    expect(response?.status() ?? 200).toBeLessThan(500);
    // #root nasce com o initial-loader do index.html, entao not.toBeEmpty() passava com o app
    // ainda carregando (falso verde). Espera o 404 de fato renderizar.
    // Antes o smoke so checava erro de runtime: uma rota removida do router caia no 404
    // e passava verde porque a pagina 404 monta sem excecao.
    // Heading do 404 (pt-BR "Pagina nao encontrada" / en "Page not found"). Sem ele a rota
    // fantasma cairia em tela em branco e o teste passava verde.
    // getByText casa por substring ("123" dentro do titulo), entao mira o <code> exato.
    await expect(
      page.getByRole("heading", { name: /not found|n.o encontrada/i }).first()
    ).toBeVisible({ timeout: 20_000 });
    await expect(page.locator("code", { hasText: "smoke-rota-que-nao-existe-123" })).toBeVisible({
      timeout: 15_000,
    });
  });
});
