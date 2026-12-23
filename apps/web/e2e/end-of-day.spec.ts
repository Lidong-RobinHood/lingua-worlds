// The end of today's lessons: "Take a short walk" is there only when that round has something in it, and a lesson
// with nothing in it (reached from elsewhere) says so calmly with one way on, to Practice.
import { expect, test } from '@playwright/test';
import { onboard, pickPlace } from './helpers';
import { board, walkUntil } from './walk';

for (const c of [
  { lang: 'ja', level: 'N4 (≈ A2)', walk: false },
  { lang: 'es', level: 'beginner', walk: true },
]) {
  test(`after a 15-minute lesson the short walk is ${c.walk ? 'offered' : 'not offered'} (${c.lang} ${c.level})`, async ({ page }) => {
    test.setTimeout(300_000);
    await onboard(page, { packs: [{ id: c.lang, role: 'study', level: c.level }] });
    await pickPlace(page, 'desk');
    await board(page, '15 min');
    const stamp = page.getByTestId('stamp-moment');
    await walkUntil(page, c.lang, 'en', () => stamp.isVisible());
    await expect(stamp).toHaveAttribute('data-walk', c.walk ? 'yes' : 'no', { timeout: 30_000 });
    await expect(page.getByTestId('stamp-walk')).toHaveCount(c.walk ? 1 : 0);
    if (c.walk) return;
    // the same round opened anyway (an old address): no dead end
    await page.evaluate((l) => (location.hash = `#/session/new?lang=${l}&minutes=2&context=desk`), c.lang);
    await expect(page.getByTestId('session-empty')).toHaveText('All caught up for now.');
    await page.getByTestId('session-empty-revise').click();
    await expect(page).toHaveURL(/#\/practice/);
  });
}
