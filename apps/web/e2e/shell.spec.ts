// The app shell (ADR-0048 structure, ADR-0056 look): the 3-tap start (ADR-0086), tab bar, the Trip tab's course steps, daily goal ring, "My languages" (add later,
// stop studying). Axe in light and dark on the new screens. ES is the proof pack (golden rule 2).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, pickMinutes, runSession, startSession, tab, passOpener, openAllStops, openMeRows, openPracticeMore } from './helpers';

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

test('3-tap start (ADR-0086, ADR-0089): Where to holds only the destination cards (with the city\'s reading); a tap goes to the level', async ({ page }) => {
  await page.goto('./');
  await page.getByTestId('start-board').click();
  await page.getByTestId('start-learn').waitFor();
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0);
  // ADR-0089: "Just try it" lives in My languages now (ADR-0029 kept: a tried language stays out of the plan)
  await expect(page.getByTestId('start-trial')).toHaveCount(0);
  // a beginner gets the reading of a target-language city name (京都 · Kyoto)
  await expect(page.getByTestId('pack-ja')).toContainText('京都');
  await expect(page.getByTestId('pack-ja')).toContainText('Kyoto');
  await axeBoth(page);
  await page.getByTestId('pack-es').click();
  await page.getByTestId('start-level').waitFor();
});

test('first run (ES, taps only): Welcome → Board → Español → New to it → Board → 2-minute first lesson → finish → the Journal', async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto('./');
  await page.getByTestId('start-board').click();
  await page.getByTestId('pack-es').click();
  await page.getByTestId('start-level-new').click();
  await axeBoth(page);
  await page.getByTestId('start-go').click();
  // a normal engine session: the immersion floor opener comes first
  await page.getByTestId('floor-opener').waitFor();
  await expect(page.getByTestId('lesson-progress')).toBeVisible();
  await passOpener(page);
  await runSession(page, 'es');
  // ADR-0089 (Fable item 4): the very first lesson ends on the stamp moment — the first stamp and gold Board
  const moment = page.getByTestId('stamp-moment');
  await expect(moment.getByTestId('stamp')).toBeVisible();
  await expect(moment.getByTestId('stamp-next')).toHaveText('Board');
  // one source of truth for the daily goal: the ring shows the single default (finding 2); a lesson is at least 1 min
  await expect(page.getByTestId('goal-ring')).toHaveAttribute('data-goal', '10');
  await expect.poll(async () => Number(await page.getByTestId('goal-ring').getAttribute('data-done'))).toBeGreaterThanOrEqual(1);
  await expect(page.getByRole('button', { name: 'One more' })).toHaveCount(0);
  await axeBoth(page);
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as { completed: boolean; plannedMinutes: number; langs: string[] }[];
  expect(sessions).toEqual([expect.objectContaining({ completed: true, plannedMinutes: 2, langs: ['es'] })]);
  expect(await dump(page, 'lingua-worlds:lang-es', 'stamps')).toHaveLength(1);
  await moment.getByTestId('stamp-close').click();
  // ADR-0086: no more questions after the first lesson — straight to the Journal; ADR-0089: no "What's new" for a new learner
  await page.getByTestId('journal').waitFor();
  await expect(page.getByTestId('whats-new')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Daily goal' })).toHaveCount(0);
  const [profile] = (await dump(page, 'lingua-worlds:core', 'profiles')) as { repertoire: { languages: { lang: string; level: string }[] }; uiLang: string; supportLangs?: string[] }[];
  expect(profile!.repertoire.languages.map((l) => `${l.lang}:${l.level}`)).toEqual(['en:native']);
  // ADR-0059: one help language — the app language, no second gloss-language list
  expect(profile!.uiLang).toBe('en');
  expect(profile!.supportLangs).toBeUndefined();
});

