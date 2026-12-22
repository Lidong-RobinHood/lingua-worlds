// Learner-perspective verification fixes (3 Dec 2026): the reader list opens on the language in use, filters near the
// learner's level ("All levels" one tap away) and restores its place on Back; the coverage badge accounts for the
// self-rated level; Practice offers "Write & talk"; Settings Back returns to where it was opened from. ES runs too
// (golden rule 2).
import { expect, test } from '@playwright/test';
import { endLesson, onboard, pickPlace, switchLang, tab, openMeRows } from './helpers';
import { board, walkUntil } from './walk';
import { axe } from './aiHelpers';

test('reader list: opens on the active language, level filter near my level, Back restores the place; level-aware coverage', async ({ page }) => {
  test.setTimeout(90_000);
  await onboard(page, { packs: [{ id: 'fr', role: 'study', level: 'B1' }, { id: 'ja', role: 'study', level: 'N2 (≈ B1–B2)' }] });
  // Today's language is Japanese → the reader opens on Japanese, not on the first language
  await switchLang(page, 'ja');
  await tab(page, 'Practice');
  await page.getByRole('button', { name: 'Read & listen' }).click();
  await page.getByRole('heading', { name: 'Well-known stories' }).waitFor();
  // the list is the current language's; it has no language pills of its own (ADR-0048 addendum 2)
  await expect(page.getByRole('group', { name: 'Language' })).toHaveCount(0);
  const filter = page.getByTestId('reader-level-filter');
  await expect(filter.getByRole('button', { name: 'Near my level (N2)' })).toHaveAttribute('aria-pressed', 'true');
  const levels = async () => page.getByTestId('reader-text').filter({ hasText: /Level / }).allTextContents();
  for (const t of await levels()) expect(t).not.toMatch(/Level N5–N4/);
  await axe(page);
  await filter.getByRole('button', { name: 'All levels' }).click();
  const easy = page.locator('[data-testid="reader-text"]').filter({ hasText: 'Level N5–N4' }).first();
  await expect(easy).toBeVisible();
  // a self-rated N2 learner is not told that an N5–N4 retelling is "challenging" (level prior, ALGORITHMS §7)
  await expect(easy.getByTestId('coverage')).not.toHaveAttribute('data-band', 'challenging');
  // open the last story, come back: the filter and the place are kept
  const last = page.getByTestId('reader-text').filter({ hasText: /Level / }).last();
  const id = await last.getAttribute('data-id');
  await last.click();
  await page.getByTestId('reader-title').waitFor();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(filter.getByRole('button', { name: 'All levels' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator(`[data-testid="reader-text"][data-id="${id}"]`)).toBeInViewport();
});

test('ES: Practice lists Write & talk; Settings Back returns to Me when opened from Me', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await tab(page, 'Practice');
  await page.getByRole('heading', { name: 'Practice', level: 1 }).waitFor();
  await expect(page.getByRole('button', { name: 'Write & talk' })).toBeVisible();
  await axe(page);
  await page.getByRole('button', { name: 'Write & talk' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await tab(page, 'Me');
  await openMeRows(page);
  await page.getByRole('button', { name: 'Settings', exact: true }).click();
  await page.getByTestId('appearance').waitFor();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await expect(page.getByTestId('progress-es')).toBeVisible();
});

// Level step honesty: the note "Starter content here is around …" appears only when a pack's content starts above the
// chosen level (logic: startsAbove, levelSpan.test.ts). Since the level fill (owner, 9 Dec 2026) every pack starts at
// N5 / A1, so beginners see no note anywhere — on the ticket (ADR-0086), the first lesson or the Journal.
for (const lang of ['ja', 'es'] as const) {
  test(`level step honesty (${lang}): with content from the first level, a beginner sees no coverage note; first lesson neither`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('./');
    await page.getByTestId('start-board').click();
    await page.getByTestId(`pack-${lang}`).click();
    // every level stays offered behind "I know a lot"
    await page.getByTestId('start-level-lot').click();
    await expect(page.getByTestId(`level-${lang}`).getByRole('button').first()).toBeVisible();
    if (lang === 'ja') await expect(page.getByTestId('level-ja').getByRole('button', { name: /N5/ })).toBeVisible();
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await page.getByTestId('start-level-new').click();
    await page.getByTestId('start-ticket').waitFor();
    await expect(page.getByTestId('level-coverage')).toHaveCount(0);
    await axe(page);
    await page.getByTestId('start-go').click();
    await page.getByTestId('floor-opener').waitFor();
    await expect(page.getByTestId('level-coverage')).toHaveCount(0);
    await endLesson(page);
    await page.goto('./#/');
    await expect(page.getByTestId('plan-card')).toBeVisible();
    await expect(page.getByTestId('plan-card').getByTestId('level-coverage')).toHaveCount(0);
    await axe(page);
  });
}

// Learner check S3 (7 Dec 2026): on Practice a language name such as 日本語 is never split over two lines and a last tile
// on its own fills its row (no lone empty cell); the "Guess first" badge is neutral, never the pack's crimson accent (fr).
test('Practice tiles: no mid-word break in 日本語, no lone empty cell', async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 412, height: 839 });
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }] });
  await tab(page, 'Practice');
  const tiles = page.locator('.tiles');
  await tiles.first().waitFor();
  const report = await tiles.evaluateAll((boxes) =>
    boxes.flatMap((box) => {
      const out: string[] = [];
      const b = box.getBoundingClientRect();
      const kids = Array.from(box.children) as HTMLElement[];
      const last = kids[kids.length - 1]!.getBoundingClientRect();
      if (Math.abs(last.right - b.right) > 1) out.push(`row ends with an empty cell after "${kids[kids.length - 1]!.textContent}"`);
      for (const k of kids) {
        const label = k.lastElementChild!;
        const text = label.textContent ?? '';
        const at = text.indexOf('日本語');
        if (at < 0) continue;
        const r = label.ownerDocument.createRange();
        r.setStart(label.firstChild!, at);
        r.setEnd(label.firstChild!, at + 3);
        const tops = new Set(Array.from(r.getClientRects()).map((x) => Math.round(x.top)));
        if (tops.size > 1) out.push(`"${text}" splits 日本語`);
      }
      return out;
    }),
  );
  expect(report).toEqual([]);
});

test('fr: the "Guess first" badge is neutral, not the crimson accent', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: 'fr', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  await board(page, '15 min');
  const pre = page.getByTestId('pretest');
  await walkUntil(page, 'fr', 'en', async () => pre.isVisible());
  const badge = page.getByTestId('pretest-badge');
  await expect(badge).toHaveText('Guess first');
  const [bg, accent] = await badge.evaluate((e) => {
    const probe = e.ownerDocument.createElement('i');
    probe.style.background = 'var(--c-accent)';
    e.ownerDocument.body.append(probe);
    const a = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return [getComputedStyle(e).backgroundColor, a];
  });
  expect(bg).not.toBe(accent);
});
