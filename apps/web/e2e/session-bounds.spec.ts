// Learner check (7 Dec 2026), S1: answering every item wrongly must never loop. A missed item is re-asked at most once
// per session (ALGORITHMS §9.4, §26.4), the re-ask keeps "I don't know", and the lesson reaches its finish screen
// within its planned items plus those bounded re-asks. ES runs too (golden rule 2).
import { expect, test, type Page } from '@playwright/test';
import { onboard, runSession } from './helpers';

const planned = async (page: Page): Promise<number> => {
  const bar = page.getByTestId('lesson-progress');
  await expect.poll(async () => Number(await bar.getAttribute('aria-valuemax'))).toBeGreaterThan(0);
  return Number(await bar.getAttribute('aria-valuemax'));
};

for (const [lang, level, minutes] of [['ja', 'Just starting', '2 min'], ['es', 'beginner', '15 min']] as const) {
  test(`${lang}: every answer wrong → bounded re-asks, the lesson finishes`, async ({ page }) => {
    test.setTimeout(150_000);
    await onboard(page, { packs: [{ id: lang, role: 'study', level }] });
    await page.getByRole('button', { name: minutes, exact: true }).click();
    await page.getByRole('button', { name: /Start/ }).click();
    const n = await planned(page);
    const r = await runSession(page, lang, { allWrong: true });
    expect(r.finished).toBe(true);
    // each practised item is asked once and re-asked at most once
    expect(r.reasks).toBeLessThanOrEqual(r.items - r.reasks);
    expect(r.items + r.pretests).toBeLessThanOrEqual(2 * n);
    // a 15-minute lesson has room for re-asks 3–5 items later; each one offered "I don't know"
    if (minutes === '15 min') expect(r.reasks).toBeGreaterThan(0);
  });
}
