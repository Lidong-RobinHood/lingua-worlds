// ADR-0108 (UI_SPEC §3.19a): revise a whole level, also what no lesson has taught. A brand-new learner picks a level and
// gets a card at once: known, almost and missed say so calmly, a miss comes back once, "5 more" works, the choice is kept
// per language, no city moves; "Next" is on screen after every answer. es is the proof (golden rule 2), ja and fr too.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { correctAnswer, dump, ensureTyping, onboard, openPracticeMore, tab } from './helpers';
import { seedMet } from './seedMet';

const SHOTS = process.env.LEVEL_SHOTS;

async function axe(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity));
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
}

async function shot(page: Page, name: string) {
  if (!SHOTS) return;
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
}

/** After any answer the way on is on screen, above the tab bar (review finding: a long back pushed it off). */
async function nextOnScreen(page: Page) {
  const next = page.getByTestId('revise-next');
  await expect(next).toBeInViewport({ ratio: 1 });
  const b = (await next.boundingBox())!;
  const bar = await page.getByTestId('tabbar').boundingBox();
  if (bar) expect(b.y + b.height).toBeLessThanOrEqual(bar.y + 1);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
}

/** Solves the word pieces by taking, each time, the longest tile that continues the answer. */
async function byPieces(page: Page, lang: string): Promise<boolean> {
  const card = page.getByTestId('revise-card');
  if (!(await card.getByTestId('pieces-bank').isVisible())) return false;
  const squash = (x: string) => x.replace(/\s+/g, '').toLocaleLowerCase();
  let rest = squash(await correctAnswer(page, lang, 'revise-card'));
  while (rest) {
    const tiles = card.getByTestId('pieces-bank').getByRole('button');
    const labels = (await tiles.allInnerTexts()).map(squash);
    let best = -1;
    labels.forEach((l, k) => {
      if (l && rest.startsWith(l) && (best < 0 || l.length > labels[best]!.length)) best = k;
    });
    if (best < 0) throw new Error(`no tile continues "${rest}" in ${labels.join(' ')}`);
    rest = rest.slice(labels[best]!.length);
    await tiles.nth(best).click();
  }
  await card.getByRole('button', { name: 'Check', exact: true }).click();
  return true;
}

type Plan = 'right' | 'almost' | 'wrong' | 'dont-know';
const CHIP: Record<Plan, string> = { right: 'You know it', almost: 'Right. Once more another day', wrong: 'It comes back', 'dont-know': 'It comes back' };

async function answer(page: Page, lang: string, plan: Plan) {
  const card = page.getByTestId('revise-card');
  await card.waitFor();
  if (plan === 'dont-know') return page.getByTestId('dont-know').click();
  if (plan === 'almost') {
    if (await byPieces(page, lang)) return;
    await ensureTyping(page);
    await page.getByLabel('Your answer').fill(await correctAnswer(page, lang, 'revise-card'));
    return card.getByRole('button', { name: /not sure/i }).first().click();
  }
  const text = plan === 'right' ? await correctAnswer(page, lang, 'revise-card') : 'zzz';
  await ensureTyping(page);
  await page.getByLabel('Your answer').fill(text);
  await card.getByRole('button', { name: 'Check', exact: true }).click();
}

/** One round; a second showing (`reask`) is answered right and never says "You know it". */
async function round(page: Page, lang: string, plans: Plan[], onBack?: (plan: Plan | 'again') => Promise<void>) {
  let first = 0;
  let again = 0;
  for (;;) {
    await page.locator('[data-testid="revise-card"], [data-testid="revise-done"]').first().waitFor();
    if (await page.getByTestId('revise-done').isVisible()) return { first, again };
    const reask = (await page.getByTestId('revise-card').getAttribute('data-reask')) === '1';
    const plan = reask ? 'right' : (plans[first] ?? 'right');
    if (reask) again++;
    else first++;
    await answer(page, lang, plan);
    const back = page.getByTestId('revise-back');
    await back.waitFor();
    const chip = back.locator('.rv-chip');
    if (reask) await expect(chip).not.toHaveText('You know it');
    else await expect(chip).toHaveText(CHIP[plan]);
    await nextOnScreen(page);
    await onBack?.(reask ? 'again' : plan);
    await page.getByTestId('revise-next').click();
  }
}

