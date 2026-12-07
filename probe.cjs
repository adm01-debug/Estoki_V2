const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on("pageerror", (err) => {
    console.log("PAGEERROR:", err.message);
    console.log("STACK:", (err.stack || "").split("\n").slice(0,8).join("\n"));
  });
  page.on("console", (msg) => { if (msg.type() === "error") console.log("CONSOLE-ERR:", msg.text().slice(0,200)); });
  await page.goto("http://localhost:4173/", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForTimeout(4000);
  const root = await page.locator("#root").innerText().catch(() => "<vazio/erro>");
  console.log("ROOT len:", root.length);
  await browser.close();
})().catch(e => { console.error("SCRIPT ERROR:", e.message); process.exit(1); });
