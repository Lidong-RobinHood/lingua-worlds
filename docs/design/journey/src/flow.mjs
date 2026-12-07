import { createRequire } from 'node:module';
const require = createRequire('/home/user/lingua-worlds/package.json');
let pw; try { pw = require('@playwright/test'); } catch { pw = require('playwright'); }
const b = await pw.chromium.launch();
for (const v of 'abc') for (const lang of ['ja', 'fr', 'es']) {
  const p = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/lingua-worlds/docs/design/journey/variant-' + v + '.html');
  await p.click('[data-act="lang:' + lang + '"]');
  await p.click('.primary'); await p.click('.primary');
  await p.click('[data-act="pick:1"]'); await p.click('[data-act=check]'); const fb1 = await p.textContent('.fb'); await p.click('[data-act=next]');
  await p.click('[data-act=rec]'); await p.click('[data-act=recstop]'); await p.click('[data-act=next]');
  await p.click('[data-act^=fill]'); await p.click('[data-act=checkread]'); const fb2 = await p.textContent('.fb'); await p.click('[data-act=next]');
  await p.click('[data-act=next]');
  await p.click('[data-act=pieces]'); for (let i = 0; i < 4; i++) await p.locator('.pieces button').nth(i).click();
  await p.click('[data-act=checkwrite]'); const fb3 = await p.textContent('.fb'); await p.click('[data-act=stamp]'); await p.click('[data-act=finish]');
  const small = await p.evaluate(() => [...document.querySelectorAll('button,summary,input[type=text],textarea')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.height < 43.5 || r.width < 43.5); }).map(e => e.className + ':' + e.textContent.slice(0, 15)));
  console.log(v, lang, fb1.slice(0, 7), '|', fb2.slice(0, 6), '|', fb3.slice(0, 6), '| stamps', await p.locator('.stamp').count(), errs.length ? errs : '', small.length ? ('small:' + small.join(',')) : '');
  await p.close();
}
await b.close();