/** The city count of the Journal's ticket and the Trip, and the city the train is at. */
async function cities(page: Page) {
  await tab(page, 'Journal');
  const count = await page.getByTestId('ticket-toward-count').innerText();
  const at = await page.getByTestId('rail').getAttribute('data-at');
  await tab(page, 'Trip');
  const trip = await page.getByTestId('trip-card').getByTestId('trip-count').innerText();
  return { count, at, trip };
}

async function pickLevel(page: Page, level: string | 'all') {
  await page.getByTestId('level-pill').click();
  await page.getByTestId('level-sheet').getByTestId(`level-${level}`).click();
  await expect(page.getByTestId('level-sheet')).toHaveCount(0);
}

const LEVEL = { es: 'B2', ja: 'N2', fr: 'B2' } as const;

for (const lang of ['es', 'ja', 'fr'] as const) {
  test(`${lang}: a brand-new learner picks a level and revises it`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.setViewportSize({ width: 390, height: 664 });
    await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
    const before = await cities(page);
    await tab(page, 'Practice');
    // nothing met: the friendly line, the gold lesson button, and the quiet way to a level
    await expect(page.getByTestId('revise-nothing')).toContainText('first lesson');
    await expect(page.getByTestId('revise-lesson')).toBeVisible();
    await expect(page.getByTestId('level-pill')).toHaveText('All levels');
    expect(Math.round((await page.getByTestId('level-pill').boundingBox())!.height)).toBeGreaterThanOrEqual(44);
    await page.getByTestId('revise-pick-level').click();
    await expect(page.getByTestId('level-sheet')).toContainText('What you have met so far');
    await expect(page.getByTestId(`level-${LEVEL[lang]}`)).toContainText(/0 of \d+ learned/);
    await shot(page, `${lang}-sheet`);
    await axe(page);
    await page.getByTestId(`level-${LEVEL[lang]}`).click();
    // the first card, at once
    await page.getByTestId('revise-card').waitFor();
    await expect(page.getByTestId('level-pill')).toHaveText(LEVEL[lang]);
    await shot(page, `${lang}-card`);
    await axe(page);
    const done = new Set<string>();
    const { first, again } = await round(page, lang, ['right', 'almost', 'wrong', 'dont-know', 'right'], async (p) => {
      if (done.has(p)) return;
      done.add(p);
      await shot(page, `${lang}-back-${p}`);
    });
    expect(first).toBe(5);
    expect(again).toBe(2); // each of the two misses comes back once
    await expect(page.getByTestId('revise-level-line')).toContainText(new RegExp(`${LEVEL[lang]} · \\d+ of \\d+ learned`));
    await expect(page.getByTestId('revise-fact')).toHaveCount(0);
    await shot(page, `${lang}-end`);
    await axe(page);
    await page.getByTestId('revise-more').click();
    await page.getByTestId('revise-card').waitFor();
    // revising moves no city
    expect(await cities(page)).toEqual(before);
    // the choice survives a reload
    await tab(page, 'Practice');
    await page.reload();
    await expect(page.getByTestId('level-pill')).toHaveText(LEVEL[lang]);
    await page.getByTestId('revise-card').waitFor();
    // and "All levels" is the round as before
    await pickLevel(page, 'all');
    await expect(page.getByTestId('level-pill')).toHaveText('All levels');
  });
}

test('the level is remembered per language', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }, { id: 'ja', role: 'study', level: 'beginner' }] });
  await tab(page, 'Practice');
  const switchTo = async (l: string) => {
    await page.getByTestId('lang-switch').click();
    await page.getByTestId(`lang-${l}`).click();
    await expect(page.getByTestId('lang-switch')).toHaveAttribute('data-lang', l);
    // the switch goes to that language's last place: come back to Practice
    await tab(page, 'Practice');
  };
  await switchTo('es');
  await pickLevel(page, 'B1');
  await switchTo('ja');
  await expect(page.getByTestId('level-pill')).toHaveText('All levels');
  await pickLevel(page, 'N3');
  await switchTo('es');
  await expect(page.getByTestId('level-pill')).toHaveText('B1');
  await switchTo('ja');
  await expect(page.getByTestId('level-pill')).toHaveText('N3');
});

