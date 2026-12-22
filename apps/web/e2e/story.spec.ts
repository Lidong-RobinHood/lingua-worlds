// ADR-0062 the story red thread ("the guide's letter", owner decision 9 Dec 2026), shown four ways: the chapter card
// at the top of the Journal with ONE next step; the guide's scenes at the start (a fold above the lesson's first card —
// ADR-0089: Board goes straight in — and on the place screen) and end (stamp moment) of a chapter, target language
// first; the chapter on the Trip map (visits close it, upcoming cities "coming", never a lock); and the first-day tour
// (three skippable tips since ADR-0089, not a modal, kept across a reload). ES is the proof (golden
// rule 2, including its second journal on the Tren Maya line); JA and FR run from their own data at 839 and 500 px.
// Screenshots: SHOTS=1 E2E_PORT=4190 pnpm exec playwright test story --project=chromium
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { closeStamp, onboard, pickMinutes, runSession, skipTour, trackForeignRequests, dump } from './helpers';

const SHOTS = !!process.env.SHOTS;
const shot = async (page: Page, name: string) => {
  if (SHOTS) await page.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/journey'}/${name}.png`, fullPage: true });
};
async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
}
async function bothModes(page: Page, name?: string) {
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
    await page.waitForTimeout(400);
    await axe(page);
    if (name) await shot(page, `${name}-${mode}`);
  }
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
}
/** the Board button ends above the tab bar without scrolling (ADR-0056 phase 3: the start is on the first screen) */
async function startOnFirstScreen(page: Page) {
  await page.getByTestId('ticket-ride').getByText(/step/).waitFor();
  const cta = (await page.getByTestId('start').boundingBox())!;
  const tabs = (await page.getByTestId('tabbar').boundingBox())!;
  expect(cta.y + cta.height).toBeLessThanOrEqual(tabs.y);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
}
/** one visit from the Journal: Board → mixed session (straight in, ADR-0089) → stamp moment */
async function visit(page: Page) {
  await page.getByTestId('start').click();
  await page.getByTestId('lesson').waitFor();
  await runSession(page, 'es');
  await page.getByTestId('stamp-moment').waitFor();
}

