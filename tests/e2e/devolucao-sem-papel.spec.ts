import { test, expect, type Page, type Route } from "@playwright/test";
import { injectSession, concederPapel } from "./fixtures/auth";

/**
 * Recado 9975 (coordenacao, 31/12/2026): a devolucao por papel (migration
 * 20270120000000) ja esta aplicada em producao. Falta provar que, na tela, um
 * usuario sem papel recebe a recusa COM mensagem clara -- e nao uma tela em
 * branco nem um "sucesso" falso.
 *
 * O teste nao depende do banco: intercepta o PostgREST e devolve exatamente o
 * corpo de erro que a funcao public.devolucao_exige_papel levanta
 * (errcode 42501, mensagem da propria migration).
 */

const TENANT = "00000000-0000-0000-0000-0000000000aa";

const REGISTRO = {
  id: "11111111-1111-1111-1111-111111111111",
  tenant_id: TENANT,
  tipo: "devolucao",
  status: "em_transito",
  pedido: "PED-9975",
  produto: "Caneca personalizada",
  sku: "CAN-001",
  quantidade: 2,
  cliente: "Cliente da prova",
  fornecedor: null,
  motivo: "defeito",
  data_abertura: "2026-12-20T10:00:00.000Z",
  created_at: "2026-12-20T10:00:00.000Z",
  updated_at: "2026-12-20T10:00:00.000Z",
};

const RECUSA = {
  code: "42501",
  message:
    "Sem permissao para mover em devolucao (registrar exige operador, supervisor ou admin; mover exige supervisor ou admin)",
  details: null,
  hint: null,
};

test("usuario sem papel ve a recusa com mensagem clara ao receber uma devolucao", async ({
  page,
}: {
  page: Page;
}) => {
  const vistos: string[] = [];

  await injectSession(page);
  await concederPapel(page, "supervisor");

  await page.route(/\/rest\/v1\/trocas_devolucoes(\?|$)/, async (route: Route) => {
    const req = route.request();
    if (req.method() === "GET") {
      return route.fulfill({
        status: 200,
        contentType: "application/json",
        headers: { "content-range": "0-0/1" },
        body: JSON.stringify([REGISTRO]),
      });
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([]),
    });
  });

  // No WebKit (inclusive o perfil Mobile Safari) a interceptacao de rede do
  // Playwright morre em troca de documento e o POST escapa para o Supabase
  // real (401). A RPC e respondida dentro da pagina, no window.fetch: nasce
  // com cada documento e nao depende do processo do navegador.
  await page.addInitScript((recusa) => {
    const win = window as unknown as {
      __rpcMoverStatusChamada?: string[];
      __fetchRpcInstalado?: boolean;
    };
    if (win.__fetchRpcInstalado) return;
    win.__fetchRpcInstalado = true;
    win.__rpcMoverStatusChamada = [];
    const original = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const url =
        typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
      if (/\/rest\/v1\/rpc\/mover_status_devolucao/.test(url)) {
        win.__rpcMoverStatusChamada!.push(typeof init?.body === "string" ? init.body : "");
        return new Response(JSON.stringify(recusa), {
          status: 403,
          headers: { "content-type": "application/json" },
        });
      }
      return original(input as RequestInfo, init);
    };
  }, RECUSA);

  await page.goto("/trocas");
  await page.waitForLoadState("networkidle");

  // Registro esta em "Enviado": aba "Em Andamento" (a inicial e Pendentes).
  await page.getByRole("tab", { name: /em andamento/i }).click();
  await expect(page.getByText("PED-9975").first()).toBeVisible({ timeout: 10000 });
  await page.getByText("PED-9975").first().click();

  // Proximo passo do fluxo: Receber mercadoria -> abre o dialogo de recebimento
  const avancar = page
    .getByRole("button", { name: /avançar para recebido|receber mercadoria|avançar para/i })
    .first();
  await expect(avancar).toBeVisible({ timeout: 15000 });
  await avancar.click();

  // O dialogo de recebimento pede a posicao de retorno e confirma
  const confirmar = page.getByRole("button", { name: /^Confirmar$/ }).last();
  await expect(confirmar).toBeVisible({ timeout: 10000 });
  await confirmar.click();

  // A recusa chega como mensagem visivel (sem [object Object]): o hook traduz o 42501
  const erro = page.locator("[data-sonner-toast], [role='status'], [role='alert'], li").filter({
    hasText: /nao tem permissao para mover em devolucao/i,
  });
  await expect(erro.first()).toBeVisible({ timeout: 5000 });
  await expect(erro.first()).not.toContainText("[object Object]");
  console.log("[DBG-TOAST]", (await erro.first().innerText()).replace(/\s+/g, " ").trim());

  const chamadas = await page.evaluate(
    () =>
      (window as unknown as { __rpcMoverStatusChamada?: string[] }).__rpcMoverStatusChamada ?? []
  );
  expect(chamadas.length, "a RPC mover_status_devolucao foi chamada").toBeGreaterThan(0);

  // E o essencial: nada de "sucesso" falso e nada de tela em branco
  await expect(page.getByText(/Devolu[çc][ãa]o recebida/i)).toHaveCount(0);
  await expect(page.getByText("PED-9975").first()).toBeVisible();
});
