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

// Owner review of 22 Dec 2026 against the preview (approved-four.png)
for (const p of [
  { lang: 'es', w: 360 },
  { lang: 'ja', w: 320 },
]) {
  test(`${p.lang}: Library books are tall enough for their names, the open one steps forward, three rows of chips show above the tab bar`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: p.w, height: p.w === 320 ? 640 : 740 });
    await onboard(page, { packs: [{ id: p.lang, role: 'study', level: 'beginner' }] });
    await seedLearned(page, p.lang, 12);
    await tab(page, 'Library');
    await page.getByTestId('shelf').waitFor();
    const m = await page.evaluate(() => {
      const shelf = document.querySelector('.sh-shelf')!.getBoundingClientRect();
      const books = Array.from(document.querySelectorAll<HTMLElement>('.sh-book'));
      const tabbar = document.querySelector('[data-testid="tabbar"]')!.getBoundingClientRect();
      const chips = Array.from(document.querySelectorAll<HTMLElement>('[data-testid="shelf-chip"]')).map((c) => c.getBoundingClientRect()).filter((r) => r.bottom <= tabbar.top);
      const names = books.map((b) => b.querySelector('b')!);
      const pressed = books.find((b) => b.getAttribute('aria-pressed') === 'true')!;
      const other = books.find((b) => b !== pressed)!;
      return {
        shelfH: Math.round(shelf.height),
        heights: books.map((b) => Math.round(b.getBoundingClientRect().height)),
        cut: names.filter((n) => n.scrollHeight > n.clientHeight + 1).map((n) => n.textContent),
        rows: new Set(chips.map((r) => Math.round(r.top))).size,
        forward: getComputedStyle(pressed).transform !== getComputedStyle(other).transform,
        firstName: names[0]!.textContent,
        h1: document.querySelector('h1')!.getBoundingClientRect().bottom,
        bar: document.querySelector('.sh-bar')!.getBoundingClientRect().top,
      };
    });
    expect(m.shelfH).toBe(216);
    expect(Math.min(...m.heights)).toBeGreaterThanOrEqual(150);
    expect(Math.max(...m.heights)).toBeLessThanOrEqual(195);
    expect(m.cut).toEqual([]);
    expect(m.forward).toBe(true);
    expect(m.firstName).not.toMatch(/^(Little words|Core words|Describing|Me & you)$/);
    if (p.w === 360) expect(m.rows).toBeGreaterThanOrEqual(3);
  });
}

test('es: in German no book title is cut and the names are German', async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.goto('./#/settings');
  await page.getByRole('group', { name: 'App language' }).getByRole('button', { name: 'Deutsch', exact: true }).click();
  await page.goto('./#/library/es');
  await page.getByTestId('shelf').waitFor();
  const r = await page.evaluate(() => Array.from(document.querySelectorAll<HTMLElement>('.sh-book b')).map((n) => ({ t: n.textContent!, cut: n.scrollHeight > n.clientHeight + 1 })));
  expect(r.filter((x) => x.cut)).toEqual([]);
  expect(r.map((x) => x.t)).toContain('Begrüßung');
  expect(r.map((x) => x.t).join(' ')).not.toMatch(/greetings|function words/i);
});

test('ja: grammar chips show the form in Japanese, no syllabus notation, meaning on tap', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }] });
  await tab(page, 'Library');
  await page.getByTestId('shelf-kind-grammar').click();
  const chips = page.locator('[data-testid="shelf-chip"]');
  await chips.first().waitFor();
  const texts = await chips.allTextContents();
  expect(texts.length).toBeGreaterThan(3);
  for (const t of texts) expect(t, t).not.toMatch(/(^|[^A-Za-z])(N\d?|V|A|Adj)([^A-Za-z]|$)|~/);
  await chips.first().click();
  await expect(page.getByTestId('shelf-say')).toContainText('·');
});

test('es: Practice shows the whole first card at 320 × 640, the title and dots on one line, and Listen carries no surprising preset', async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await seedMet(page, 'es', { count: 8 });
  await tab(page, 'Journal');
  await tab(page, 'Practice');
  await page.getByTestId('revise-card').waitFor();
  const m = await page.evaluate(() => {
    const tabbar = document.querySelector('[data-testid="tabbar"]')!.getBoundingClientRect();
    const dk = Array.from(document.querySelectorAll<HTMLElement>('[data-testid="revise-card"] button')).find((b) => /don.t know/i.test(b.textContent ?? ''))!.getBoundingClientRect();
    const h1 = document.querySelector('h1')!.getBoundingClientRect();
    const dots = document.querySelector('[data-testid="revise-dots"]')!.getBoundingClientRect();
    return { dkBottom: dk.bottom, tabTop: tabbar.top, h1Mid: (h1.top + h1.bottom) / 2, dotsTop: dots.top, dotsBottom: dots.bottom, sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth };
  });
  expect(m.dkBottom).toBeLessThanOrEqual(m.tabTop);
  expect(m.h1Mid).toBeGreaterThan(m.dotsTop);
  expect(m.h1Mid).toBeLessThan(m.dotsBottom);
  expect(m.sideways).toBe(false);
  await page.getByTestId('practice-listen').click();
  await expect.poll(() => new URL(page.url()).hash).toMatch(/^#\/commute\?lang=es$/);
});