test('ES proof: first-day tour → first visit with the letter → chapter card advances → Trip chapter → chapter closes with the clue', async ({ page }) => {
  test.setTimeout(420_000);
  const foreign = trackForeignRequests(page);
  await page.setViewportSize({ width: 412, height: 839 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }], tour: true });
  await pickMinutes(page, 2);
  // Playwright's locator click on the time chip scrolls the shorter day-1 page to its end (a real tap at the same
  // point does not, checked 11 Dec 2026); back to the top so the first-screen check measures the layout, not the tool
  await page.evaluate(() => window.scrollTo(0, 0));

  // 1. day 1 is calm (owner decision 11 Dec 2026, declutter): no chapter card before the first visit
  const card = page.getByTestId('chapter-card');
  await expect(card).toHaveCount(0);
  // tip 1 of the tour sits under the start (design A, ADR-0083); the start stays on the first screen
  const tour = page.getByTestId('tour');
  await expect(tour).toHaveAttribute('data-tip', '1');
  await expect(tour.getByRole('heading')).toHaveText('Tip 1 of 3 · First-day tour');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await startOnFirstScreen(page);
  await expect(page.getByTestId('journal')).not.toContainText(/streak|XP|points|overdue|missed|locked|deadline/i);
  await bothModes(page, 'es-story-journal-tour');
  // 2. the tour survives a reload
  await page.reload();
  await expect(page.getByTestId('tour')).toHaveAttribute('data-tip', '1');

  // 3. ADR-0089: Board goes straight into the lesson; the chapter's opening scene (the guide's letter) is a fold above
  // the first card, open on a tap
  await page.getByTestId('start').click();
  const lesson = page.getByTestId('lesson');
  await lesson.waitFor();
  const fold = lesson.getByTestId('lesson-story');
  await expect(fold).toContainText('Chapter 1 · Valencia');
  await fold.locator('summary').click();
  const letter = fold.getByTestId('plot-start');
  await expect(letter.getByTestId('plot-line')).toHaveCount(4);
  await expect(letter.getByTestId('plot-line').first()).toHaveAttribute('lang', /^es/);
  await expect(letter).not.toContainText('My grandma Lola');
  await letter.getByTestId('plot-gloss').click();
  await expect(letter).toContainText('My grandma Lola left me a travel notebook.');
  await bothModes(page, 'es-story-lesson-letter');
  await runSession(page, 'es');

  // 4. the stamp moment: tip 3 (no chapter closes on the first of three visits)
  const moment = page.getByTestId('stamp-moment');
  await moment.waitFor();
  await expect(moment.getByTestId('tour')).toHaveAttribute('data-tip', '3');
  await expect(moment.getByTestId('tour').getByRole('heading')).toHaveText('Tip 2 of 3 · First-day tour');
  // ADR-0089 (Fable item 3): the tip sits below the rail, so the train's drive is never pushed under the dock
  const railBox = (await moment.getByTestId('stamp-rail').boundingBox())!;
  const tipBox = (await moment.getByTestId('tour').boundingBox())!;
  expect(tipBox.y).toBeGreaterThanOrEqual(railBox.y + railBox.height - 1);
  await expect(moment.getByTestId('plot-end')).toHaveCount(0);
  await bothModes(page);
  await closeStamp(page);

  // 5. back on the Journal: the card appears, moved on (visit 2 of 3, any day), tip 4 points at the trip map
  await expect(card).toHaveAttribute('data-chapter', '1');
  await expect(card).toHaveAttribute('data-step', 'visit');
  await expect(card.getByRole('heading', { level: 2 })).toHaveText('Chapter 1 · Valencia');
  await expect(card).toContainText('Find the stall from the first page with Carmen.');
  await expect(card.getByTestId('chapter-next')).toHaveText('Next: visit 2 of 3 here, any day you like.');
  await expect(page.getByTestId('tour')).toHaveAttribute('data-tip', '4');
  await startOnFirstScreen(page);
  await shot(page, 'es-story-journal-after');
  // the story sheet: the letter (TL first, translation on request), the chapters with honest states, the second journal
  await card.getByTestId('chapter-read').click();
  const sheet = page.getByTestId('plot-sheet');
  await expect(sheet.getByTestId('plot-line').first()).toHaveAttribute('lang', /^es/);
  await expect(sheet.getByTestId('plot-line').first()).toContainText('Soy Carmen');
  await expect(sheet.getByTestId('plot-chapter')).toHaveText([/Chapter 1 · Valencia.*You are here · Visits: 1 of 3/, /Chapter 2 · Tarragona.*\d+ more words & patterns/, /Chapter 3 · Barcelona.*\d+ more words & patterns/, /Chapter 4 · Zaragoza.*\d+ more words & patterns/, /Chapter 5 · Córdoba.*\d+ more words & patterns/, /Chapter 6 · Seville.*\d+ more words & patterns/, /Chapter 1 · Cancún.*\d+ more words & patterns/, /Chapter 2 · Valladolid.*\d+ more words & patterns/, /Chapter 3 · Chichén Itzá.*\d+ more words & patterns/, /Chapter 4 · Izamal.*\d+ more words & patterns/, /Chapter 5 · Mérida.*\d+ more words & patterns/]);
  await expect(sheet).toContainText('A second journal');
  await bothModes(page);
  await sheet.getByTestId('sheet-close').click();

  await page.getByTestId('tour-trip').click();

  // 6. the Trip: the chapter it is in and what closes it; each stop names its chapter; the second journal; tip 4 ends the tour
  const trip = page.getByTestId('trip-chapter');
  await expect(trip).toHaveAttribute('data-chapter', '1');
  await expect(trip).toContainText('Chapter 1 of 6');
  // ADR-0087: what closes the chapter sits behind the chapter's ⓘ
  await trip.getByTestId('trip-chapter-info').click();
  await expect(page.getByTestId('trip-chapter-info-sheet')).toContainText('2 more visits to Valencia close this chapter; then the clue points to Tarragona.');
  await page.getByTestId('trip-chapter-info-sheet').getByTestId('sheet-close').click();
  await expect(page.getByTestId('trip-stop').getByTestId('trip-stop-chapter')).toHaveText('Chapter 1 · Visits: 1 of 3');
  await expect(page.getByTestId('trip-opens').first().getByTestId('trip-stop-chapter')).toHaveText(/^Chapter 2 · \d+ more words & patterns$/);
  await expect(page.getByTestId('trip-thread')).toContainText('A second journal');
  // the story never locks, sets a deadline or counts a miss (the screen's own "Nothing is locked." line aside)
  await expect(page.getByTestId('trip-chapter')).not.toContainText(/lock|deadline|miss|overdue/i);
  for (const tag of await page.getByTestId('trip-stop-chapter').allTextContents()) expect(tag).not.toMatch(/lock|deadline|miss/i);
  await expect(page.getByTestId('tour')).toHaveAttribute('data-tip', '4');
  await bothModes(page, 'es-story-trip');
  await page.getByTestId('tour-next').click();
  await expect(page.getByTestId('tour')).toHaveCount(0);
  // the finished tour is written in the background: reload only once it is stored (a reload mid-write was the flake)
  await expect.poll(async () => ((await dump(page, 'lingua-worlds:core', 'settings')) as { key: string; value?: { step?: number } }[]).find((x) => x.key === 'journeyTour')?.value?.step).toBe(5);
  await page.reload();
  await page.getByTestId('trip-chapter').waitFor();
  await expect(page.getByTestId('tour')).toHaveCount(0);

  // 7. two more visits close chapter 1: the end scene with the clue, then the card shows chapter 2 "coming" — never a dead end
  await page.goto('./#/');
  await page.getByTestId('journal').waitFor();
  await visit(page);
  await expect(page.getByTestId('stamp-moment').getByTestId('plot-end')).toHaveCount(0);
  await closeStamp(page);
  await visit(page);
  const end = page.getByTestId('stamp-moment').getByTestId('plot-end');
  await expect(end).toBeVisible();
  await expect(end).toContainText('Chapter 1 closed');
  await expect(end.getByTestId('plot-clue')).toContainText('Tarragona');
  await expect(page.getByTestId('stamp-close')).toBeInViewport({ ratio: 1 });
  await bothModes(page, 'es-story-stamp-end');
  await closeStamp(page);
  await expect(card).toHaveAttribute('data-chapter', '2');
  // ADR-0094: Tarragona opens after 30 words & patterns — the card counts toward it, or offers the trip once it is open
  await expect(card.getByRole('heading', { level: 2 })).toContainText('Chapter 2 · Tarragona');
  // ADR-0091/0094: no "keep practising" — an honest count toward the next city on the card and a bar on the ticket
  if ((await card.getAttribute('data-step')) === 'count') {
    await expect(card.getByTestId('chapter-next')).toHaveText(/^On the way to Tarragona: \d+ of \d+ words & patterns\.$/);
    const toward = page.getByTestId('ticket-toward');
    await expect(toward).toBeVisible();
    await expect(toward).toContainText('Tarragona');
    const learned = Number(await toward.getAttribute('data-learned'));
    const total = Number(await toward.getAttribute('data-total'));
    expect(total).toBe(30);
    expect(learned).toBeGreaterThanOrEqual(0);
    expect(learned).toBeLessThan(total);
    await expect(card).not.toContainText(/keep practising|locked/i);
  }
  await expect(page.getByTestId('start')).toBeEnabled();
  expect(foreign).toEqual([]);
});

