import { chromium } from 'playwright';
const b = await chromium.launch();
const ctx = await b.newContext({ colorScheme: 'dark', locale: 'pt-BR' });
const p = await ctx.newPage();
await p.goto('http://localhost:8080/login', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(3000);
const info = await p.evaluate(() => {
  const s = getComputedStyle(document.documentElement);
  const els = [...document.querySelectorAll('.hover\\:bg-primary\\/90')];
  return { cls: document.documentElement.className, primary: s.getPropertyValue('--primary'), pfg: s.getPropertyValue('--primary-foreground'),
    el: els.map(e => ({ txt:(e.textContent||'').trim().slice(0,20), bg: getComputedStyle(e).backgroundColor, fg: getComputedStyle(e).color, ov: getComputedStyle(e).color, parentOp: getComputedStyle(e.parentElement).opacity })) };
});
console.log(JSON.stringify(info, null, 1));
await b.close();
