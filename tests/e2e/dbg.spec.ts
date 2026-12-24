import { test } from "@playwright/test";
import { test as authenticatedTest } from "./fixtures/auth";
import AxeBuilder from "@axe-core/playwright";

authenticatedTest("dbg", async ({ authenticatedPage }) => {
  const page = authenticatedPage;
  await page.goto("/triagem", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1500);
  const t = await page.evaluate(() => ({ cls: document.documentElement.className, ls: localStorage.getItem("theme") }));
  console.log("THEME", JSON.stringify(t));
  const r = await new AxeBuilder({ page }).withTags(["wcag2a","wcag2aa","wcag21a","wcag21aa"]).analyze();
  for (const v of r.violations.filter(v => v.impact==="critical"||v.impact==="serious")) {
    for (const n of v.nodes) {
      console.log("NODE", JSON.stringify({ target: n.target, html: n.html.slice(0,900), any: n.any.map(a=>a.message), all: n.all.map(a=>a.message) }));
    }
  }
});
