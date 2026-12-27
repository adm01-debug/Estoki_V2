import { expect } from "@playwright/test";
import { test, trilhaDeNavegacao } from "./fixtures/auth";
import { isIgnorable, semRedeDoSupabase } from "./console-guard";

/**
 * Smoke E2E do fluxo operacional crítico do WMS.
 *
 * Escopo: navegação e renderização dos módulos de recebimento → triagem →
 * estoque → picking → romaneio → expedição → kanban. Valida que as rotas
 * carregam sob sessão autenticada (mock) e que a UI não crasha (sem crash de
 * React, sem mensagens de erro no nível error com origem no app).
 *
 * Este teste NÃO cria dados — foco em regressão de renderização e roteamento.
 * Com sessão mock, páginas que consultam o Supabase renderizam o estado de
 * erro próprio da página (ex.: "Erro ao carregar triagem", "Algo deu errado")
 * — ambos são estados INTENCIONAIS da UI e não configuram falha do teste.
 * Requisições 401/PGRST301 do painel Supabase e falha do WebSocket do realtime
 * são esperadas sem sessão/anon key real — não configuram falha.
 */

const WMS_ROUTES = [
  { path: "/recebimento", label: "recebimento" },
  { path: "/triagem", label: "triagem" },
  { path: "/estoque", label: "estoque" },
  { path: "/picking", label: "picking" },
  { path: "/romaneios", label: "romaneios" },
  { path: "/kanban", label: "kanban|pipeline" },
] as const;

for (const route of WMS_ROUTES) {
  test(`WMS: rota ${route.path} renderiza sem crash`, async ({ authenticatedPage: page }) => {
    // Sem sessao real, toda chamada ao Supabase sai com a anon key falsa do
    // bundle. O Firefox nao trata isso como `Failed to load resource`: o
    // preflight CORS cai como `Cross-Origin Request Blocked`, que nao tem
    // mensagem estavel para ignorar. O teste mede renderizacao e roteamento,
    // nao rede -- por isso a rede do Supabase e respondida localmente.
    await semRedeDoSupabase(page);


    const consoleErrors: string[] = [];
    const pending: Promise<void>[] = [];
    // A rede do Supabase respondida localmente ainda faz o supabase-js
    // rejeitar durante a montagem (sem sessao, sem realtime). O teste mede o
    // que a PAGINA faz depois de montada: antes de `coletar=true`, console
    // nao conta. Depois, qualquer erro e falha.
    let coletar = false;
    page.on("console", (msg) => {
      if (!coletar) return;
      if (msg.type() !== "error") return;
      const text = msg.text();
      // console.error com args vira "[ERROR] JSHandle@object" no text() do
      // Firefox; resolve os args para extrair o texto real e aplicar a
      // whitelist por conteúdo (não pelo wrapper).
      if (text.includes("[object Object]") || /JSHandle@object/.test(text)) {
        pending.push(
          Promise.all(msg.args().map((a) => a.jsonValue().catch(() => undefined))).then(
            (values) => {
              const joined = values
                .map((v) =>
                  v && typeof v === "object"
                    ? `[${Object.keys(v).length ? JSON.stringify(v).slice(0, 300) : String(v)}]`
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

    await page.goto(route.path, { waitUntil: "domcontentloaded", timeout: 20_000 });

    // Root montou (Suspense do lazy resolveu ou apresentou estado de erro próprio)
    await expect(page.locator("#root")).not.toBeEmpty({ timeout: 15_000 });

    // NÃO caiu no Error Boundary global
    const boundary = page.locator("text=/Algo deu errado|Something went wrong/i").first();
    await expect(boundary).toHaveCount(0, { timeout: 5_000 });

    // NÃO caiu na página 404
    const notFound = page.locator("text=/Página não encontrada|Page not found/i").first();
    await expect(notFound).toHaveCount(0);

    // Espera a rede/queries da montagem drenarem antes de passar a exigir silencio.
    await page.waitForTimeout(1500);
    coletar = true;
    await page.waitForTimeout(1200);

    await Promise.all(pending);
    expect(consoleErrors, `Console errors em ${route.path}: ${consoleErrors.join("\n")}`).toEqual(
      []
    );
  });
}

test("WMS: fluxo picking → expedição (navegação sequencial)", async ({
  authenticatedPage: page,
}) => {
  // Mesmo motivo do smoke acima: sem rede real, sem preflight CORS bloqueado.
  await semRedeDoSupabase(page);


  await page.goto("/picking", { waitUntil: "domcontentloaded", timeout: 20_000 });
  // O título do Header fica oculto em viewports pequenas (hidden sm:block);
  // o breadcrumb é o shell estável e visível em todas as viewports.
  const bc = trilhaDeNavegacao(page);
  await expect(bc).toBeVisible({ timeout: 15_000 });
  await expect(bc.getByText("Picking", { exact: true })).toBeVisible();

  // F346: /expedicao foi consolidada em /romaneios (tela unica).
  await page.goto("/romaneios", { waitUntil: "domcontentloaded", timeout: 20_000 });
  const bc2 = trilhaDeNavegacao(page);
  await expect(bc2).toBeVisible({ timeout: 15_000 });
  await expect(bc2.getByText("Romaneios", { exact: true })).toBeVisible();

  // Volta pela navegação do browser — valida transições
  await page.goBack({ waitUntil: "domcontentloaded" });
  await expect(page).toHaveURL(/picking/);
});
