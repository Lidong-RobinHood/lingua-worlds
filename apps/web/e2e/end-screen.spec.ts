// Owner decision 10 Dec 2026, the end of a lesson: the same short facts and ring, celebrated briefly (counts up, pops,
// a burst; nothing with reduced motion), and a calm next-time teaser (the next story step and its place). ES proof
// (golden rule 2). axe light + dark. SHOTS=1 saves the screen.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard, pickPlace, runSession, startSession } from './helpers';

async function axe(page: Page) {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.waitForTimeout(1500); // let the celebration finish
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${colorScheme} ${v.id}: ${v.help}`)).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });
}

test('ES: the end of a lesson counts up its facts and teases the next time (no guilt copy)', async ({ page }) => {
  test.setTimeout(240_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  await startSession(page, 5);
  const r = await runSession(page, 'es');
  expect(r.finished).toBe(true);
  const end = page.locator('[data-testid="stamp-moment"], [data-testid="session-finish"]').first();
  await end.waitFor();
  // the facts keep their real numbers (counted up on screen)
  await expect(end.locator('.j-facts li').nth(1)).toContainText(/\d/);
  await expect(end.locator('.j-facts .lw-count').first()).toBeAttached();
  await expect(end.locator('.j-burst')).toHaveCount(1);
  // design A (ADR-0083): the teaser sits behind "More"
  await end.locator('[data-testid="stamp-more"] > summary, [data-testid="finish-more"] > summary').first().click();
  const teaser = end.getByTestId('next-teaser');
  await expect(teaser).toBeVisible();
  await expect(teaser.locator('h2')).toContainText('Next time');
  await expect(teaser).not.toContainText(/miss|lose|streak|overdue|hurry/i);
  await axe(page);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/journey'}/end-screen.png`, fullPage: true });
  // reduced motion: no burst, no count-up animation
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(end.locator('.j-burst')).toBeHidden();
  expect(await end.locator('.j-facts .lw-count').first().evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
});
