// The app shell (ADR-0048 structure, ADR-0056 look): first-win onboarding, tab bar, the Trip tab's course steps, daily goal ring, "My languages" (add later,
// stop studying). Axe in light and dark on the new screens. ES is the proof pack (golden rule 2).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, pickMinutes, runSession, startSession, tab, passOpener } from './helpers';

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}
/** Axe in light and dark; waits for the mode switch and its colour transitions (≤ 240 ms) to settle first. */
async function axeBoth(page: Page) {
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode });
    await page.waitForTimeout(400);
    await axe(page);
  }
  await page.emulateMedia({ colorScheme: 'light' });
}

test('onboarding: Continue stays disabled with a hint until a language is picked', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Let’s start' }).click();
  const cont = page.getByRole('button', { name: 'Continue' });
  await expect(cont).toBeDisabled();
  await expect(page.getByTestId('learn-hint')).toBeVisible();
  await axeBoth(page);
  await page.getByTestId('pack-es').locator('button.choice').click();
  await expect(page.getByTestId('pack-es').locator('button.choice')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('learn-hint')).toHaveCount(0);
  await expect(cont).toBeEnabled();
  // tapping the card again unselects it
  await page.getByTestId('pack-es').locator('button.choice').click();
  await expect(cont).toBeDisabled();
});

test('onboarding first win (ES, taps only): welcome → language → level → 2-minute first lesson → first-win finish → short steps → Journal', async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto('./');
  await page.getByRole('button', { name: 'Let’s start' }).click();
  await page.getByTestId('pack-es').locator('button.choice').click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByTestId('level-es').getByRole('button', { name: 'Just starting', exact: true }).click();
  await axeBoth(page);
  await page.getByRole('button', { name: /Start my first lesson/ }).click();
  // a normal engine session: the immersion floor opener comes first
  await page.getByTestId('floor-opener').waitFor();
  await expect(page.getByTestId('lesson-progress')).toBeVisible();
  await passOpener(page);
  await runSession(page, 'es');
  await expect(page.getByTestId('first-win')).toContainText('first lesson');
  // one source of truth for the daily goal: before the goal step the ring shows the single default (finding 2)
  await expect(page.getByTestId('goal-ring')).toHaveAttribute('data-goal', '10');
  await expect(page.getByRole('button', { name: 'One more' })).toHaveCount(0);
  await axeBoth(page);
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as { completed: boolean; plannedMinutes: number; langs: string[] }[];
  expect(sessions).toEqual([expect.objectContaining({ completed: true, plannedMinutes: 2, langs: ['es'] })]);
  await page.getByRole('button', { name: 'Done' }).click();
  // the remaining questions, one per screen, with a progress bar
  await page.getByRole('heading', { name: 'Daily goal' }).waitFor();
  await expect(page.getByRole('progressbar')).toBeVisible();
  await expect(page.getByRole('radio', { name: /10 min/ })).toHaveAttribute('aria-checked', 'true');
  await page.getByRole('radio', { name: /15 min/ }).click();
  await axeBoth(page);
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByRole('heading', { name: 'Your languages' }).waitFor();
  await axeBoth(page);
  // stopping halfway keeps safe defaults
  await page.getByRole('button', { name: 'Later' }).click();
  await page.getByTestId('journal').waitFor();
  await expect(page.getByTestId('goal-ring')).toHaveAttribute('data-goal', '15');
  const [profile] = (await dump(page, 'lingua-worlds:core', 'profiles')) as { repertoire: { languages: { lang: string; level: string }[] }; uiLang: string; supportLangs?: string[] }[];
  expect(profile!.repertoire.languages.map((l) => `${l.lang}:${l.level}`)).toEqual(['en:native']);
  // ADR-0059: one help language — the app language, no second gloss-language list
  expect(profile!.uiLang).toBe('en');
  expect(profile!.supportLangs).toBeUndefined();
});

