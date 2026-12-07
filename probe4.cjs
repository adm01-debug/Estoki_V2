const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on("pageerror", (e) => console.log("PAGEERROR:", e.message, "| stack:", (e.stack||"").split("\n")[1] || e.stack));
  page.on("requestfailed", (r) => console.log("REQFAIL:", r.url(), r.failure() && r.failure().errorText));
  page.on("console", (msg) => { if (msg.type() === "error") console.log("CONSOLE-ERR:", msg.text().slice(0, 300)); });
  const resp = await page.goto("http://localhost:4173/", { waitUntil: "domcontentloaded", timeout: 30000 }).catch(e => console.log("GOTO:", e.message));
  await page.waitForTimeout(3000);
  // lista módulos carregados
  const mods = await page.evaluate(() => {
    // @ts-ignore
    const perf = window.performance.getEntriesByType("resource").map(r => r.name).filter(n => n.includes("/assets/"));
    return perf.slice(0, 40);
  });
  console.log("MODULOS:"); mods.forEach(m => console.log(" ", m.split("/").pop()));
  await browser.close();
})().catch(e => { console.error("FATAL:", e.message); process.exit(1); });
