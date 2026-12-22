// ADR-0085 (owner 18 Dec 2026): day train, night train or Auto. One tap on the Journal's sun/moon button switches day
// <-> night; Settings offers Day / Night / Auto (Auto = follow the phone, the default). The choice stays on the device
// and is on the root before the first paint (no flash). The day train has its sunny sky behind the rail, the night
// train its faint stars. Axe in day and night on the Journal, a lesson card, Me and Settings. ES is the proof pack.
// Screenshots: DAY_SHOTS=<dir> E2E_PORT=4530 npx playwright test e2e/day-night.spec.ts --project=chromium
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { closeStamp, endLesson, onboard, pickPlace, runSession, startSession, tab, openMeRows } from './helpers';

test.use({ serviceWorkers: 'block', viewport: { width: 412, height: 839 }, deviceScaleFactor: 2 });

const SHOTS = process.env.DAY_SHOTS;
const shot = async (page: Page, name: string) => {
  if (!SHOTS) return;
  await page.waitForTimeout(250);
  await page.screenshot({ path: `${SHOTS}/${name}.png` });
};

async function axe(page: Page, where: string) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${where} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
}
const html = (page: Page) => page.locator('html');
const stored = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('lingua-worlds:appearance') ?? '{}') as { train?: string });

test('ES: the sun/moon button switches day and night, the choice survives a reload with no flash, Settings shows it', async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await expect(html(page)).toHaveAttribute('data-mode', 'light');
  const toggle = page.getByTestId('mode-toggle');
  // by day the button offers the night train (a moon)
  await expect(toggle).toHaveAccessibleName('Night train');
  const rail = page.getByTestId('rail');
  await expect(rail.locator('.sky-day')).toBeVisible();
  await expect(rail.locator('.sky-night')).toBeHidden();

  await toggle.click();
  await expect(html(page)).toHaveAttribute('data-mode', 'dark');
  await expect(toggle).toHaveAccessibleName('Day train');
  await expect(rail.locator('.sky-night')).toBeVisible();
  await expect(rail.locator('.sky-day')).toBeHidden();
  expect((await stored(page)).train).toBe('night');

  // the first paint already wears the night train while the phone is light: only the pre-paint script runs
  const night = await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  await page.route('**/*', (route) => (route.request().resourceType() === 'script' && !route.request().url().includes('boot-world.js') ? route.abort() : route.continue()));
  await page.reload();
  await expect(html(page)).toHaveAttribute('data-mode', 'dark');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe(night);
  await page.unroute('**/*');
  await page.reload();
  await page.getByTestId('journal').waitFor();
  await expect(html(page)).toHaveAttribute('data-mode', 'dark');

  // Settings: the same choice, Day / Night / Auto
  await page.goto('./#/settings');
  const group = page.getByTestId('appearance').getByRole('group', { name: 'Day or night' });
  await expect(group.getByRole('button')).toHaveText(['Day', 'Night', 'Auto']);
  await expect(group.getByRole('button', { name: 'Night', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await group.getByRole('button', { name: 'Day', exact: true }).click();
  await expect(html(page)).toHaveAttribute('data-mode', 'light');
  // a forced day holds while the phone turns dark
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.waitForTimeout(200);
  await expect(html(page)).toHaveAttribute('data-mode', 'light');

  // Auto follows the phone, live and after a reload
  await group.getByRole('button', { name: 'Auto', exact: true }).click();
  await expect(html(page)).toHaveAttribute('data-mode', 'dark');
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await expect(html(page)).toHaveAttribute('data-mode', 'light');
  expect((await stored(page)).train).toBe('auto');
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.reload();
  await expect(html(page)).toHaveAttribute('data-mode', 'dark');
});

test('ES: axe passes by day and by night on the Journal, a lesson card, Me and Settings; the sky stays off the lesson', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  for (const choice of ['Day', 'Night'] as const) {
    const mode = choice === 'Day' ? 'light' : 'dark';
    await page.goto('./#/settings');
    await page.getByTestId('appearance').getByRole('group', { name: 'Day or night' }).getByRole('button', { name: choice, exact: true }).click();
    await expect(html(page)).toHaveAttribute('data-mode', mode);
    await page.waitForTimeout(300);
    await axe(page, `settings ${mode}`);
    await page.goto('./#/');
    await page.getByTestId('journal').waitFor();
    await page.getByTestId('rail').waitFor();
    await axe(page, `journal ${mode}`);
    await startSession(page, 2);
    await page.locator('main button').first().waitFor();
    // ADR-0092: wait out the "Getting your train ready…" line (axe would read it mid fade-in)
    await expect(page.getByTestId('getting-ready')).toHaveCount(0, { timeout: 30_000 });
    await page.waitForTimeout(400);
    await expect(page.getByTestId('rail-sky')).toHaveCount(0);
    await axe(page, `lesson ${mode}`);
    await endLesson(page);
    await page.getByTestId('journal').waitFor();
    await tab(page, 'Me');
    await openMeRows(page);
    await page.waitForTimeout(300);
    await axe(page, `me ${mode}`);
  }
});

test('high contrast hides the sky under either choice', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce', forcedColors: 'none' });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.getByTestId('mode-toggle').click();
  await expect(html(page)).toHaveAttribute('data-mode', 'dark');
  await page.evaluate(() => document.documentElement.setAttribute('data-contrast', 'high'));
  await expect(page.getByTestId('rail').getByTestId('rail-sky')).toBeHidden();
});

for (const lang of ['es', 'ja'] as const) {
  test(`${lang}: screenshots of the day and night train (only with DAY_SHOTS)`, async ({ page }) => {
    test.skip(!SHOTS, 'screenshots only on request');
    test.setTimeout(240_000);
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
    await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
    await pickPlace(page, 'desk');
    await page.getByTestId('rail').waitFor();
    await shot(page, `${lang}-journal-day`);
    await page.getByTestId('mode-toggle').click();
    await expect(html(page)).toHaveAttribute('data-mode', 'dark');
    await shot(page, `${lang}-journal-night`);
    await page.getByTestId('mode-toggle').click();
    await expect(html(page)).toHaveAttribute('data-mode', 'light');
    await startSession(page, 2);
    await runSession(page, lang);
    await page.getByTestId('stamp-moment').waitFor();
    // after the drive and its puff of steam
    await page.waitForTimeout(4500);
    await shot(page, `${lang}-stamp-day`);
    await closeStamp(page);
    await page.goto('./#/settings');
    await page.getByTestId('appearance').getByRole('group', { name: 'Day or night' }).scrollIntoViewIfNeeded();
    await shot(page, `${lang}-settings-choice`);
  });
}