test('tab bar: Journal · Trip · Practice · Library · Me; Library links to #/library/<lang>; axe light and dark', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  const bar = page.getByTestId('tabbar');
  await expect(bar.getByRole('button')).toHaveText(['Journal', 'Trip', 'Practice', 'Library', 'Me']);
  await expect(bar.getByRole('button', { name: 'Journal', exact: true })).toHaveAttribute('aria-current', 'page');
  // the Library screen arrives with another branch: only the link is checked here
  await expect(bar.getByRole('button', { name: 'Library', exact: true })).toHaveAttribute('data-href', '#/library/es');
  await axeBoth(page);
  await tab(page, 'Practice');
  await page.getByRole('heading', { name: 'Practice', level: 1 }).waitFor();
  await expect(bar.getByRole('button', { name: 'Practice', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: 'Read & listen' })).toBeVisible();
  await axeBoth(page);
  await tab(page, 'Me');
  await page.getByTestId('progress-es').waitFor();
  await axeBoth(page);
  await tab(page, 'Journal');
  await page.getByTestId('journal').waitFor();
  // full-screen lessons hide the tab bar
  await startSession(page);
  await page.getByTestId('lesson').waitFor();
  await expect(bar).toHaveCount(0);
});

test('leaving a lesson: X and browser back open a calm close sheet; Keep going stays, End for now goes to the Journal (PRODUCT_REVIEW §7)', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await startSession(page);
  await page.getByTestId('floor-opener').waitFor();
  const at = page.url();
  // X → sheet; Keep going closes it and the lesson is still there
  await page.getByRole('button', { name: 'End session' }).click();
  const sheet = page.getByTestId('leave-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('saved');
  await axeBoth(page);
  await sheet.getByRole('button', { name: 'Keep going' }).click();
  await expect(sheet).toHaveCount(0);
  await expect(page.getByTestId('floor-opener')).toBeVisible();
  // Escape and the backdrop close it too
  await page.getByRole('button', { name: 'End session' }).click();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  // browser back → the lesson stays and asks
  await page.goBack();
  await expect(sheet).toBeVisible();
  await expect(page.getByTestId('lesson')).toBeVisible();
  expect(page.url()).toBe(at);
  await page.mouse.click(5, 5); // the backdrop (full width, above the lesson bar)
  await expect(sheet).toHaveCount(0);
  await page.getByRole('button', { name: 'End session' }).click();
  await sheet.getByRole('button', { name: 'End for now' }).click();
  await page.getByTestId('journal').waitFor();
  await expect(page.getByTestId('tabbar')).toBeVisible();
});

test('Trip tab course steps (ES, ADR-0056 phase 4): honest step states, nothing locked; a step opens its sheet with a mixed session and a test-out link', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await tab(page, 'Trip');
  await page.getByRole('heading', { name: 'Your trip' }).waitFor();
  const nodes = page.getByTestId('path-node');
  await expect(nodes.first()).toBeVisible();
  expect(await nodes.count()).toBeGreaterThan(1);
  for (const st of await nodes.evaluateAll((els) => els.map((e) => e.getAttribute('data-state')))) expect(['new', 'learning', 'mastered', 'needs-refresh']).toContain(st);
  await expect(page.locator('[data-testid="path-node"][disabled]')).toHaveCount(0);
  await axeBoth(page);
  await nodes.nth(1).click();
  const sheet = page.getByTestId('path-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet.getByRole('listitem').first()).toBeVisible();
  await expect(sheet.getByRole('button', { name: 'Test me out of this' })).toBeVisible();
  // a real bottom sheet (finding 4): pinned to the bottom edge, actions on screen without scrolling, a close button,
  // the backdrop covers the full width and closes it, Escape closes it
  await expect(sheet.getByRole('button', { name: /Practise/ })).toBeInViewport({ ratio: 1 });
  await expect(sheet.getByRole('button', { name: 'Test me out of this' })).toBeInViewport({ ratio: 1 });
  await expect.poll(() => sheet.evaluate((el) => Math.round(window.innerHeight - el.getBoundingClientRect().bottom))).toBe(0);
  const bd = (await page.getByTestId('sheet-backdrop').boundingBox())!;
  expect(bd.x).toBeLessThanOrEqual(0);
  expect(bd.y).toBeLessThanOrEqual(0);
  expect(bd.width).toBeGreaterThanOrEqual(page.viewportSize()!.width);
  await axeBoth(page);
  await sheet.getByRole('button', { name: 'Close' }).click();
  await expect(sheet).toHaveCount(0);
  await nodes.nth(1).click();
  await page.mouse.click(10, 10);
  await expect(sheet).toHaveCount(0);
  await nodes.nth(1).click();
  await page.keyboard.press('Escape');
  await expect(sheet).toHaveCount(0);
  await nodes.nth(1).click();
  await sheet.getByRole('button', { name: /Practise/ }).click();
  await page.getByTestId('floor-opener').waitFor(); // a normal mixed session (floor intact)
});