for (const P of [
  { id: 'ja', city: 'Kyoto', next: 'Osaka', tl: /^ja/, line: '春子' },
  { id: 'fr', city: 'Lyon', next: 'Valence', tl: /^fr/, line: 'Margaux' },
] as const) {
  for (const height of [839, 500]) {
    test(`${P.id.toUpperCase()} at ${height} px: chapter card, tour tip, the letter at the place and the Trip chapter from the pack's own data`, async ({ page }) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width: 412, height });
      await onboard(page, { packs: [{ id: P.id, role: 'study', level: 'beginner' }], tour: true });
      // day 1 is calm (owner decision 11 Dec 2026): the chapter card appears after the first visit
      await expect(page.getByTestId('chapter-card')).toHaveCount(0);
      await expect(page.getByTestId('tour')).toHaveAttribute('data-tip', '1');
      if (height === 839) await startOnFirstScreen(page);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await bothModes(page, height === 839 ? `${P.id}-story-journal-tour` : undefined);
      await skipTour(page);
      await expect(page.getByTestId('rail')).toBeVisible();
      // ADR-0089: the place screen (with the letter) opens from the ticket's city name
      await page.getByTestId('ticket-city').click();
      const letter = page.getByTestId('place').getByTestId('plot-start');
      await expect(letter.getByTestId('plot-line').first()).toHaveAttribute('lang', P.tl);
      await expect(letter.getByTestId('plot-line').first()).toContainText(P.line);
      await expect(page.getByTestId('place-go')).toBeInViewport({ ratio: 1 });
      await expect(page.getByTestId('place').getByTestId('tour')).toHaveCount(0);
      await bothModes(page, height === 839 ? `${P.id}-story-place-letter` : undefined);
      await page.getByTestId('place').getByRole('button', { name: 'Back to the journal' }).click();
      await page.getByTestId('tabbar').getByRole('button', { name: 'Trip' }).click();
      const trip = page.getByTestId('trip-chapter');
      await trip.getByTestId('trip-chapter-info').click();
      await expect(page.getByTestId('trip-chapter-info-sheet')).toContainText(`3 more visits to ${P.city} close this chapter; then the clue points to ${P.next}.`);
      await page.getByTestId('trip-chapter-info-sheet').getByTestId('sheet-close').click();
      await expect(page.getByTestId('trip-opens').first().getByTestId('trip-stop-chapter')).toHaveText(/^Chapter 2 · \d+ more words & patterns$/);
      await expect(page.getByTestId('trip-thread')).toHaveCount(0);
      await bothModes(page);
    });
  }
}
