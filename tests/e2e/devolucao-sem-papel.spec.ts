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

  await page.route(/\/rest\/v1\/rpc\/mover_status_devolucao/, async (route: Route) => {
    vistos.push(route.request().postData() ?? "");
    return route.fulfill({
      status: 403,
      contentType: "application/json",
      body: JSON.stringify(RECUSA),
    });
  });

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

  // A recusa chega como mensagem visivel (sem [object Object]): o hook traduz o 42501.
  // Esperar a RPC (e nao o toast) e o que fecha a corrida do Mobile Safari/webkit:
  // o toque no "Confirmar" so AGENDA o fetch. Antes, `vistos.length` era conferido
  // logo apos os 5s do toast; quando o webkit mobile atrasava o envio, o toast
  // aparecia por ja estar na tela e a RPC chegava depois do assert -- falha sem
  // defeito no codigo (main vermelha em 9162833, execucao 53054615995).
  await expect
    .poll(() => vistos.length, {
      message: "a RPC mover_status_devolucao foi chamada",
      timeout: 15000,
    })
    .toBeGreaterThan(0);

  const erro = page.locator("[data-sonner-toast], [role='status'], [role='alert'], li").filter({
    hasText: /nao tem permissao para mover em devolucao/i,
  });
  await expect(erro.first()).toBeVisible({ timeout: 5000 });
  await expect(erro.first()).not.toContainText("[object Object]");
  console.log("[DBG-TOAST]", (await erro.first().innerText()).replace(/\s+/g, " ").trim());

  // E o essencial: nada de "sucesso" falso e nada de tela em branco
  await expect(page.getByText(/Devolu[çc][ãa]o recebida/i)).toHaveCount(0);
  await expect(page.getByText("PED-9975").first()).toBeVisible();
});
