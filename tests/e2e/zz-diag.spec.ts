import { test, expect } from "@playwright/test";
import { injectSession } from "./fixtures/auth";
test("DIAG: onde a sessao falsa cai", async ({ page }) => {
  const vistos: string[] = [];
  page.on("framenavigated", (f) => { if (f === page.mainFrame()) vistos.push(f.url()); });
  await injectSession(page);
  await page.goto("/inventory");
  await page.waitForTimeout(1500);
  const chaves = await page.evaluate(() => Object.keys(window.localStorage));
  console.log("URL_FINAL=" + page.url());
  console.log("LOGIN_EMAIL=" + (await page.locator("#login-email").count()));
  console.log("CHAVES=" + JSON.stringify(chaves));
  console.log("NAVEGACOES=" + JSON.stringify(vistos));
});
