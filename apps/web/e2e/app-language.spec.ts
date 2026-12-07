// Learner check S2-2 (ADR-0059 one app language, UI_SPEC §10 lazy catalogs): switching the app language in Settings
// applies everywhere at once — tab bar, Settings, Trip, Practice, Me and a session card — without a reload, even
// though the German catalog parts were never loaded before. Also S3: switching the study language on Me stays on Me.
import { expect, test, type Page } from '@playwright/test';
import { onboard, pickPlace, switchLang, tab } from './helpers';

/** In-app navigation only (no reload): the hash router follows. */
const go = (page: Page, hash: string) => page.evaluate((h) => (window.location.hash = h), hash);

test('switching to Deutsch applies to every screen without a reload', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  let loads = 0;
  page.on('load', () => loads++);
  const tabbar = page.getByTestId('tabbar');
  await expect(tabbar.getByRole('button', { name: 'Practice', exact: true })).toBeVisible();

  await go(page, '#/settings');
  await page.getByRole('heading', { name: 'Settings' }).waitFor();
  await page.getByRole('group', { name: 'App language' }).getByRole('button', { name: 'Deutsch', exact: true }).click();

  // Settings itself
  await expect(page.getByRole('heading', { name: 'Einstellungen' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Sprache der App' })).toBeVisible();
  // every tab label (main catalog + journey strings)
  for (const name of ['Tagebuch', 'Reise', 'Üben', 'Bibliothek', 'Ich']) await expect(tabbar.getByRole('button', { name, exact: true })).toBeVisible();
  // Trip, Practice, Me
  await tabbar.getByRole('button', { name: 'Reise', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Dein Pfad' })).toBeVisible();
  await tabbar.getByRole('button', { name: 'Üben', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Üben' })).toBeVisible();
  await expect(page.getByText('Zusätzliches Üben, wann immer du magst.')).toBeVisible();
  await tabbar.getByRole('button', { name: 'Ich', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Dein Fortschritt' })).toBeVisible();
  // a session card
  await tabbar.getByRole('button', { name: 'Tagebuch', exact: true }).click();
  await page.getByTestId('start').click();
  await page.locator('[data-testid="place-go"], [data-testid="lesson"]').first().waitFor();
  if (await page.getByTestId('place-go').isVisible()) await page.getByTestId('place-go').click();
  await expect(page.getByTestId('floor-opener').locator('.badge')).toHaveText('Hör dir eine Szene an');
  expect(loads).toBe(0);
});

test('switching the study language while on Me stays on Me', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }, { id: 'fr', role: 'study', level: 'beginner' }] });
  // French was last seen on the Journal…
  await switchLang(page, 'fr');
  await page.getByTestId('journal').waitFor();
  await switchLang(page, 'es');
  // …but switching to it on Me keeps Me
  await tab(page, 'Me');
  await page.getByRole('heading', { name: 'Your progress' }).waitFor();
  await switchLang(page, 'fr');
  await expect(page).toHaveURL(/#\/progress$/);
  await expect(page.getByRole('heading', { name: 'Your progress' })).toBeVisible();
});
