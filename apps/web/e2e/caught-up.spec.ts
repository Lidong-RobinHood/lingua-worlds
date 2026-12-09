// Learner check round 6 (N6): once today's new items are met and every review is scheduled for later, the Journal
// ticket had no steps and showed "Nothing is ready right now. · Leaves when you do." over a disabled Board button.
// Now it says the learner is caught up, when the next reviews are ready, and offers the station bookshop (reading
// only) as the calm next step. The ES proof (golden rule 2); axe light + dark.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard, pickPlace, runSession, startSession } from './helpers';

async function home(page: Page) {
  await page.goto('about:blank');
  await page.goto('./');
  await page.getByTestId('journal').waitFor();
  const fresh = page.getByTestId('resume-dismiss');
  if (await fresh.isVisible()) await fresh.click();
  await expect(page.getByTestId('ticket-ride')).not.toHaveText('…');
}

test('es: caught up for today — when the next reviews come, and the bookshop instead of a disabled Board', async ({ page }) => {
  test.setTimeout(480_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  for (let round = 0; round < 5; round++) {
    await home(page);
    if (await page.getByTestId('rest-bookshop').isVisible()) break;
    await startSession(page, 15);
    await runSession(page, 'es');
  }
  await home(page);
  await expect(page.getByTestId('ticket-ride')).toHaveText('All caught up for now.');
  await expect(page.getByTestId('ticket-next')).toHaveText(/^ · next reviews (from \d|tomorrow|on )/);
  await expect(page.getByTestId('plan-card')).not.toContainText('Leaves when you do');
  await expect(page.getByTestId('start')).toHaveCount(0);
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${colorScheme} ${v.id}`)).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });
  await page.getByTestId('rest-bookshop').click();
  await expect(page).toHaveURL(/#\/library\/es/);
});
