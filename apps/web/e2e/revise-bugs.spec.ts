// ADR-0096 bugs from the Practice review (22 Dec 2026): each asserts the FIXED behaviour; each was seen failing first.
import { expect, test, type Page } from '@playwright/test';
import { onboard, openPracticeMore, tab } from './helpers';
import { seedMet } from './seedMet';

const base = (page: Page) => new URL(page.url()).hash;

test('B1 a level round started from Practice closes back to the levels page, not the Library', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await seedMet(page, 'es');
  await tab(page, 'Practice');
  await openPracticeMore(page);
  await page.getByTestId('practice-levels').click();
  await page.getByTestId('level-words').first().click();
  await page.getByTestId('drill').waitFor();
  await page.getByRole('button', { name: 'Close', exact: true }).first().click();
  await expect.poll(() => base(page)).toMatch(/^#\/levels\/es/);
});

test('B1b the same round started from the Library closes back to the Library', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await seedMet(page, 'es');
  await page.goto('./#/library/es?level=A1');
  await page.getByTestId('level-words').first().click();
  await page.getByTestId('drill').waitFor();
  await page.getByRole('button', { name: 'Close', exact: true }).first().click();
  await expect.poll(() => base(page)).toMatch(/^#\/library\/es/);
});

test('B2 the level test from Practice ends back at the levels page; opened from Progress it ends at Progress', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await seedMet(page, 'es');
  await page.goto('./#/levels/es');
  await page.getByTestId('level-test').first().click();
  await page.getByRole('button', { name: 'End session', exact: true }).first().click();
  await expect.poll(() => base(page)).toMatch(/^#\/levels\/es/);
  await page.goto('./#/challenge/es/0-100');
  await page.getByRole('button', { name: 'End session', exact: true }).first().click();
  await expect.poll(() => base(page)).toMatch(/^#\/progress/);
});

test('B3 the kana practice input is a styled field (full width, 44 px, a border)', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }] });
  await page.goto('./#/script/ja');
  await page.getByTestId('script-group').first().click();
  await page.getByTestId('script-practise').click();
  // the first typed question: pick questions come first, so answer until a typed one shows
  for (let k = 0; k < 20 && !(await page.getByTestId('script-input').isVisible()); k++) {
    const q = page.getByTestId('script-question');
    await q.getByTestId('script-option').first().click();
    await page.getByTestId('script-continue').click();
  }
  const input = page.getByTestId('script-input');
  await expect(input).toBeVisible();
  const box = (await input.boundingBox())!;
  expect(box.height).toBeGreaterThanOrEqual(44);
  expect(box.width).toBeGreaterThan(200);
  expect(await input.evaluate((el) => parseFloat(getComputedStyle(el).borderTopWidth))).toBeGreaterThan(0);
});

test('B4 in the write list the prompt and its gloss are on separate lines', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.goto('./#/write');
  const card = page.locator('section button.card').first(); // a writing task (the "find a phrase" card comes before them)
  await expect(card).toBeVisible();
  const spans = card.locator('span');
  const a = (await spans.nth(0).boundingBox())!;
  const b = (await spans.nth(1).boundingBox())!;
  expect(b.y).toBeGreaterThanOrEqual(a.y + a.height - 1);
});

test('B5 a level round offers "I don\'t know"; it counts as a miss and the round goes on', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await seedMet(page, 'es');
  await page.goto('./#/drill/es/level?level=A1&part=words');
  await page.getByTestId('drill').waitFor();
  await page.getByTestId('dont-know').click();
  await page.getByTestId('feedback').waitFor();
  await expect(page.getByTestId('drill-next')).toBeVisible();
});

test('B6 the exam says at once when there is nothing met yet (no Start tap first)', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.goto('./#/exam/es');
  await expect(page.getByTestId('exam-empty')).toBeVisible();
  await expect(page.getByTestId('exam-start')).toHaveCount(0);
});
