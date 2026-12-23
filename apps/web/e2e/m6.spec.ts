// M6 fun and culture layer, ES proof in the browser (ROADMAP M6 acceptance; TEST_PLAN E8, E12): Home plateau
// message, quests and collectibles (step 1); calendar (step 2), culture shelf (step 3) and the practice mock (step 4).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { closeStamp, dump, onboard, openMore, runSession, startSession, switchLang, tab, openMeRows } from './helpers';

const LANG = 'es';

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

/** Writes rows into a store (test-only: e2e code may use browser APIs). */
async function put(page: Page, db: string, store: string, rows: unknown[]): Promise<void> {
  await page.evaluate(
    ([dbName, storeName, data]) =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open(dbName as string);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const d = req.result;
          const tx = d.transaction(storeName as string, 'readwrite');
          for (const r of data as unknown[]) tx.objectStore(storeName as string).put(r);
          tx.oncomplete = () => {
            d.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    [db, store, rows] as const,
  );
}

test('M6 Home: quests for the study pack, plateau message with ≤ 2 actions, collectibles shown calmly, no calm-mode switch', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'A1' }] });
  // quests (§22): ≤ 3, optional, for the ES study pack (behind "More for you", ADR-0048)
  await openMore(page);
  const quests = page.getByTestId('home-quests').getByTestId('quest');
  await expect(quests.first()).toBeVisible();
  expect(await quests.count()).toBeLessThanOrEqual(3);
  await axe(page);
  const rows = (await dump(page, 'lingua-worlds:core', 'quests')) as { params: { lang: string }; status: string }[];
  expect(rows.length).toBeGreaterThan(0);
  expect(rows.every((r) => r.params.lang === LANG && r.status === 'offered')).toBe(true);

  // quest board: accept one (no debt; accepting is optional)
  await openMore(page);
  await page.getByRole('button', { name: 'Quest board' }).click();
  await page.getByRole('heading', { name: 'Quests this week' }).waitFor();
  await page.getByRole('button', { name: "I'm in" }).first().click();
  await expect(page.getByText("You're in. Progress counts either way.")).toBeVisible();
  await axe(page);

  // plateau (§18): an active state (two stuck weeks) shows the positive message with ≤ 2 actions; "Not now" dismisses
  const profileId = ((await dump(page, 'lingua-worlds:core', 'profiles')) as { id: string }[])[0]!.id;
  const weekKey = ((await dump(page, `lingua-worlds:lang-${LANG}`, 'plateauState')) as { weekKey: string }[])[0]!.weekKey;
  await put(page, `lingua-worlds:lang-${LANG}`, 'plateauState', [{ profileId, skill: 'reading', status: 'active', actions: ['stretch-week', 're-probe'], actionCursor: 2, weekKey, updatedAt: Date.now() }]);
  // a finished audio episode earns the first-audio collectible (variety, not volume)
  await put(page, 'lingua-worlds:core', 'sessions', [{ id: 'e2e-audio', profileId, dayKey: weekKey, startedAt: Date.now() - 60_000, plannedMinutes: 10, actualMinutes: 10, context: 'walk', mode: 'audio', langs: [LANG], soundOff: false, blocks: [], explanation: [], completed: true, endedEarly: false }]);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  const plateau = page.getByTestId('plateau');
  await expect(plateau).toContainText('Time for a new challenge?');
  expect(await plateau.getByRole('button').count()).toBe(3); // 2 actions + "Not now"
  await openMore(page);
  await expect(page.getByTestId('collectible-new')).toContainText('New in your collection');
  await expect(page.getByTestId('home-collectibles')).toContainText('Mosaic: 1');
  await axe(page);
  await plateau.getByRole('button', { name: 'Stretch week: new items a bit harder for 7 days' }).click();
  await expect(plateau).toHaveCount(0);
  const st = (await dump(page, `lingua-worlds:lang-${LANG}`, 'plateauState')) as { skill: string; status: string }[];
  expect(st.find((r) => r.skill === 'reading')!.status).toBe('cooldown');
  const settings = (await dump(page, 'lingua-worlds:core', 'settings')) as { key: string; value: { until: number } }[];
  expect(settings.find((r) => r.key === `stretch:${LANG}`)!.value.until).toBeGreaterThan(Date.now());

  // collectibles page (Progress): the mosaic piece with its micro-lesson
  await tab(page, 'Me');
  await openMeRows(page);
  // one collectible source (the world's drawn pieces): exactly one mosaic tile is earned
  await expect(page.getByTestId('metaphor').locator('.metaphor-slot[data-earned="true"]')).toHaveCount(1);
  await axe(page);
  await tab(page, 'Journal');

  // the in-app calm-mode switch is gone (ADR-0048 addendum): the quest board has no such toggle
  await openMore(page);
  await page.getByRole('button', { name: 'Quest board' }).click();
  await expect(page.getByLabel(/Calm mode/)).toHaveCount(0);
  await axe(page);
});

