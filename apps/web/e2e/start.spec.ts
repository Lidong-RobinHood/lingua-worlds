// ADR-0086 "3-tap start" (owner decision 18 Dec 2026): the first run as a ticket booking — Welcome (train, name, one
// gold Board) → tap 1 where to → tap 2 how much you know → tap 3 the ticket's Board → the first lesson. ES is the proof
// pack (golden rule 2); JA takes the "I know a lot" path. Axe in light and dark on every step; the app language
// follows the device (de-DE → German).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump } from './helpers';

async function axeBoth(page: Page) {
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${mode} ${v.id}: ${v.help}`)).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });
}

const langsOf = async (page: Page) => (await dump(page, 'lingua-worlds:core', 'profileLangs')) as { lang: string; role: string; selfRatedLevel?: string }[];

test('ES: fresh device → Welcome → Español → New to it → Board → the first lesson card, 3 taps after Welcome', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('./');
  const welcome = page.getByTestId('start-welcome');
  await welcome.waitFor();
  await expect(welcome.getByRole('heading', { level: 1 })).toHaveText('Lingua Worlds');
  // one main action; the backup import is a small link; the Day/Night switch has its place top right
  await expect(page.getByTestId('start-board')).toContainText('Board');
  await expect(page.getByRole('button', { name: 'Import a backup file' })).toBeVisible();
  const slot = (await page.getByTestId('mode-slot').boundingBox())!;
  expect(slot.x + slot.width).toBeGreaterThan(page.viewportSize()!.width - 40);
  expect(slot.y).toBeLessThan(80);
  // ADR-0085 on Welcome: one tap switches the day train to the night train, before any profile exists
  await page.emulateMedia({ colorScheme: 'light' });
  const toggle = page.getByTestId('mode-slot').getByTestId('welcome-mode-toggle');
  await expect(toggle).toBeVisible();
  await expect(page.locator('html')).not.toHaveAttribute('data-mode', 'dark');
  await toggle.click();
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'dark');
  await page.getByTestId('welcome-mode-toggle').click();
  await expect(page.locator('html')).not.toHaveAttribute('data-mode', 'dark');
  // privacy behind a small ⓘ
  await page.getByTestId('start-private').click();
  await expect(page.getByTestId('start-private-sheet')).toContainText('stays on this device');
  await page.getByTestId('start-private-sheet').getByTestId('sheet-close').click();
  await axeBoth(page);
  await page.getByTestId('start-board').click();

  let taps = 0;
  // tap 1: where to — big ticket cards with the language in its own script
  await page.getByTestId('start-learn').waitFor();
  await expect(page.getByTestId('pack-es').locator('[lang]').first()).toHaveText('español');
  await expect(page.getByRole('progressbar', { name: 'Step 1 of 3' })).toBeVisible();
  await axeBoth(page);
  await page.getByTestId('pack-es').click();
  taps++;
  // tap 2: how much you know
  await page.getByTestId('start-level').waitFor();
  await expect(page.getByTestId('start-level-new')).toContainText('New to it');
  await expect(page.getByTestId('start-level-bit')).toContainText('I know a bit');
  await expect(page.getByTestId('start-level-lot')).toContainText('I know a lot');
  await axeBoth(page);
  await page.getByTestId('start-level-new').click();
  taps++;
  // tap 3: the ticket and Board
  await page.getByTestId('start-ticket').waitFor();
  await expect(page.getByTestId('start-ticket-level')).toHaveText('New to it');
  await expect(page.getByTestId('start-ticket')).toContainText('2 min');
  await axeBoth(page);
  await page.getByTestId('start-go').click();
  taps++;
  await page.getByTestId('lesson').waitFor();
  await page.getByTestId('floor-opener').waitFor();
  expect(taps).toBe(3);
  expect((await langsOf(page)).map((l) => [l.lang, l.role, l.selfRatedLevel])).toEqual([['es', 'study', undefined]]);
});

test('ES: "I know a bit" seeds the pack\'s first level; "Not sure — check my level" boards the level check', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('./');
  await page.getByTestId('start-board').click();
  await page.getByTestId('pack-es').click();
  await page.getByTestId('start-level-bit').click();
  await expect(page.getByTestId('start-ticket-level')).toHaveText('A1');
  // back to tap 2 and the full list
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByTestId('start-level-lot').click();
  await expect(page.getByTestId('level-es').getByRole('button')).not.toHaveCount(0);
  await axeBoth(page);
  await page.getByTestId('start-check').click();
  await expect(page.getByTestId('start-ticket-level')).toHaveText('Level check first');
  await expect(page.getByTestId('start-go')).toContainText('Level check');
  await page.getByTestId('start-go').click();
  // the existing placement check (ALGORITHMS §6.4a): offered, never forced
  await page.getByRole('button', { name: 'Begin' }).waitFor();
  expect((await langsOf(page)).map((l) => [l.lang, l.selfRatedLevel])).toEqual([['es', undefined]]);
});

test('JA: "I know a lot" → N2 (≈ B1–B2) → Board → the first lesson; the self-rating is a prior, nothing mastered', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('./');
  await page.getByTestId('start-board').click();
  await expect(page.getByTestId('pack-ja').locator('[lang]').first()).toHaveText('日本語');
  await page.getByTestId('pack-ja').click();
  await page.getByTestId('start-level-lot').click();
  await page.getByTestId('start-more').waitFor();
  await axeBoth(page);
  await page.getByTestId('level-ja').getByRole('button', { name: 'N2 (≈ B1–B2)', exact: true }).click();
  await expect(page.getByTestId('start-ticket-level')).toHaveText('N2 (≈ B1–B2)');
  await axeBoth(page);
  await page.getByTestId('start-go').click();
  await page.getByTestId('lesson').waitFor();
  expect((await langsOf(page)).map((l) => [l.lang, l.role, l.selfRatedLevel])).toEqual([['ja', 'study', 'N2']]);
  expect(await dump(page, 'lingua-worlds:lang-ja', 'mastery')).toEqual([]);
});

test.describe('app language from the device', () => {
  test.use({ locale: 'de-DE' });
  test('de-DE → German start; the globe switches to English', async ({ page }) => {
    await page.goto('./');
    await expect(page.getByTestId('start-board')).toContainText('Einsteigen');
    await axeBoth(page);
    await page.getByTestId('start-globe').click();
    await page.getByTestId('start-lang-sheet').getByRole('radio', { name: 'English' }).click();
    await expect(page.getByTestId('start-board')).toContainText('Board');
    await page.getByTestId('start-board').click();
    await page.getByTestId('pack-es').click();
    await page.getByTestId('start-level-new').click();
    await page.getByTestId('start-skip').click();
    await page.getByTestId('journal').waitFor();
    const [profile] = (await dump(page, 'lingua-worlds:core', 'profiles')) as { uiLang: string }[];
    expect(profile!.uiLang).toBe('en');
  });
});