test('Settings keeps what left the first run (ADR-0086): daily goal, languages you know, keep my data, AI, app language', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByRole('heading', { name: 'Settings' }).waitFor();
  await expect(page.getByRole('group', { name: 'App language' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Set up AI & speech/ })).toBeVisible();
  await expect(page.getByTestId('persist-status')).toBeVisible();
  const goal = page.getByTestId('daily-goal-setting');
  await expect(goal.getByRole('button', { name: '10 min', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await goal.getByRole('button', { name: '15 min', exact: true }).click();
  await expect(goal.getByRole('button', { name: '15 min', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await axeBoth(page);
  await page.getByTestId('known-row').click();
  await page.getByRole('heading', { name: 'Languages you know' }).waitFor();
  await expect(page.getByTestId('rep-en')).toBeVisible();
  await axeBoth(page);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await page.getByTestId('journal').waitFor();
  await expect(page.getByTestId('goal-ring')).toHaveAttribute('data-goal', '15');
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
  await openPracticeMore(page);
  await page.getByRole('heading', { name: 'Revise', level: 1 }).waitFor();
  await expect(bar.getByRole('button', { name: 'Practice', exact: true })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByRole('button', { name: 'Read & listen' })).toBeVisible();
  await axeBoth(page);
  await tab(page, 'Me');
  await openMeRows(page);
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
  await openAllStops(page);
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
  await expect(sheet.getByRole('button', { name: /Board/ })).toBeInViewport({ ratio: 1 });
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
  await sheet.getByRole('button', { name: /Board/ }).click();
  await page.getByTestId('floor-opener').waitFor(); // a normal mixed session (floor intact)
});

// learner check S3: the first lesson wears the journey frame (today's place). ADR-0089 (Fable item 4): it ends on the stamp
// moment (the first stamp, the train leaving the departure station); a reload there never starts a second lesson.
test('first lesson: journey frame and the first stamp; a reload on the end goes on to the Journal (ES)', async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto('./');
  await page.getByTestId('start-board').click();
  await page.getByTestId('pack-es').click();
  await page.getByTestId('start-level-new').click();
  await page.getByTestId('start-go').click();
  await page.getByTestId('floor-opener').waitFor();
  await expect(page.getByTestId('lesson').getByTestId('window-view')).toBeVisible();
  await expect(page.getByTestId('lesson-place')).toContainText('Mercado Central');
  // taps only in the first lesson: the opener's question (if any) has options
  await expect(page.locator('#listen-answer')).toHaveCount(0);
  await passOpener(page);
  await runSession(page, 'es');
  const moment = page.getByTestId('stamp-moment');
  await expect(moment).toHaveAttribute('data-place', 'es.place.valencia-mercado');
  await expect(moment.getByTestId('stamp')).toBeVisible();
  // the train leaves the departure station (the rail starts at Madrid)
  await expect(moment.getByTestId('stamp-rail')).toContainText('Madrid');
  await expect(moment.locator('.mascot-slot, [data-testid="mascot"]')).toHaveCount(0);
  await expect(moment.getByTestId('stamp-next')).toBeInViewport(); // docked: on the first screen
  await axeBoth(page);
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/journey'}/first-lesson-finish.png` });
  await page.reload();
  // the stamp moment (or straight the Journal), never a second lesson
  await expect(page.getByTestId('stamp-moment').or(page.getByTestId('journal'))).toBeVisible();
  if (await page.getByTestId('stamp-moment').isVisible()) await page.getByTestId('stamp-close').click();
  await page.getByTestId('journal').waitFor();
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as { completed: boolean }[];
  expect(sessions.filter((x) => x.completed)).toHaveLength(1); // the reload did not start a second lesson
  expect(await dump(page, 'lingua-worlds:lang-es', 'stamps')).toHaveLength(1); // nor a second stamp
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

// learner check S2-5: the 64 px Journal ring was unreadable ("0 / 10 min" at 6.7 px). The number in the ring is ≥ 16 px.
// Design A (ADR-0083): the ring sits on the ticket's stub with no caption (its accessible name says it in words); the
// "n / goal min" line shows under the ring at the end of a lesson.
for (const width of [839, 500, 320]) {
  test(`daily goal ring: readable number in the ring on the ticket (${width} px)`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
    const ticket = page.getByTestId('ticket');
    const ring = ticket.getByTestId('goal-ring');
    await expect(ring).toHaveAccessibleName('Today: 0 of 10 minutes');
    const px = (l: typeof ring) => l.evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    expect(await px(ring.getByTestId('goal-num'))).toBeGreaterThanOrEqual(16);
    const r = (await ring.boundingBox())!;
    const t = (await ticket.boundingBox())!;
    expect(r.x).toBeGreaterThanOrEqual(t.x);
    expect(r.x + r.width).toBeLessThanOrEqual(t.x + t.width + 1); // inside the ticket
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    if (process.env.SHOTS) await ticket.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/journey'}/goal-ring-${width}.png` });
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