test('M6 ES: a finished screen session moves the "screen sessions" quest', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'A1' }] });
  await openMore(page);
  await page.getByRole('button', { name: 'Quest board' }).click();
  const board = page.getByTestId('quest');
  await board.first().waitFor();
  const screenQuest = board.filter({ hasText: 'screen session' });
  const had = (await screenQuest.count()) > 0;
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await startSession(page);
  await runSession(page, LANG);
  await closeStamp(page);
  await page.getByTestId('journal').waitFor();
  await openMore(page);
  if (had) await expect(page.getByTestId('home-quests').filter({ hasText: 'screen session' })).toContainText('1 / 3');
});

test('calendar in December (ADR-0057): the language\'s own region by default; a manual region without events says so; next year is named', async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.install({ time: new Date('2026-12-07T10:00:00') });
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'A1' }] });
  await openMore(page);
  await page.getByRole('button', { name: 'Calendar · español' }).click();
  // the test device (en-US) is outside this pack's regions, but the default is the language's own regions (Spain and
  // Mexico, owner decision 7 Dec 2026): Guadalupe (12 Dec, Mexico) is already in the window
  await expect(page.getByLabel('Region')).toHaveValue('');
  await expect(page.getByLabel('Region').locator('option').first()).toHaveText(/Spain, Mexico/);
  await expect(page.getByTestId('calendar-now').getByTestId('calendar-event').filter({ hasText: 'Guadalupe' })).toBeVisible();
  await expect(page.getByTestId('calendar-other-region')).toHaveCount(0);
  const reyes = page.getByTestId('calendar-next').getByTestId('calendar-event').filter({ hasText: 'Día de Reyes' });
  await expect(reyes).toContainText(/2027/);
  await expect(page.getByTestId('calendar-next').getByTestId('calendar-event').first()).toContainText(/2027|December/);
  await axe(page);
  // the device region stays a manual choice; the pack has nothing for it: a calm hint names its regions, no empty heading
  await page.getByLabel('Region').selectOption('US');
  await expect(page.getByTestId('calendar-other-region')).toContainText('Spain');
  await expect(page.getByRole('heading', { name: 'Coming up' })).toHaveCount(0);
  await axe(page);
  const pl = (await dump(page, 'lingua-worlds:core', 'profileLangs')) as { lang: string; calendarRegion?: string }[];
  expect(pl.find((r) => r.lang === LANG)!.calendarRegion).toBe('US');
  // back to the language's own region: the remembered choice is cleared
  await page.getByLabel('Region').selectOption('');
  await expect(page.getByTestId('calendar-other-region')).toHaveCount(0);
  await expect(reyes).toBeVisible();
});

