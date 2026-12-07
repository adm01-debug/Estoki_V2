const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  let pageErrors = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => { if (msg.type() === "error") pageErrors.push("console: " + msg.text().slice(0,150)); });
  await page.goto(process.argv[2] || "http://localhost:4173/", { waitUntil: "networkidle", timeout: 45000 });
  await page.waitForTimeout(3000);
  const rootLen = await page.locator("#root").innerHTML().then(h => h.length).catch(() => -1);
  console.log("URL:", process.argv[2]);
  console.log("ROOT HTML len:", rootLen);
  console.log(pageErrors.length ? "ERRORS:\n" + pageErrors.slice(0,6).join("\n") : "SEM pageerror");
  await browser.close();
})().catch(e => { console.error("PROBE FATAL:", e.message); process.exit(1); });
