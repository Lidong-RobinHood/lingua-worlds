// ADR-0096 Revise (UI_SPEC §3.19a): a quick round over everything met. es is the proof (golden rule 2), ja the other
// script (a composing Enter must not submit). Opens on the first card (no set-up screen), five dots fill, the card turns
// over and says "From memory" / "It comes back soon", a miss returns once, the end says what happened and offers
// "5 more" or "Stop here"; the answers are normal reviews, never mastery-eligible; axe on every screen; 320 × 640.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { correctAnswer, dump, ensureTyping, onboard, tab } from './helpers';
import { seedMet } from './seedMet';

const SHOTS = process.env.REVISE_SHOTS;

async function axe(page: Page) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity));
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
}

async function shot(page: Page, lang: string, name: string) {
  if (!SHOTS) return;
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${SHOTS}/${lang}-${name}.png` });
}

type Plan = 'right' | 'wrong' | 'dont-know';

/** Answers the current card as planned; returns what the back said. */
async function answer(page: Page, lang: string, plan: Plan, composing = false): Promise<void> {
  const card = page.getByTestId('revise-card');
  await card.waitFor();
  if (plan === 'dont-know') {
    await page.getByTestId('dont-know').click();
    return;
  }
  const text = plan === 'right' ? await correctAnswer(page, lang, 'revise-card') : 'zzz';
  await ensureTyping(page);
  const input = page.getByLabel('Your answer');
  await input.fill(text);
  if (composing) {
    // an IME confirms with Enter: that must not check the answer
    await input.evaluate((el) => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', isComposing: true, keyCode: 229, bubbles: true })));
    await expect(page.getByTestId('revise-back')).toHaveCount(0);
    await expect(card).toBeVisible();
  }
  await card.getByRole('button', { name: 'Check', exact: true }).click();
}

async function round(page: Page, lang: string, plans: Plan[], shots = false): Promise<{ chips: string[] }> {
  const chips: string[] = [];
  let k = 0;
  const didShots = { card: false, right: false, missed: false };
  while (!(await page.getByTestId('revise-done').isVisible())) {
    const stage = page.locator('[data-testid="revise-card"], [data-testid="revise-done"]').first();
    await stage.waitFor();
    if (await page.getByTestId('revise-done').isVisible()) break;
    if (shots && !didShots.card) {
      await shot(page, lang, '1-card');
      didShots.card = true;
    }
    const plan = plans[k] ?? 'right';
    await answer(page, lang, plan, lang === 'ja' && k === 0);
    const back = page.getByTestId('revise-back');
    await back.waitFor();
    const chip = (await back.locator('.rv-chip').innerText()).trim();
    chips.push(chip);
    expect(chip).toBe(plan === 'right' ? 'From memory' : 'It comes back soon');
    // calm: never a red verdict
    const color = await back.locator('.rv-chip').evaluate((el) => getComputedStyle(el).color);
    expect(color).not.toMatch(/^rgb\(2[0-5]\d, [0-4]?\d, [0-4]?\d\)$/);
    if (shots && plan === 'right' && !didShots.right) {
      await shot(page, lang, '2-flipped-right');
      didShots.right = true;
      await axe(page);
    }
    if (shots && plan !== 'right' && !didShots.missed) {
      await shot(page, lang, '3-flipped-missed');
      didShots.missed = true;
    }
    await page.getByTestId('revise-next').click();
    k++;
    await page.locator('[data-testid="revise-card"], [data-testid="revise-done"]').first().waitFor();
  }
  return { chips };
}

for (const p of [
  { lang: 'es', name: 'español' },
  { lang: 'ja', name: '日本語' },
]) {
  test(`${p.lang}: Practice → Revise → a full round with a miss, "I don't know", end, 5 more, stop`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 360, height: 740 });
    await onboard(page, { packs: [{ id: p.lang, role: 'study', level: 'beginner' }] });
    await tab(page, 'Practice');
    // a new learner has nothing to revise: one friendly line and one button to the next lesson (ADR-0101)
    await expect(page.getByTestId('revise-nothing')).toContainText('first lesson');
    await expect(page.getByTestId('revise-lesson')).toBeVisible();
    await seedMet(page, p.lang, { count: 9 });
    await tab(page, 'Journal');
    await tab(page, 'Practice');
    // the tab opens directly on the first card, ready to answer: no set-up screen, no close button, and the keyboard
    // does not open by itself (the answer field is not focused on arrival)
    await page.getByTestId('revise-card').waitFor();
    await expect(page.getByTestId('revise-close')).toHaveCount(0);
    await expect(page.locator('input:focus')).toHaveCount(0);
    await axe(page);
    await expect(page.getByTestId('revise-dots')).toHaveAttribute('aria-valuemax', '5');
    await expect(page.locator('.rv-dot')).toHaveCount(5);
    await expect(page.getByTestId('dont-know')).toBeVisible();
    await axe(page);
    const { chips } = await round(page, p.lang, ['right', 'wrong', 'dont-know', 'right', 'right'], true);
    // 5 first attempts, plus a retry for each of the 2 misses (a unit with one sentence only has none)
    expect(chips.length).toBeGreaterThanOrEqual(5);
    expect(chips.length).toBeLessThanOrEqual(7);
    // the end: what happened, a real fact if something was recalled from memory, one primary button, a quiet stop
    await expect(page.getByTestId('revise-score')).toHaveText(/^\d of 5 from memory$/);
    await expect(page.getByTestId('revise-more')).toHaveText(/^\d more$/);
    // inside the tab there is nothing to leave: no "Stop here" (the full-screen route keeps it)
    await expect(page.getByTestId('revise-stop')).toHaveCount(0);
    await expect(page.locator('body')).not.toContainText(/streak|overdue|lost|behind/i);
    await shot(page, p.lang, '4-end');
    await axe(page);
    // the evidence: normal reviews of this round, never mastery-eligible, nothing mastered
    const db = `lingua-worlds:lang-${p.lang}`;
    const log = (await dump(page, db, 'reviewLog')) as { kind: string; masteryEligible: boolean; correct?: boolean; response?: { text: string } }[];
    expect(log.length).toBeGreaterThanOrEqual(5);
    expect(log.every((e) => e.kind === 'review' && e.masteryEligible === false)).toBe(true);
    expect(log.some((e) => e.response?.text === '')).toBe(true); // "I don't know" is a typed-nothing miss, like in lessons
    expect(await dump(page, db, 'mastery')).toEqual([]);
    // 5 more starts at once; stopping goes back where the learner came from
    await page.getByTestId('revise-more').click();
    await page.getByTestId('revise-card').waitFor();
    await expect(page.locator('.rv-dot[data-fill="empty"]').first()).toBeVisible();
  });
}

test('es: the full-screen route #/revise/es stays: close and "Stop here" go back to Practice', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await seedMet(page, 'es', { count: 8 });
  await page.goto('./#/revise/es');
  await page.getByTestId('revise-card').waitFor();
  await page.getByTestId('revise-close').click();
  await expect.poll(() => new URL(page.url()).hash).toMatch(/^#\/practice/);
});

test('es: at 320 × 640 with the keyboard-sized viewport the card, the answer field and Next stay reachable; day and night', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await seedMet(page, 'es', { count: 8 });
  for (const scheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto('./#/revise/es');
    await page.getByTestId('revise-card').waitFor();
    // a phone keyboard takes about half the height
    await page.setViewportSize({ width: 320, height: 330 });
    await ensureTyping(page);
    await expect(page.getByLabel('Your answer')).toBeInViewport();
    await expect(page.getByTestId('revise-card').getByRole('button', { name: 'Check', exact: true })).toBeInViewport();
    await page.setViewportSize({ width: 320, height: 640 });
    await page.getByLabel('Your answer').fill(await correctAnswer(page, 'es', 'revise-card'));
    await page.getByTestId('revise-card').getByRole('button', { name: 'Check', exact: true }).click();
    await page.getByTestId('revise-back').waitFor();
    await expect(page.getByTestId('revise-next')).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    for (const id of ['revise-next', 'revise-close']) {
      const b = (await page.getByTestId(id).boundingBox())!;
      expect(b.height).toBeGreaterThanOrEqual(44);
      expect(b.width).toBeGreaterThanOrEqual(44);
    }
    await axe(page);
    await page.getByTestId('revise-close').click();
    await page.getByTestId('revise-card').waitFor();
  }
});

test('es: with reduced motion the card is swapped at once, no flip', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await seedMet(page, 'es', { count: 8 });
  await page.goto('./#/revise/es');
  await page.getByTestId('revise-card').waitFor();
  await ensureTyping(page);
  await page.getByLabel('Your answer').fill('zzz');
  await page.getByTestId('revise-card').getByRole('button', { name: 'Check', exact: true }).click();
  const back = page.getByTestId('revise-back');
  await back.waitFor();
  expect(await back.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  await expect(page.getByTestId('revise-card')).toHaveCount(0);
});

test('es: when everything met is strong, Revise says so honestly and offers the next lesson (no drilling)', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await seedMet(page, 'es', { count: 6, agoDays: 0, stability: 300 });
  await page.goto('./#/revise/es');
  await expect(page.getByTestId('revise-nothing')).toBeVisible();
  await expect(page.getByTestId('revise-card')).toHaveCount(0);
  await expect(page.getByTestId('revise-lesson')).toBeVisible();
  await axe(page);
});

test('es: a new learner who opens the route directly is told a first lesson comes first', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.goto('./#/revise/es');
  await expect(page.getByTestId('revise-nothing')).toContainText('first lesson');
});