test('calendar default region follows the study language (ADR-0057): fresh profile in ja shows Japan, es shows Spain and Mexico, picker untouched', async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.install({ time: new Date('2026-12-07T10:00:00') });
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }, { id: LANG, role: 'study', level: 'A1' }] });
  await switchLang(page, 'ja');
  await openMore(page);
  await page.getByRole('button', { name: 'Calendar · 日本語' }).click();
  await expect(page.getByLabel('Region').locator('option').first()).toHaveText(/Japan/);
  await expect(page.getByTestId('calendar-next').getByTestId('calendar-event').filter({ hasText: '大晦日' })).toBeVisible();
  await expect(page.getByTestId('calendar-other-region')).toHaveCount(0);
  await axe(page);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  await switchLang(page, LANG);
  await openMore(page);
  await page.getByRole('button', { name: 'Calendar · español' }).click();
  await expect(page.getByLabel('Region').locator('option').first()).toHaveText(/Spain, Mexico/);
  await expect(page.getByTestId('calendar-next').getByTestId('calendar-event').filter({ hasText: 'Día de Reyes' })).toBeVisible();
  // Spanish defaults to Spain and Mexico (owner decision 7 Dec 2026): Mexico's Guadalupe (12 Dec) is already in the window
  await expect(page.getByTestId('calendar-now').getByTestId('calendar-event').filter({ hasText: 'Guadalupe' })).toBeVisible();
  await expect(page.getByTestId('calendar-other-region')).toHaveCount(0);
  await axe(page);
  const pl = (await dump(page, 'lingua-worlds:core', 'profileLangs')) as { lang: string; calendarRegion?: string }[];
  expect(pl.every((r) => r.calendarRegion === undefined)).toBe(true);
});

test('M6 ES calendar: region override, Reyes in the Home strip, Semana Santa via the Easter rule, archive open', async ({ page }) => {
  test.setTimeout(240_000);
  await page.clock.install({ time: new Date('2027-01-03T10:00:00') });
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'A1' }] });
  // Spain is part of the default (ADR-0057: Spain and Mexico); picking it explicitly is remembered as a manual choice
  await openMore(page);
  await page.getByRole('button', { name: 'Calendar · español' }).click();
  await page.getByLabel('Region').selectOption('ES');
  const reyes = page.getByTestId('calendar-now').getByTestId('calendar-event').filter({ hasText: 'Día de Reyes' });
  await expect(reyes).toBeVisible();
  await expect(reyes).toContainText('in 3 days');
  await expect(page.getByTestId('calendar-next')).toContainText('Semana Santa');
  await expect(page.getByTestId('calendar-next').getByTestId('calendar-event').filter({ hasText: 'Semana Santa' })).toContainText(/March 21|21 March/);
  await expect(page.getByTestId('calendar-next')).not.toContainText('Día de Muertos');
  await expect(page.getByText('Written by AI · not yet checked')).toBeVisible();
  await page.getByText('Earlier (still open)').click();
  await expect(page.getByTestId('calendar-archive')).toContainText('Navidad');
  await axe(page);
  const pl = (await dump(page, 'lingua-worlds:core', 'profileLangs')) as { lang: string; calendarRegion?: string }[];
  expect(pl.find((r) => r.lang === LANG)!.calendarRegion).toBe('ES');
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  // day 1 is calm (owner decision 11 Dec 2026): the "this week" strip appears after the first visit
  await tab(page, 'Journal');
  await expect(page.getByTestId('culture-strip')).toHaveCount(0);
  await startSession(page, 2);
  await runSession(page, LANG);
  await closeStamp(page);
  const strip = page.getByTestId('culture-strip');
  await expect(strip).toContainText('This week:');
  await expect(strip.getByRole('button', { name: 'Día de Reyes' })).toHaveAttribute('lang', 'es-ES');
  await axe(page);
  // Mexico: Reyes is Spain-scoped in this pack, so it leaves the strip
  await strip.getByRole('button', { name: 'Día de Reyes' }).click();
  await page.getByLabel('Region').selectOption('MX');
  await expect(page.getByTestId('calendar-now')).toHaveCount(0);
  await expect(page.getByText('Nothing special around now.')).toBeVisible();
});