// learner check S3: the first lesson wears the journey frame (today's place), and its finish is the journey's calm end —
// no confetti, no mascot, no stamp yet (ADR-0056 P1); a reload on that finish keeps the remaining onboarding steps.
test('first lesson: journey frame and a calm finish; a reload on the finish keeps the onboarding steps (ES)', async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto('./');
  await page.getByRole('button', { name: 'Let’s start' }).click();
  await page.getByTestId('pack-es').locator('button.choice').click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByTestId('level-es').getByRole('button', { name: 'Just starting', exact: true }).click();
  await page.getByRole('button', { name: /Start my first lesson/ }).click();
  await page.getByTestId('floor-opener').waitFor();
  await expect(page.getByTestId('lesson').getByTestId('window-view')).toBeVisible();
  await expect(page.getByTestId('lesson-place')).toContainText('Mercado Central');
  // taps only in the first lesson: the opener's question (if any) has options
  await expect(page.locator('#listen-answer')).toHaveCount(0);
  await passOpener(page);
  await runSession(page, 'es');
  const fin = page.getByTestId('session-finish');
  await expect(fin.getByTestId('first-win')).toContainText('first lesson');
  await expect(page.locator('.rw-confetti')).toHaveCount(0);
  await expect(fin.locator('.mascot-slot, [data-testid="mascot"]')).toHaveCount(0);
  await expect(fin.getByTestId('stamp')).toHaveCount(0);
  await expect(fin.getByTestId('finish-done')).toBeInViewport(); // docked: on the first screen
  await axeBoth(page);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/journey'}/first-lesson-finish.png` });
  await page.reload();
  // still in the welcome: the finish (or straight the next question), never the Journal with the questions skipped
  await expect(page.getByTestId('session-finish').or(page.getByRole('heading', { name: 'Daily goal' }))).toBeVisible();
  await expect(page.getByTestId('journal')).toHaveCount(0);
  if (await page.getByTestId('session-finish').isVisible()) await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('heading', { name: 'Daily goal' }).waitFor();
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as { completed: boolean }[];
  expect(sessions.filter((x) => x.completed)).toHaveLength(1); // the reload did not start a second lesson
});

test('daily goal ring: self-chosen minutes from the Journal sheet', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  const ring = page.getByTestId('goal-ring');
  await expect(ring).toHaveAttribute('data-done', '0');
  await expect(ring).toHaveAttribute('data-goal', '10'); // the onboarding default
  // the ticket talks about today's plan (steps and its own minutes), the time chip about the chosen length — the
  // daily goal is a third, separate number on the ring only (finding 2)
  await expect(page.getByTestId('time-chip')).toHaveText('5 min');
  await expect(page.getByTestId('ticket-ride')).toContainText(/\d+ steps? · about \d+ min/);
  await pickMinutes(page, 15);
  await expect(page.getByTestId('time-chip')).toHaveText('15 min');
  await expect(page.getByTestId('ticket-ride')).toContainText(/\d+ steps? · about \d+ min/);
  await page.getByRole('button', { name: 'Daily goal — change' }).click();
  const sheet = page.getByTestId('goal-sheet');
  await sheet.getByRole('button', { name: '20 min', exact: true }).click();
  await axeBoth(page);
  await sheet.getByRole('button', { name: 'Done', exact: true }).click();
  await expect(ring).toHaveAttribute('data-goal', '20');
  await expect(ring).toHaveAccessibleName('Today: 0 of 20 minutes');
  const settings = (await dump(page, 'lingua-worlds:core', 'settings')) as { key: string; value: unknown }[];
  expect(settings.find((r) => r.key === 'dailyGoal')!.value).toBe(20);
});