test('es: the level page leads to the level round and back; an unknown level is all levels', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await tab(page, 'Practice');
  await openPracticeMore(page);
  await page.getByTestId('practice-levels').click();
  await page.locator('[data-testid="level-actions"][data-level="B2"]').getByTestId('level-revise').click();
  await page.getByTestId('revise-card').waitFor();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Revise B2');
  await answer(page, 'es', 'wrong');
  await expect(page.getByTestId('revise-next')).toBeInViewport({ ratio: 1 });
  await page.getByTestId('revise-close').click();
  await expect.poll(() => new URL(page.url()).hash).toMatch(/^#\/levels\/es/);
  await page.goto('./#/library/es?level=B1');
  await page.getByTestId('level-revise').click();
  await page.getByTestId('revise-card').waitFor();
  await page.getByTestId('revise-close').click();
  await expect.poll(() => new URL(page.url()).hash).toMatch(/^#\/library\/es/);
  await page.goto('./#/revise/es?level=Z9');
  await expect(page.getByTestId('revise-nothing')).toContainText('first lesson');
  // the revision wrote reviews that never count towards mastery
  const log = (await dump(page, 'lingua-worlds:lang-es', 'reviewLog')) as { masteryEligible: boolean }[];
  expect(log.length).toBeGreaterThan(0);
  expect(log.every((e) => e.masteryEligible === false)).toBe(true);
});

for (const scheme of ['light', 'dark'] as const) {
  test(`ja, German, 320 × 640, ${scheme}: pill, sheet, card, miss and end fit`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 320, height: 640 });
    await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }] });
    await tab(page, 'Practice');
    await page.evaluate(() => (location.hash = '#/settings'));
    await page.getByRole('button', { name: 'Deutsch' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await page.evaluate(() => (location.hash = '#/practice'));
    const pill = page.getByTestId('level-pill');
    await expect(pill).toHaveText('Alle Stufen');
    const fits = async () => {
      const boxes = await Promise.all([page.getByTestId('lang-switch'), pill, page.getByTestId('practice-info')].map((l) => l.boundingBox()));
      boxes.forEach((b) => expect(b!.x + b!.width).toBeLessThanOrEqual(320));
      expect(boxes[0]!.x + boxes[0]!.width).toBeLessThanOrEqual(boxes[1]!.x);
      expect(boxes[1]!.x + boxes[1]!.width).toBeLessThanOrEqual(boxes[2]!.x);
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    };
    await fits();
    await shot(page, `de320-${scheme}-empty`);
    await pill.click();
    await shot(page, `de320-${scheme}-sheet`);
    await axe(page);
    await page.getByTestId('level-N2').click();
    await page.getByTestId('revise-card').waitFor();
    await fits();
    await shot(page, `de320-${scheme}-card`);
    for (let k = 0; k < 14; k++) {
      await page.locator('[data-testid="revise-card"], [data-testid="revise-done"]').first().waitFor();
      if (await page.getByTestId('revise-done').isVisible()) break;
      if (k % 2) {
        await ensureTyping(page);
        await page.locator('#answer').fill('zzz');
        await page.locator('#answer').press('Enter');
      } else await page.getByTestId('dont-know').click();
      await page.getByTestId('revise-back').waitFor();
      await nextOnScreen(page);
      if (k === 0) {
        await shot(page, `de320-${scheme}-missed`);
        await axe(page);
      }
      await page.getByTestId('revise-next').click();
    }
    await page.getByTestId('revise-level-line').waitFor();
    await shot(page, `de320-${scheme}-end`);
    await axe(page);
  });
}

