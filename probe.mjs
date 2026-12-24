import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ colorScheme: 'light', locale: 'pt-BR' });
const p = await ctx.newPage();
await p.goto('http://localhost:8080/login', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(2500);
const info = await p.evaluate(() => {
  const s = getComputedStyle(document.documentElement);
  const els = [...document.querySelectorAll('.hover\\:bg-primary\\/90')];
  return { cls: document.documentElement.className, primary: s.getPropertyValue('--primary'), pfg: s.getPropertyValue('--primary-foreground'), n: els.length,
    el: els.slice(0,4).map(e => ({ t: e.tagName, txt: (e.textContent||'').trim().slice(0,25), bg: getComputedStyle(e).backgroundColor, fg: getComputedStyle(e).color, op: getComputedStyle(e).opacity, filter: getComputedStyle(e).filter })) };
});
console.log(JSON.stringify(info, null, 1));
await b.close();
