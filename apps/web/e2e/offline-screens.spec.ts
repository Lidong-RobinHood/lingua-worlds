// Release check 22 Dec 2026 (B1): the prepared talks open without a connection even when they were never opened online, and a
// page whose file cannot be loaded leaves the tab bar and a calm line, never a blank app (ADR-0097).
import { expect, test } from '@playwright/test';
import { onboard } from './helpers';

/** false for a release built with VITE_FREE_TALK=off: "Call" then opens the situations list directly */
const FREE_TALK = process.env.VITE_FREE_TALK !== 'off';

test('a prepared talk opens offline although it was never opened online', async ({ page, context, browserName }) => {
  test.skip(browserName === 'webkit', 'Playwright WebKit cannot reload offline with a service worker (docs/known-pitfalls.md)');
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => undefined));
  await page.reload();
  await expect(page.getByTestId('journal')).toBeVisible();
  // the talk files are fetched quietly after start-up
  await expect
    .poll(() => page.evaluate(async () => (await Promise.all((await caches.keys()).filter((k) => k === 'lingua-worlds-partner').map(async (k) => (await (await caches.open(k)).keys()).map((r) => r.url)))).flat().join(' ')), { timeout: 60_000 })
    .toMatch(/PartnerList-.*Partner-|Partner-.*PartnerList-/);
  await page.waitForTimeout(3000);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('journal')).toBeVisible();
  await page.goto('./#/practice');
  await page.getByTestId('practice-call').click();
  // the call screen itself is there too (ADR-0104); the prepared talks are its row "Situations"
  if (FREE_TALK) {
    await expect(page.getByTestId('call-emergency')).toBeVisible();
    await page.getByTestId('call-situations').click();
  }
  await page.locator('[data-testid^=partner-card-]').first().click();
  await page.getByTestId('partner-start').click();
  await expect(page.getByTestId('needs-internet')).toHaveCount(0);
  await expect(page.locator('#root')).not.toBeEmpty();
});

test.describe('without the service worker', () => {
  test.use({ serviceWorkers: 'block' });
  test('a page that cannot be loaded keeps the tab bar and says so; another tab works', async ({ page }) => {
    await page.route(/assets\/PartnerList-.*\.js/, (r) => r.abort());
    await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
    await page.goto('./#/practice');
    await page.getByTestId('practice-call').click();
    if (FREE_TALK) await page.getByTestId('call-situations').click();
    await expect(page.getByTestId('needs-internet')).toBeVisible();
    await page.goto('./#/');
    await expect(page.getByTestId('journal')).toBeVisible();
    await expect(page.getByTestId('needs-internet')).toHaveCount(0);
  });
});
