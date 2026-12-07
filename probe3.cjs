const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  let ok = 0, bad = 0, last = "";
  for (let i = 0; i < 6; i++) {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("http://localhost:4173/", { waitUntil: "domcontentloaded", timeout: 30000 });
    await page.waitForTimeout(2500);
    const rootLen = await page.locator("#root").innerHTML().then(h => h.length).catch(() => -1);
    if (errors.length === 0 && rootLen > 0) { ok++; last = `OK root=${rootLen}`; } else { bad++; last = `FAIL ${errors[0] || ("root="+rootLen)}`; }
    await page.close();
  }
  console.log(`RESULT ok=${ok} bad=${bad} | ultimo: ${last}`);
  await browser.close();
})().catch(e => { console.error("FATAL:", e.message); process.exit(1); });
