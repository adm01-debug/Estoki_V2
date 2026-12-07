const { chromium } = require("playwright");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Runtime.enable");
  cdp.on("Runtime.exceptionThrown", (p) => {
    const d = p.exceptionDetails;
    const exc = d.exception ? d.exception.description || d.exception.value : "";
    const url = d.url || "";
    console.log("EXC URL:", url, "LINE:", d.lineNumber, "COL:", d.columnNumber);
    console.log(String(exc).slice(0, 600));
  });
  page.on("pageerror", (e) => console.log("PAGEERROR:", e.message));
  page.on("console", (m) => {
    if (m.type() === "error") {
      const loc = m.location();
      console.log("CONSOLE-ERR:", m.text().slice(0, 300), "@", loc.url, loc.lineNumber);
    }
  });
  await page.goto("http://localhost:4173/", { waitUntil: "domcontentloaded" }).catch(e => console.log("GOTO-ERR", e.message));
  await page.waitForTimeout(5000);
  await browser.close();
})();
