// ADR-0106: the painted poster of a place, on the place screen and as a postcard at the end of a lesson; offline the drawn scene stays.
// ES is the proof pack (golden rule 2). Screenshots when POSTER_SHOTS names a folder.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard, runSession } from './helpers';

const SHOTS = process.env.POSTER_SHOTS;
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png` });
};
const place = './#/place/es/es.place.valencia-mercado?minutes=5&context=home';

test('a place shows its poster, and the stamp lands on the postcard after the lesson', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.goto(place);
  await expect(page.getByTestId('place').getByTestId('poster')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(600);
  await shot(page, 'place');
  await page.getByTestId('place-go').click();
  await expect(page.getByTestId('poster')).toHaveAttribute('data-ready', 'true');
  await page.waitForTimeout(600);
  await shot(page, 'lesson');
  await runSession(page, 'es');
  const end = page.getByTestId('stamp-moment');
  await end.waitFor();
  await expect(end.getByTestId('poster')).toHaveAttribute('data-ready', 'true');
  await expect(end.getByTestId('stamp').first()).toBeVisible();
  await page.waitForTimeout(3500);
  await shot(page, 'postcard');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => v.id)).toEqual([]);
    await shot(page, `postcard-${mode}`);
  }
  await page.setViewportSize({ width: 320, height: 568 });
  await page.waitForTimeout(300);
  await shot(page, 'postcard-320');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('without the picture the drawn scene stays and nothing is broken', async ({ page }) => {
  await page.route('**/pictures/**', (r) => r.abort());
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.goto(place);
  await expect(page.getByTestId('window-view')).toBeVisible();
  await expect(page.getByTestId('poster')).toHaveCount(0);
  await expect(page.getByTestId('place-go')).toBeInViewport();
});