test('M6 ES culture shelf: the session culture line is on the shelf, re-readable and re-listenable; first culture piece', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'A1' }] });
  await openMore(page);
  await page.getByRole('button', { name: 'Culture shelf · español' }).click();
  await expect(page.getByTestId('shelf-empty')).toBeVisible();
  await axe(page);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  let cultureText = '';
  await startSession(page);
  const r = await runSession(page, LANG, {
    onFloor: async (kind) => {
      if (kind === 'culture') cultureText = (await page.getByTestId('floor-culture').locator('.tl').first().textContent()) ?? '';
    },
  });
  expect(r.floor).toContain('culture');
  await closeStamp(page);
  const seen = (await dump(page, `lingua-worlds:lang-${LANG}`, 'seen')) as { contentId: string; count: number }[];
  expect(seen).toHaveLength(1);
  await openMore(page);
  await page.getByRole('button', { name: 'Culture shelf · español' }).click();
  const item = page.getByTestId('shelf-item');
  await expect(item).toHaveCount(1);
  if (cultureText) await expect(item.locator('.tl')).toHaveText(cultureText);
  await expect(item.locator('.tl')).toHaveAttribute('lang', 'es-ES');
  const listen = item.getByRole('button', { name: '▶ Listen' });
  if (await listen.isVisible()) {
    await listen.click();
    await expect(listen).toBeEnabled({ timeout: 15_000 });
  }
  await item.getByText('Meaning', { exact: true }).click();
  await axe(page);
  // re-reading changes nothing
  expect(((await dump(page, `lingua-worlds:lang-${LANG}`, 'seen')) as { count: number }[])[0]!.count).toBe(seen[0]!.count);
  await page.getByRole('button', { name: 'Back', exact: true }).click();
  // the first culture line met is a variety collectible
  await openMore(page);
  await expect(page.getByTestId('home-collectibles')).toContainText('Mosaic: 1');
  const col = (await dump(page, 'lingua-worlds:core', 'collectibles')) as { source: string }[];
  expect(col.map((c) => c.source)).toContain('first-culture-session');
});

/** Marks every ES seed unit as met (cards) so the practice mock has enough material without running many sessions. */
async function seedMet(page: Page): Promise<string> {
  const profileId = ((await dump(page, 'lingua-worlds:core', 'profiles')) as { id: string }[])[0]!.id;
  // the pack's content is installed asynchronously after onboarding: wait for it before marking units as met
  await expect.poll(async () => ((await dump(page, `lingua-worlds:lang-${LANG}`, 'c_units')) as unknown[]).length, { timeout: 15_000 }).toBeGreaterThan(0);
  const units = (await dump(page, `lingua-worlds:lang-${LANG}`, 'c_units')) as { id: string }[];
  const now = Date.now();
  await put(page, `lingua-worlds:lang-${LANG}`, 'cards', units.map((u) => ({ profileId, unitId: u.id, facet: 'R', status: 'active', state: 2, due: now + 5 * 86_400_000, stability: 5, difficulty: 5, elapsedDays: 1, scheduledDays: 5, reps: 2, lapses: 0, learningSteps: 0, lastReview: now - 86_400_000, schedulerVersion: 'e2e', paramsGroup: 'default', lapseRescueOffered: 0, updatedAt: now })));
  return profileId;
}

