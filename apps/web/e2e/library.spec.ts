// UI_SPEC §3.17a Library, ES proof (golden rule 2): open from the Library tab, filter A1, open a grammar point (TL example with
// lang="es-ES", honest status, practice sentences only), a B2 point outside the pilot ("not in your course yet"),
// search a word and open it, capture a word that is not in the course, axe clean in light and dark.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, tab, trackForeignRequests, openMeRows } from './helpers';

const LANG = 'es';

async function axe(page: Page, where: string) {
  // entrance animations fade cards in: measure contrast once the finite ones have finished
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity));
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'), where).toEqual([]);
}
async function axeBoth(page: Page, where: string) {
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode });
    await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
    await axe(page, `${where} ${mode}`);
  }
  await page.emulateMedia({ colorScheme: 'light' });
}

test('Library (ES): levels, grammar detail, word search and detail, capture; axe light and dark', async ({ page }) => {
  test.setTimeout(120_000);
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });

  await tab(page, 'Library');
  await expect(page.getByTestId('library')).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('data-world', LANG);
  // the tab opens on the shelf (ADR-0101); the levels and the list are one row away
  await expect(page.getByTestId('shelf')).toBeVisible();
  await page.getByTestId('shelf-levels').click();
  // level chips are the pack's own labels
  for (const l of ['A1', 'A2', 'B1', 'B2', 'C1']) await expect(page.getByTestId(`lib-level-${l}`)).toBeVisible();
  await expect(page.getByTestId('lib-levelbar')).toHaveCount(5);
  await axeBoth(page, 'library index');

  // filter A1: one level bar with real counts, every card from the pilot is "new" for a fresh learner
  await page.getByTestId('lib-level-A1').click();
  await expect(page.getByTestId('lib-level-A1')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('lib-levelbar')).toHaveCount(1);
  await expect(page.getByTestId('lib-levelbar')).toContainText('0 of');
  const card = page.getByTestId('lib-grammar-card').filter({ has: page.locator('button[aria-expanded]') }).first();
  await expect(card.getByTestId('lib-status')).toHaveAttribute('data-status', 'new');
  // expanding card shows the example inline
  await card.locator('button[aria-expanded]').click();
  await expect(card.locator('[lang="es-ES"]')).toBeVisible();
  await card.locator('.lib-card-main').click();

  const detail = page.getByTestId('lib-grammar-detail');
  await expect(detail).toBeVisible();
  await expect(detail.getByTestId('lib-example').locator('[lang="es-ES"]')).toBeVisible();
  await expect(detail.getByTestId('lib-your-status').getByTestId('lib-status')).toHaveAttribute('data-status', 'new');
  await expect(detail.getByTestId('lib-practice')).toBeVisible();
  await expect(detail.getByTestId('lib-action')).toContainText('does not count as mastery by itself');
  // practice sentences only: none of the shown sentences is a held-out context
  await expect(detail.getByTestId('lib-contexts')).toBeVisible();
  const shown = await detail.getByTestId('lib-contexts').locator('p.tl').allTextContents();
  expect(shown.length).toBeGreaterThan(0);
  expect(shown.length).toBeLessThanOrEqual(3);
  const ctx = (await dump(page, `lingua-worlds:lang-${LANG}`, 'c_contexts')) as { text: string; heldOut: boolean }[];
  const heldOut = new Set(ctx.filter((c) => c.heldOut).map((c) => c.text));
  for (const t of shown) expect(heldOut.has(t)).toBe(false);
  await axeBoth(page, 'grammar detail');

  // back keeps the A1 filter
  await page.getByRole('button', { name: /Library · español/ }).click();
  await expect(page.getByTestId('lib-level-A1')).toHaveAttribute('aria-pressed', 'true');

  // since the level fill (owner, 9 Dec 2026) a B2 point is in the course too: new, with its own sentences
  // ("not in your course yet" is still checked below with a word outside the course)
  await page.getByTestId('lib-level-B2').click();
  const b2 = page.getByTestId('lib-grammar-card').first();
  await expect(b2.getByTestId('lib-status')).toHaveAttribute('data-status', 'new');
  await b2.locator('.lib-card-main').click();
  await expect(page.getByTestId('lib-your-status')).not.toContainText('Not in your course yet');
  await page.getByRole('button', { name: /Library · español/ }).click();

  // vocabulary: search a course word, open it
  await page.getByTestId('lib-tab-words').click();
  // levels with no words in this pack are left out of the level list (ES has none at B1–C1 by design)
  await page.goto('./#/library/es?tab=words');
  await expect(page.getByTestId('lib-levelbar').first()).toBeVisible();
  for (const t of await page.getByTestId('lib-levelbar').allTextContents()) expect(t).not.toMatch(/(^|\D)0 words/);
  await page.getByTestId('lib-search').fill('abuela');
  const word = page.getByTestId('lib-word-card').filter({ hasText: 'abuela' }).first();
  await expect(word).toBeVisible();
  await expect(word.locator('[lang="es-ES"]').first()).toHaveText('abuela');
  await axeBoth(page, 'words search');
  await word.locator('.lib-card-main').click();
  const wd = page.getByTestId('lib-word-detail');
  await expect(wd.locator('h2[lang="es-ES"]')).toHaveText('abuela');
  await expect(wd.getByTestId('lib-status').first()).toHaveAttribute('data-status', 'new');
  await expect(wd.getByTestId('lib-contexts').locator('[lang="es-ES"]').first()).toBeVisible();
  await axeBoth(page, 'word detail');

  // a word outside the course can be captured to the inbox (no unit, no evidence)
  await page.getByRole('button', { name: /Library · español/ }).click();
  await page.getByTestId('lib-search').fill('bailar');
  await page.getByTestId('lib-word-card').filter({ hasText: 'bailar' }).first().locator('.lib-card-main').click();
  await expect(page.getByTestId('lib-status').first()).toHaveAttribute('data-status', 'not-in-course');
  await page.getByTestId('lib-capture').click();
  await expect(page.getByTestId('lib-action')).toContainText('Added to your capture inbox.');
  const caps = (await dump(page, `lingua-worlds:lang-${LANG}`, 'captures')) as { text: string; source: string; status: string }[];
  expect(caps.map((c) => [c.text, c.source, c.status])).toEqual([['bailar', 'manual', 'inbox']]);
  expect(await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')).toEqual([]);

  // "How we track this" explains the honest rule
  await page.getByRole('button', { name: /Library · español/ }).click();
  await page.getByTestId('lib-how').locator('summary').click();
  await expect(page.getByTestId('lib-how')).toContainText('at least 7 days apart');
  expect(foreign).toEqual([]);
});

test('Library is reachable from Me through the tab bar', async ({ page }) => {
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await page.goto('./#/progress');
  await openMeRows(page);
  await tab(page, 'Library');
  await expect(page.getByTestId('library')).toBeVisible();
});
