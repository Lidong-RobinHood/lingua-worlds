// ADR-0101 the Practice and Library tabs in the poster look (screens brief 22 Dec 2026). es is the proof (golden rule 2), ja
// the script pack (reading aids, no mid-word break), de the long words. Practice: the deck, two buttons, one "More" row that
// holds every old entry. Library: books of word topics and grammar levels, chips, a tapped word said in a sentence, one
// search over words AND grammar, the old list one row away. Axe day and night, no sideways scroll at 320 / 360 / 412 / 1240.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, openPracticeMore, tab } from './helpers';
import { seedLearned, seedMet } from './seedMet';

async function axe(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity));
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
}
const noSideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

for (const p of [
  { lang: 'es', script: false },
  { lang: 'ja', script: true },
]) {
  test(`${p.lang}: Practice opens on the deck, two buttons, and More holds every old entry`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 360, height: 740 });
    await onboard(page, { packs: [{ id: p.lang, role: 'study', level: 'beginner' }] });
    await seedMet(page, p.lang, { count: 8 });
    await tab(page, 'Journal');
    await tab(page, 'Practice');
    await expect(page.getByRole('heading', { name: 'Revise', level: 1 })).toBeVisible();
    await page.getByTestId('revise-card').waitFor();
    await expect(page.locator('.rv-dot')).toHaveCount(5);
    await expect(page.getByTestId('dont-know')).toBeVisible();
    // arriving on the deck writes no evidence: that starts with the first answer
    expect(await dump(page, `lingua-worlds:lang-${p.lang}`, 'reviewLog')).toEqual([]);
    await expect(page.locator('input:focus')).toHaveCount(0);
    // two buttons: the call (the guide's name comes from the pack, never typed here) and Listen
    await expect(page.getByTestId('practice-call')).toHaveText(/^Call \S+/);
    await expect(page.getByTestId('practice-listen')).toHaveText('Listen');
    await expect(page.getByTestId('practice-more-list')).toHaveCount(0);
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await axe(page);
    }
    // every entry of the old hub is one row of the unfolded list
    await openPracticeMore(page);
    const names = ['Read & listen', 'Save words', 'Talks', 'How do I say…?', 'Mistakes', 'By level', 'Exam', 'Quests', 'Culture'];
    for (const n of names) await expect(page.locator('#practice-more-list').getByRole('button', { name: n })).toBeVisible();
    if (p.script) await expect(page.getByTestId('practice-script')).toBeVisible();
    else await expect(page.getByTestId('practice-script')).toHaveCount(0);
    await axe(page);
    for (const w of [320, 412, 1240]) {
      await page.setViewportSize({ width: w, height: 800 });
      expect(await noSideways(page)).toBe(true);
    }
    await page.getByTestId('practice-call').click();
    await expect.poll(() => new URL(page.url()).hash).toMatch(/^#\/partner/);
  });
}

test('es: a new learner sees one friendly line and one gold button to the next lesson', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await tab(page, 'Practice');
  await expect(page.getByTestId('revise-nothing')).toContainText('first lesson');
  await page.getByTestId('revise-lesson').click();
  await expect.poll(() => new URL(page.url()).hash).toMatch(/^#\/session\/new/);
});

for (const p of [
  { lang: 'es', width: 360, probe: 'hol' },
  { lang: 'ja', width: 320, probe: 'べん' },
]) {
  test(`${p.lang}: Library is a shelf of books; a learned word is said in its sentence; one search over words and grammar`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: p.width, height: 740 });
    await onboard(page, { packs: [{ id: p.lang, role: 'study', level: 'beginner' }] });
    await seedLearned(page, p.lang, 30);
    await tab(page, 'Library');
    const shelf = page.getByTestId('shelf');
    await shelf.waitFor();
    expect(await page.getByTestId('shelf-book').count()).toBeGreaterThan(5);
    // the book with learned words is open: a real count, learned solid and the rest dashed
    await expect(page.getByTestId('shelf-count')).toHaveText(/^\d+ of \d+ learned$/);
    const learned = page.locator('[data-testid="shelf-chip"][data-learned="1"]').first();
    await learned.waitFor();
    await expect(learned).toHaveCSS('border-top-style', 'solid');
    await expect(page.locator('[data-testid="shelf-chip"][data-learned="0"]').first()).toHaveCSS('border-top-style', 'dashed');
    // a chip is a whole unit: the reading never breaks mid-word (ja) and chips are 44 px
    for (const b of await page.getByTestId('shelf-chip').evaluateAll((els) => els.slice(0, 12).map((e) => { const r = e.getBoundingClientRect(); return [r.height, r.width]; }))) expect(Math.min(...b)).toBeGreaterThanOrEqual(43.9);
    await learned.click();
    const say = page.getByTestId('shelf-say');
    await expect(say.locator('mark')).toBeVisible();
    await expect(say.getByTestId('shelf-detail')).toBeVisible();
    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      await axe(page);
    }
    // grammar has its own books, by level, with plain titles (no syllabus notation list)
    await page.getByTestId('shelf-kind-grammar').click();
    expect(await page.getByTestId('shelf-book').count()).toBeGreaterThan(1);
    await expect(page.getByTestId('shelf-book').first()).toHaveAttribute('aria-label', /^Grammar \S+, \d+ of \d+ learned$/);
    // one search over words AND grammar, whichever tab is open
    await page.getByTestId('shelf-search-btn').click();
    await page.getByTestId('shelf-search').fill(p.probe);
    await expect(page.getByTestId('shelf-hits').getByTestId('shelf-chip').first()).toBeVisible();
    await page.getByTestId('shelf-search').fill('a');
    expect(await page.getByTestId('shelf-hits').getByTestId('shelf-chip').count()).toBeGreaterThan(5);
    await page.getByTestId('shelf-search').fill('zzzqqq');
    await expect(page.getByText('Nothing fits “zzzqqq”.')).toBeVisible();
    await page.getByTestId('shelf-search-btn').click();
    // the rest of today's Library is one row away
    await page.getByTestId('shelf-levels').click();
    await page.getByTestId('library').waitFor();
    await page.getByTestId('lib-tab-words').click();
    await expect(page.getByTestId('library')).toBeVisible();
    expect(await noSideways(page)).toBe(true);
  });
}

test('es: Library fits 320, 360, 412 and 1240 px and opens fast with 4,000 words', async ({ page }) => {
  test.setTimeout(180_000);
  await page.emulateMedia({ colorScheme: 'light' });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await seedLearned(page, 'es', 20);
  for (const w of [320, 360, 412, 1240]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto('./#/library/es');
    await page.reload();
    const t0 = Date.now();
    await page.getByTestId('shelf').waitFor();
    expect(Date.now() - t0).toBeLessThan(6_000);
    expect(await noSideways(page)).toBe(true);
    // no node per word: only one book's first chips are on the page
    expect(await page.locator('[data-testid="shelf-chip"]').count()).toBeLessThanOrEqual(24);
  }
});