test('M6 ES mock exam: MC only in the exam room; answers are mock events (weight 0.3), cards and mastery unchanged', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'A1' }] });
  const profileId = await seedMet(page);
  const cardsBefore = JSON.stringify(await dump(page, `lingua-worlds:lang-${LANG}`, 'cards'));
  const logBefore = ((await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as unknown[]).length;
  await openMore(page);
  await page.getByRole('button', { name: 'Exam practice · español' }).click();
  await expect(page.getByTestId('exam-banner')).toHaveText('Exam practice does not change your reviews or mastery.');
  await expect(page.getByText('A practice mock, not an official exam format.')).toBeVisible();
  await expect(page.getByText('Written by AI · not yet checked')).toBeVisible();
  await axe(page);
  await page.getByTestId('exam-start').click();
  await page.getByTestId('exam-item').waitFor();
  await expect(page.getByTestId('exam-prompt')).toHaveAttribute('lang', 'es-ES');
  await axe(page);
  let asked = 0;
  while (await page.getByTestId('exam-item').isVisible()) {
    const opts = page.getByTestId('exam-option');
    await expect(opts).toHaveCount(4);
    await opts.first().click();
    await page.getByTestId('exam-feedback').waitFor();
    if (asked === 0) await axe(page);
    asked++;
    await page.getByTestId('exam-next').click();
  }
  expect(asked).toBeGreaterThanOrEqual(5);
  await expect(page.getByTestId('exam-result')).toBeVisible();
  await expect(page.getByTestId('exam-section-words')).toBeVisible();
  await axe(page);
  const log = (await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as { kind: string; evidenceWeight: number; masteryEligible: boolean; rating?: number; taskFormat?: string; profileId: string }[];
  const mocks = log.slice(logBefore);
  expect(mocks).toHaveLength(asked);
  for (const e of mocks) expect(e).toMatchObject({ kind: 'mock', evidenceWeight: 0.3, masteryEligible: false, taskFormat: 'choice', profileId });
  expect(mocks.every((e) => e.rating === undefined)).toBe(true);
  expect(JSON.stringify(await dump(page, `lingua-worlds:lang-${LANG}`, 'cards'))).toBe(cardsBefore);
  expect(await dump(page, `lingua-worlds:lang-${LANG}`, 'mastery')).toEqual([]);
});

test('M6 ES mock exam, timed: an answer after the deadline ends the set calmly and records nothing more', async ({ page }) => {
  test.setTimeout(120_000);
  await page.clock.install({ time: new Date('2026-12-03T10:00:00') });
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'A1' }] });
  await seedMet(page);
  await openMore(page);
  await page.getByRole('button', { name: 'Exam practice · español' }).click();
  await page.getByLabel(/Timed/).check();
  await page.getByTestId('exam-start').click();
  await page.getByTestId('exam-item').waitFor();
  await page.clock.fastForward('20:00');
  await page.getByTestId('exam-option').first().click();
  await expect(page.getByTestId('exam-result')).toContainText('Time is up');
  await axe(page);
  const log = (await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as { kind: string }[];
  expect(log.filter((e) => e.kind === 'mock')).toHaveLength(0);
});

test('M6 ES proof: story season — chapters never locked, chapter 1 playable incl. audio, skip to scene, done/skipped marks; no evidence', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'A1' }] });
  await openMore(page);
  await page.getByTestId('home-story').click();
  await expect(page.getByTestId('story-season')).toBeVisible();
  const chapters = page.getByTestId('story-chapter');
  await expect(chapters).toHaveCount(8);
  await expect(chapters.first()).toHaveAttribute('data-state', 'open');
  await axe(page);
  // never locked by time: the last chapter opens straight away
  await chapters.last().getByRole('button').click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('8');
  await page.getByTestId('story-skip').click();
  await expect(chapters.last()).toHaveAttribute('data-state', 'skipped');
  // chapter 1: episode lines with TL lang, audio plays line by line
  await chapters.first().getByRole('button').click();
  const line = page.getByTestId('story-line').first();
  await expect(line.locator('.tl')).toHaveAttribute('lang', 'es-ES');
  await page.getByTestId('story-play').click();
  await expect(page.getByTestId('story-line').first()).toHaveAttribute('aria-current', 'true');
  await expect(page.getByTestId('story-line').nth(1)).toHaveAttribute('aria-current', 'true', { timeout: 15_000 });
  await page.getByTestId('story-stop').click();
  await page.getByRole('button', { name: 'Speaking scene' }).first().click();
  await page.getByTestId('story-model').click();
  await expect(page.getByTestId('story-speaking').locator('.tl')).toHaveCount(2);
  await expect(page.getByTestId('story-reading').locator('.tl').first()).toBeVisible();
  await axe(page);
  await page.getByTestId('story-done').click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('2');
  await page.getByRole('button', { name: /Un verano|Back/ }).first().click();
  await expect(chapters.first()).toHaveAttribute('data-state', 'done');
  // listening and reading wrote no evidence and no culture-shelf row
  expect(await dump(page, `lingua-worlds:lang-${LANG}`, 'events')).toHaveLength(0);
});
