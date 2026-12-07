const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errs = [];
  page.on("pageerror", (e) => {
    errs.push({ msg: e.message, stack: e.stack || "", name: e.name || "" });
  });
  page.on("console", (m) => { if (m.type() === "error") errs.push({ console: m.text().slice(0, 500) }); });
  page.on("requestfailed", (r) => errs.push({ requestfailed: r.url(), err: r.failure()?.errorText }));
  await page.goto("http://localhost:4173/", { waitUntil: "domcontentloaded" }).catch(e => errs.push({ goto: e.message }));
  await page.waitForTimeout(4000);
  console.log(JSON.stringify(errs, null, 2));
  await browser.close();
})();
