// ADR-0090 (Fable's beginner walk-through, item 6): on the smallest phone (320 px) with the app in German, no main tab
// scrolls sideways and every tab-bar label fits its button. ES is the proof pack (golden rule 2).
import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers';

test.use({ viewport: { width: 320, height: 640 } });

const go = (page: Page, hash: string) => page.evaluate((h) => (window.location.hash = h), hash);

/** Page wider than the screen, and tab labels wider than their button (clipped). */
const overflow = (page: Page) =>
  page.evaluate(() => {
    const doc = document.documentElement;
    const tabs = Array.from(document.querySelectorAll<HTMLElement>('[data-testid="tabbar"] .tab')).filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent);
    return { page: doc.scrollWidth > doc.clientWidth + 1 ? doc.scrollWidth : 0, clippedTabs: tabs };
  });

test('320 px German: no main tab scrolls sideways and every tab label fits', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await go(page, '#/settings');
  await page.getByRole('group', { name: 'App language' }).getByRole('button', { name: 'Deutsch', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Einstellungen' })).toBeVisible();
  const tabbar = page.getByTestId('tabbar');
  for (const name of ['Tagebuch', 'Reise', 'Üben', 'Bibliothek', 'Ich']) {
    await tabbar.getByRole('button', { name, exact: true }).click();
    await page.locator('h1').first().waitFor();
    await page.waitForTimeout(400);
    expect(await overflow(page), name).toEqual({ page: 0, clippedTabs: [] });
  }
  // the Library's three sections, each one open
  await tabbar.getByRole('button', { name: 'Bibliothek', exact: true }).click();
  await page.getByTestId('shelf-levels').click(); // the shelf comes first (ADR-0101); its list is one row away
  for (const k of ['words', 'cando', 'grammar']) {
    await page.getByTestId(`lib-tab-${k}`).click();
    await page.waitForTimeout(300);
    expect(await overflow(page), k).toEqual({ page: 0, clippedTabs: [] });
  }
  // Settings (Me → Einstellungen): the weekly-goal pills wrap instead of clipping "7 Tage"
  await go(page, '#/settings');
  await expect(page.getByRole('heading', { name: 'Einstellungen' })).toBeVisible();
  expect((await overflow(page)).page, 'settings').toBe(0);
  const clipped = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('.pill, .seg-opt')).filter((b) => b.scrollWidth > b.clientWidth + 1).map((b) => b.textContent));
  expect(clipped).toEqual([]);
});