// the longest language names beside the longest pill text: nothing is cut and nothing scrolls sideways
for (const lang of ['es', 'fr'] as const) {
  test(`${lang}: 320 px in German: both pills fit uncut`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
    await page.evaluate(() => (location.hash = '#/settings'));
    await page.getByRole('button', { name: 'Deutsch' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'de');
    await page.evaluate(() => (location.hash = '#/practice'));
    await expect(page.getByTestId('level-pill')).toHaveText('Alle Stufen');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    const cut = await page.locator('.hubbar .langbtn-name').evaluateAll((els) => els.filter((e) => e.scrollWidth > e.clientWidth).map((e) => e.textContent));
    expect(cut).toEqual([]);
    await shot(page, `de320-pills-${lang}`);
    // the full screen's title names the level and its top row fits too
    await page.evaluate(() => (location.hash = '#/revise/' + document.querySelector('[data-testid="lang-switch"]')!.getAttribute('data-lang') + '?level=B2'));
    await page.getByTestId('revise-card').waitFor();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('B2 wiederholen');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await shot(page, `de320-full-${lang}`);
  });
}

// review finding: after a miss with the memory-hook box under the answer, "Next" was below the screen
for (const size of [{ width: 320, height: 640 }, { width: 390, height: 664 }]) {
  test(`es: ${size.width} × ${size.height}: with the memory-hook box under a miss, Next is on screen`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize(size);
    await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
    await seedMet(page, 'es', { count: 8, lapses: 2 });
    await tab(page, 'Journal');
    await tab(page, 'Practice');
    for (let k = 0; k < 5; k++) {
      await page.getByTestId('revise-card').waitFor();
      await page.getByTestId('dont-know').click();
      await page.getByTestId('revise-back').waitFor();
      await nextOnScreen(page);
      if (await page.getByTestId('rescue').isVisible()) break;
      await page.getByTestId('revise-next').click();
    }
    await expect(page.getByTestId('rescue')).toBeVisible();
    await expect(page.getByTestId('revise-back').locator('.rv-chip')).toBeInViewport();
    await nextOnScreen(page);
    await shot(page, `es-hook-${size.width}`);
    await page.getByTestId('revise-next').click();
    await page.getByTestId('revise-card').waitFor();
  });
}

for (const size of [{ width: 320, height: 568 }, { width: 360, height: 640 }, { width: 390, height: 844 }]) {
  test(`fr: every level of the pill's sheet can be reached above the tab bar, by touch and by keyboard (${size.width} × ${size.height})`, async ({ page }) => {
    await page.setViewportSize(size);
    await onboard(page, { packs: [{ id: 'fr', role: 'study', level: 'beginner' }] });
    await tab(page, 'Practice');
    await page.getByTestId('level-pill').click();
    const rows = page.getByTestId('level-sheet').locator('.choice');
    await expect(rows).toHaveCount(6);
    await expect(rows.last()).toContainText(/0 of \d+ learned/);
    for (let k = 0; k < 6; k++) {
      await rows.nth(k).scrollIntoViewIfNeeded();
      const hit = () => rows.nth(k).evaluate((el) => {
        const b = el.getBoundingClientRect();
        return [b.top + 6, (b.top + b.bottom) / 2, b.bottom - 6].every((y) => el.contains(document.elementFromPoint(b.left + b.width / 2, y)));
      });
      await expect.poll(hit, { message: `row ${k} is covered` }).toBe(true);
    }
    // Tab stays in the sheet, Escape gives the focus back
    for (let k = 0; k < 10; k++) {
      await page.keyboard.press('Tab');
      expect(await page.getByTestId('level-sheet').evaluate((el) => el.contains(document.activeElement))).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('level-pill')).toBeFocused();
    // the last level, chosen with a normal tap
    await pickLevel(page, 'C1');
    await expect(page.getByTestId('level-pill')).toHaveText('C1');
    await page.getByTestId('revise-card').waitFor();
    await answer(page, 'fr', 'right');
    await expect(page.getByTestId('revise-next')).toBeFocused();
    // the language's own sheet opens above the tab bar too
    await page.getByTestId('lang-switch').click();
    const bar = page.locator('.tabbar');
    expect(await bar.evaluate((el) => { const b = el.getBoundingClientRect(); return el.contains(document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)); })).toBe(false);
  });
}