// learner check S2-5: the 64 px Journal ring was unreadable ("0 / 10 min" at 6.7 px). The number in the ring is ≥ 16 px;
// "0 / 10 min · Minutes today" is one line beside the ring, ≥ 11 px.
for (const width of [839, 500, 320]) {
  test(`daily goal ring: readable number in the ring, one-line caption beside it (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
    const ring = page.getByTestId('goal-ring');
    const cap = page.getByTestId('goal-caption');
    await ring.scrollIntoViewIfNeeded();
    await expect(cap).toHaveText('0 / 10 min · Minutes today');
    const px = (l: typeof ring) => l.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    expect(await px(page.getByTestId('goal-num'))).toBeGreaterThanOrEqual(16);
    expect(await px(cap.locator('b'))).toBeGreaterThanOrEqual(11);
    const r = (await ring.boundingBox())!;
    const c = (await cap.boundingBox())!;
    expect(c.x).toBeGreaterThanOrEqual(r.x + r.width - 1); // beside, not under
    expect(Math.abs(c.y + c.height / 2 - (r.y + r.height / 2))).toBeLessThan(r.height / 2);
    const fs = await px(cap);
    expect(c.height).toBeLessThan(fs * 2.2); // one line
    expect(await cap.evaluate((e) => e.scrollWidth <= e.clientWidth + 1)).toBe(true); // nothing cut off
    await page.locator('.j-ringrow').first().evaluate((el) => Promise.all(el.getAnimations({ subtree: true }).map((a) => a.finished)));
    if (process.env.SHOTS) await page.locator('.j-ringrow').first().screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/journey'}/goal-ring-${width}.png` });
  });
}

test('My languages: add Spanish after onboarding and start a session with it', async ({ page }) => {
  test.setTimeout(90_000);
  await onboard(page, { packs: [{ id: 'fr', role: 'study', level: 'B1' }] });
  await page.getByTestId('lang-switch').click();
  await page.getByTestId('lang-sheet').getByRole('button', { name: 'Add a language' }).click();
  const add = page.getByTestId('add-lang');
  await add.waitFor();
  await add.getByTestId('add-es').click();
  await add.getByRole('button', { name: 'Just starting', exact: true }).click();
  await axeBoth(page);
  await add.getByRole('button', { name: 'Add', exact: true }).click();
  await page.getByTestId('lang-added').waitFor({ timeout: 30_000 });
  await expect(page.getByTestId('mylang-es')).toBeVisible();
  const langs = (await dump(page, 'lingua-worlds:core', 'profileLangs')) as { lang: string; role: string; enabled: boolean }[];
  expect(langs.find((l) => l.lang === 'es')).toMatchObject({ role: 'study', enabled: true });
  await page.getByTestId('lang-added').getByRole('button', { name: /Start a lesson/ }).click();
  await page.getByTestId('floor-opener').waitFor({ timeout: 30_000 });
  await page.getByRole('button', { name: 'End session' }).click();
  await page.getByTestId('leave-sheet').getByRole('button', { name: 'End for now' }).click();
  await page.getByTestId('journal').waitFor();
  // Today now offers both languages in the switcher
  await page.goto('./#/');
  await page.getByTestId('lang-switch').click();
  await expect(page.getByTestId('lang-es')).toBeVisible();
  await page.getByTestId('sheet-close').click();
  // adding a language never changes the daily goal (it used to jump to the summed weekly targets)
  await expect(page.getByTestId('goal-ring')).toHaveAttribute('data-goal', '10');
});

test('My languages: "Stop studying" keeps the data, leaves the plan, and "Study again" brings it back', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'fr', role: 'study', level: 'B1' }, { id: 'es', role: 'study', level: 'beginner' }] });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('button', { name: 'My languages' }).click();
  await page.getByTestId('mylang-es').getByRole('button', { name: 'Stop studying' }).click();
  const sheet = page.getByTestId('stop-lang');
  await expect(sheet).toContainText('Everything you learned is kept');
  await axeBoth(page);
  await sheet.getByRole('button', { name: 'Stop studying' }).click();
  await expect(page.getByTestId('stopped-es')).toBeVisible();
  await expect(page.getByTestId('mylang-es')).toHaveCount(0);
  // the last active language cannot be stopped
  await expect(page.getByTestId('mylang-fr').getByRole('button', { name: 'Stop studying' })).toBeDisabled();
  const langs = (await dump(page, 'lingua-worlds:core', 'profileLangs')) as { lang: string; enabled: boolean }[];
  expect(langs.find((l) => l.lang === 'es')!.enabled).toBe(false);
  await page.goto('./#/');
  await page.getByTestId('journal').waitFor();
  await page.getByTestId('lang-switch').click();
  await expect(page.getByTestId('lang-fr')).toBeVisible();
  await expect(page.getByTestId('lang-es')).toHaveCount(0);
  await page.getByTestId('sheet-close').click();
  await page.goto('./#/languages');
  await page.getByTestId('stopped-es').getByRole('button', { name: 'Study again' }).click();
  await expect(page.getByTestId('mylang-es')).toBeVisible();
});
