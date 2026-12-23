// ADR-0056 Journey shell "Night train" (phases 0–3; the app's shell since the flip): the Journal home shows today's
// ticket, the window view, the guide, the ring, the passport and the journal pages; Board opens the place screen, the
// session runs inside the window frame, and a session at a place ends on the
// stamp moment and writes ONE stamp and ONE journal page (never mastery); the optional voice note stays on the device.
// Axe in day (light) and night (dark). ES is the proof pack (golden rule 2); JA and FR render from their own data.
// Screenshots for docs/screenshots/journey: SHOTS=1 E2E_PORT=4190 pnpm exec playwright test journey --project=chromium
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { closeStamp, dump, onboard, pickMinutes, runSession, startSession, toFirstRecall, trackForeignRequests, typeAnswer, openMeRows, openAllStops } from './helpers';

const SHOTS = !!process.env.SHOTS;
/** Whole-page picture with the tab bar at the bottom: the viewport grows to the page for the shot. */
const shot = async (page: Page, name: string) => {
  if (!SHOTS) return;
  const size = page.viewportSize()!;
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  await page.setViewportSize({ width: size.width, height: Math.max(size.height, height) });
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/journey'}/${name}.png` });
  await page.setViewportSize(size);
};

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
}
/** Axe (and screenshots) in day and night; waits for the mode switch and its colour transitions to settle. */
async function bothModes(page: Page, name?: string, extra?: (mode: 'light' | 'dark') => Promise<void>) {
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
    await page.waitForTimeout(400);
    await axe(page);
    if (name) await shot(page, `${name}-${mode}`);
    await extra?.(mode);
  }
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
}

async function openJourney(page: Page) {
  await page.goto('./#/');
  await page.getByTestId('journal').waitFor();
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'journey');
}

const PLACES = {
  es: { id: 'es.place.valencia-mercado', city: 'Valencia', tlCity: 'Valencia', guide: 'Carmen' },
  fr: { id: 'fr.place.lyon-croix-rousse', city: 'Lyon', tlCity: 'Lyon', guide: 'Margaux' },
  ja: { id: 'ja.place.kyoto-nishiki', city: 'Kyoto', tlCity: '京都', guide: 'Haruko' },
} as const;

test('the journey shell is the app: Journal at #/, the five tabs, and the old review-flag addresses are harmless', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'journey');
  const bar = page.getByTestId('tabbar');
  await expect(bar.getByRole('button')).toHaveText(['Journal', 'Trip', 'Practice', 'Library', 'Me']);
  await expect(bar.getByRole('button', { name: 'Journal', exact: true })).toHaveAttribute('aria-current', 'page');

  // a choice stored during the review is cleared at start and neither address changes anything
  await page.evaluate(() => localStorage.setItem('lingua-worlds:shell', 'classic'));
  for (const old of ['classic', 'journey']) {
    await page.goto(`./#/?shell=${old}`);
    await page.reload();
    await page.getByTestId('journal').waitFor();
    await expect(page).toHaveURL(/#\/$/);
    await expect(page.locator('html')).toHaveAttribute('data-shell', 'journey');
    await expect(page.getByTestId('ticket')).toBeVisible();
  }
  expect(await page.evaluate(() => localStorage.getItem('lingua-worlds:shell'))).toBeNull();
});

// ADR-0056 phase 3: the lesson in the frame keeps its contrast in day and night — the scene card, a recall card with
// the answer field, and the "not quite" sheet (amber, never the pack's accent).
test('ES: the lesson inside the window frame is axe-clean in day and night (scene, recall, feedback)', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await startSession(page, 2);
  const lesson = page.getByTestId('lesson');
  await expect(lesson.getByTestId('lesson-place')).toContainText('Mercado Central');
  await expect(lesson.getByTestId('lesson-place').locator('b')).toHaveAttribute('lang', /^es/);
  await expect(lesson.getByTestId('window-view')).toBeVisible();
  await expect(lesson.getByTestId('lesson-progress')).toBeVisible();
  await bothModes(page, 'es-lesson-scene');
  await toFirstRecall(page);
  await bothModes(page, 'es-lesson-recall');
  await typeAnswer(page, 'zzz');
  await page.getByRole('button', { name: "Not sure — check" }).click();
  const fb = page.getByTestId('feedback');
  await fb.waitFor();
  await expect(fb).toHaveAttribute('data-tone', 'retry');
  await expect(fb.getByRole('button', { name: 'Next' })).toBeInViewport({ ratio: 1 });
  await bothModes(page, 'es-lesson-feedback');
});

// ADR-0058: the station kiosk — one tip a day from the Library corner, below the ticket; its one button opens the
// corner (an article or the card's tab). It never pushes the start off the first screen and makes no request.
test('ES: the station kiosk on the Journal shows one corner tip and opens the Library corner', async ({ page }) => {
  test.setTimeout(180_000);
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  const kiosk = page.getByTestId('corner-kiosk');
  // day 1 is calm (owner decision 11 Dec 2026): the kiosk appears after the first visit
  await expect(kiosk).toHaveCount(0);
  await startSession(page, 2);
  await runSession(page, 'es');
  await closeStamp(page);
  await kiosk.scrollIntoViewIfNeeded();
  await expect(kiosk).toHaveCount(1);
  await expect(kiosk.locator('.corner-kiosk-title')).toHaveAttribute('lang', /^es/);
  const ticket = (await page.getByTestId('start').boundingBox())!;
  const box = (await kiosk.boundingBox())!;
  expect(box.y).toBeGreaterThanOrEqual(ticket.y + ticket.height);
  await bothModes(page);
  const kind = await kiosk.getAttribute('data-kind');
  await page.getByTestId('corner-kiosk-go').click();
  await expect(page).toHaveURL(kind === 'article' ? /#\/library\/es\/corner\/article\// : /#\/library\/es\/corner\?tab=/);
  await page.getByTestId(kind === 'article' ? 'reader-title' : 'corner').waitFor();
  expect(foreign).toEqual([]);
});

test('ES proof: Journal home → board → mixed session → stamp moment → passport and journal page; voice note opt-in; nothing leaves the device', async ({ page, browserName }) => {
  test.setTimeout(240_000);
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await openJourney(page);
  const P = PLACES.es;

  // Journal home (design A, ADR-0083): next stop, the rail with the stops, today's ticket with ONE start
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Next stop');
  await expect(page.getByRole('heading', { level: 1 })).toContainText(P.city);
  await expect(page.getByTestId('rail')).toBeVisible();
  await expect(page.getByTestId('rail').getByRole('img')).toHaveAttribute('aria-label', new RegExp(P.city));
  // the first screen of a phone holds the whole start: the Board button ends above the tab bar (no scrolling)
  await page.getByTestId('ticket-ride').getByText(/step/).waitFor();
  const cta = (await page.getByTestId('start').boundingBox())!;
  const tabs = (await page.getByTestId('tabbar').boundingBox())!;
  expect(cta.y + cta.height).toBeLessThanOrEqual(tabs.y);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await expect(page.getByTestId('guide')).toContainText(P.guide);
  await expect(page.getByTestId('guide-line')).toHaveAttribute('lang', /^es/);
  await page.getByRole('button', { name: 'Show translation' }).click();
  await expect(page.getByRole('button', { name: 'Hide translation' })).toBeVisible();
  await expect(page.getByTestId('rail')).toContainText('Madrid');
  await expect(page.getByTestId('ticket-ride')).toContainText(/steps? · about \d+ min/);
  await expect(page.getByTestId('start')).toHaveCount(1);
  // the time choice and the place/sound choice are two chips on the ticket (each opens a small sheet)
  await expect(page.getByTestId('ticket').getByTestId('time-chip')).toHaveText('5 min');
  await expect(page.getByTestId('ticket').getByTestId('place-chip')).toHaveAttribute('aria-label', /Sound on/);
  await expect(page.getByTestId('goal-ring')).toBeVisible();
  // one passport, in Me (owner decision 9 Dec 2026): the Journal has no passport of its own
  await expect(page.getByTestId('passport')).toHaveCount(0);
  await expect(page.getByTestId('open-passport')).toHaveCount(0);
  // no guilt UI, no points
  await expect(page.getByTestId('journal')).not.toContainText(/streak|XP|points|overdue|missed/i);
  await bothModes(page, 'es-journal');
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });

  // a short day is a short ride: 2 minutes, the same engine session
  await pickMinutes(page, 2);

  // ADR-0089: the place screen (its own address) opens from the ticket's city name: the scene in the window, the guide's
  // short line, the plan and ONE start, "Board"
  await page.getByTestId('ticket-city').click();
  await expect(page).toHaveURL(/#\/place\/es\/es\.place\.valencia-mercado\?minutes=2/);
  const arrive = page.getByTestId('place');
  await expect(arrive).toHaveAttribute('data-place', P.id);
  await expect(arrive.getByRole('heading', { level: 1 })).toHaveAttribute('lang', /^es/);
  await expect(arrive.getByRole('heading', { level: 1 })).toContainText('Mercado Central');
  await expect(arrive.getByTestId('window-view')).toBeVisible();
  // ADR-0062: the first visit of chapter 1 opens with the guide's letter (her scene) in place of her short line
  await expect(arrive.getByTestId('plot-start')).toContainText(P.guide);
  await expect(arrive.getByTestId('plot-start').getByTestId('plot-line').first()).toHaveAttribute('lang', /^es/);
  await expect(arrive.getByTestId('place-ride')).toHaveText(/steps? · about \d+ min/);
  await expect(arrive.getByTestId('place-go')).toContainText('Board');
  await expect(arrive.getByTestId('place-go')).toBeInViewport({ ratio: 1 });
  await expect(page.getByTestId('tabbar')).toHaveCount(0);
  await expect(arrive).not.toContainText(/streak|XP|points|overdue|missed|locked/i);
  await bothModes(page, 'es-place');
  // ADR-0089: one tap — Board on the Journal goes straight into the lesson at the place (no place screen in between)
  await page.getByRole('button', { name: 'Back to the journal' }).click();
  await page.getByTestId('journal').waitFor();
  await page.getByTestId('start').click();
  await expect(page).toHaveURL(/#\/session\/.*place=es\.place\.valencia-mercado/);
  await page.getByTestId('lesson').waitFor();
  // the chapter's opening (the guide's letter) comes along as a fold above the first card
  const fold = page.getByTestId('lesson-story');
  await expect(fold).toBeVisible();
  await fold.locator('summary').click();
  await expect(fold.getByTestId('plot-start')).toContainText(P.guide);
  await expect(page.getByTestId('tabbar')).toHaveCount(0);
  await runSession(page, 'es');

  const moment = page.getByTestId('stamp-moment');
  await moment.waitFor();
  await expect(moment).toHaveAttribute('data-place', P.id);
  await expect(moment.getByRole('heading', { level: 1 })).toContainText(`${P.tlCity} is in your passport`);
  await expect(moment.getByTestId('stamp')).toBeVisible();
  await expect(moment.getByTestId('goal-ring')).toBeVisible();
  // design A (ADR-0083): the rail shows the token moving on; one "Board" (ADR-0089) and a small close in the dock
  await expect(moment.getByTestId('stamp-rail')).toBeVisible();
  await expect(moment.getByTestId('stamp-next')).toHaveText('Board');
  // the details sit behind "More"
  await moment.getByTestId('stamp-more').locator('summary').click();
  await expect(moment.getByTestId('stamp-note')).toContainText('mastered');
  // the small real-life tip card (pack data, ADR-0056 addendum): TL first, translation on request, the checked date
  const tips = moment.getByTestId('real-life');
  await expect(tips.getByRole('heading', { name: 'If you go there — or have been' })).toBeVisible();
  await expect(tips.locator('.j-line').first()).toHaveAttribute('lang', /^es/);
  await expect(tips.locator('.j-line').first()).toContainText('Mercado Central');
  await expect(tips).not.toContainText('Monday to Saturday');
  await tips.getByRole('button', { name: 'Show translation' }).click();
  await expect(tips).toContainText('Monday to Saturday');
  await expect(tips.getByTestId('real-life-checked')).toHaveText(/^Checked .*2026 — opening times can change, check before you go\.$/);
  await expect(tips.locator('a')).toHaveCount(0);
  await bothModes(page, 'es-stamp');

  // records: one stamp, one journal page, keyed by place and session; no mastery row comes from a stamp
  const db = 'lingua-worlds:lang-es';
  const stamps = (await dump(page, db, 'stamps')) as { id: string; placeId: string; sessionId: string }[];
  const pages = (await dump(page, db, 'journal')) as { id: string; placeId: string; sessionId: string; line?: string; lineFormat?: string }[];
  expect(stamps).toHaveLength(1);
  expect(stamps[0]!.placeId).toBe(P.id);
  expect(pages).toHaveLength(1);
  expect(pages[0]!.sessionId).toBe(stamps[0]!.sessionId);
  expect(await dump(page, db, 'journalVoice')).toHaveLength(0);
  const line = pages[0]!.line;
  // the label says how the line came about (owner decision 7 Dec 2026): a copied echo line is never "written by you"
  const SOURCE_LABEL: Record<string, string> = { typed: 'Written by you', pieces: 'Built by you from word pieces', echo: 'Copied from the scene' };
  const source = pages[0]!.lineFormat ?? 'typed';
  if (line) {
    await expect(moment.getByTestId('journal-line')).toContainText(line.slice(0, 6));
    await expect(moment.getByTestId('journal-line-source')).toHaveAttribute('data-source', source);
    await expect(moment.getByTestId('journal-line-source')).toHaveText(SOURCE_LABEL[source]!);
  } else await expect(moment.getByTestId('journal-noline')).toBeVisible();

  // optional voice note (fake microphone): asked for, recorded, kept on the device. Playwright's WebKit has no fake
  // microphone (Chromium gets --use-fake-device-for-media-stream), so recording never starts there and the step would
  // only time out: the voice-note sub-steps run on Chromium; the rest of the ES proof runs on both engines.
  if (browserName !== 'webkit' && line && (await moment.getByTestId('voice-add').count())) {
    await moment.getByTestId('voice-add').click();
    await moment.getByTestId('voice-record').click();
    await moment.getByTestId('voice-stop').waitFor();
    await page.waitForTimeout(900);
    await moment.getByTestId('voice-stop').click();
    await moment.getByTestId('voice-keep').click();
    await expect(moment.getByTestId('voice-note')).toHaveAttribute('data-state', 'kept');
    const voice = (await dump(page, db, 'journalVoice')) as { entryId: string; bytes: number; deletedAt?: number }[];
    expect(voice).toHaveLength(1);
    expect(voice[0]!.entryId).toBe(pages[0]!.id);
    expect(voice[0]!.bytes).toBeGreaterThan(0);
  }

  // back in the journal: the next stop again, the page shows the learner's own line with the stamp of the visit
  await moment.getByTestId('stamp-close').click();
  await page.getByTestId('journal').waitFor();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Next stop');
  await expect(page.getByTestId('journal-page')).toHaveCount(1);
  await expect(page.getByTestId('journal-page').getByTestId('stamp')).toHaveCount(1);
  await expect(page.getByTestId('passport')).toHaveCount(0);
  if (line) await expect(page.getByTestId('journal-page')).toContainText(SOURCE_LABEL[source]!);
  await bothModes(page, 'es-journal-after');
  if (await page.getByTestId('voice-remove').count()) {
    // the page folds (design A): open it first
    await page.getByTestId('journal-page').locator('summary').click();
    await page.getByTestId('voice-remove').click();
    await expect(page.getByTestId('voice-remove')).toHaveCount(0);
    const voice = (await dump(page, db, 'journalVoice')) as { deletedAt?: number; data?: unknown }[];
    expect(voice[0]!.deletedAt).toBeGreaterThan(0);
    expect(voice[0]!.data).toBeUndefined();
  }

  // the stamp was written once: showing the journal again adds nothing
  await page.reload();
  await page.getByTestId('journal').waitFor();
  expect(await dump(page, db, 'stamps')).toHaveLength(1);

  // the other tabs wear the same palette and keep working
  const bar = page.getByTestId('tabbar');
  await bar.getByRole('button', { name: 'Trip', exact: true }).click();
  await expect(page).toHaveURL(/#\/learn\/es/);
  await openAllStops(page);
  await page.getByTestId('path').waitFor();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await bar.getByRole('button', { name: 'Me', exact: true }).click();
  await openMeRows(page);
  await expect(page).toHaveURL(/#\/progress/);
  await bothModes(page);
  expect(foreign).toEqual([]);
});

for (const lang of ['ja', 'fr'] as const) {
  test(`${lang}: the Journal home is built from the pack's own rail, guide and place data`, async ({ page }) => {
    test.setTimeout(SHOTS ? 240_000 : 90_000);
    const P = PLACES[lang];
    await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
    await openJourney(page);
    // design A (ADR-0083): the next stop's name in the target language is the big one; the reader's name on the ticket
    await expect(page.getByRole('heading', { level: 1 })).toContainText(P.tlCity);
    await expect(page.getByTestId('ticket')).toContainText(P.city);
    await expect(page.getByTestId('guide')).toContainText(P.guide);
    await expect(page.getByTestId('guide-line')).toHaveAttribute('lang', new RegExp(`^${lang}`));
    await expect(page.getByTestId('rail')).toBeVisible();
    await expect(page.getByTestId('ticket')).toBeVisible();
    await bothModes(page, `${lang}-journal`);
    if (!SHOTS) return;
    // screenshots only: the stamp moment in this pack's colours
    await pickMinutes(page, 2);
    await page.getByTestId('ticket-city').click();
    await page.getByTestId('place').waitFor();
    await bothModes(page, `${lang}-place`);
    await page.getByTestId('place-go').click();
    await runSession(page, lang);
    await page.getByTestId('stamp-moment').waitFor();
    await bothModes(page, `${lang}-stamp`);
  });
}

// ADR-0056 phase 3: a session that does not start on the Journal (here: the Trip tab's mixed session) happens at today's
// place too — the same frame, the same stamp moment, the same journal page.
test('a session started from the Trip tab wears the frame and ends on the stamp of today\'s place', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await openJourney(page);
  await page.getByTestId('journal').waitFor();
  await page.goto('./#/session/new?lang=es&minutes=2&context=home');
  await expect(page).toHaveURL(/place=es\.place\.valencia-mercado/);
  await expect(page.getByTestId('lesson-place')).toContainText('Mercado Central');
  await expect(page.getByTestId('lesson').getByTestId('window-view')).toBeVisible();
  await runSession(page, 'es');
  await expect(page.getByTestId('stamp-moment')).toHaveAttribute('data-place', 'es.place.valencia-mercado');
  await expect(page.getByTestId('stamp')).toBeVisible();
  await page.getByTestId('stamp-close').click();
  await expect(page.getByTestId('journal-page').getByTestId('stamp')).toHaveCount(1);
  await expectPassport(page, 1);
});

/** The one passport (in Me, owner decision 9 Dec 2026), opened from the Journal's link: the place with its stamp,
 * first and last visit and the number of visits. Comes back to the Journal. */
async function expectPassport(page: Page, visits: number) {
  await page.getByTestId('open-passport').click();
  await expect(page).toHaveURL(/#\/progress\?show=passport/);
  const place = page.getByTestId('me-passport-place');
  await expect(place).toHaveCount(1);
  await expect(place.getByTestId('stamp')).toHaveCount(1);
  await expect(place).toContainText(/First visit .+ · last visit .+ · Visits: /);
  await expect(place).toContainText(`Visits: ${visits}`);
  await expect(page.getByTestId('me-passport')).toBeInViewport();
  await page.goto('./#/');
  await page.getByTestId('journal').waitFor();
}

// learner check S2-6: "Close the journal" was never on the first screen of the stamp moment (it sat under the real-life
// card). It is docked at the bottom edge: on screen and not covered at 412 × 839 and 412 × 500 without scrolling, and
// the last item of the page ("Walk on") is not hidden under the dock when scrolled to the end.
test('stamp moment: "Close the journal" is on the first screen at 839 and 500 px', async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 412, height: 839 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await openJourney(page);
  await page.getByTestId('journal').waitFor();
  await page.goto('./#/session/new?lang=es&minutes=2&context=home');
  await runSession(page, 'es');
  await expect(page.getByTestId('stamp-moment')).toBeVisible();
  const close = page.getByTestId('stamp-close');
  const clear = () =>
    close.evaluate((node) => {
      const r = node.getBoundingClientRect();
      const win = node.ownerDocument.defaultView!;
      const hit = node.ownerDocument.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { scrolled: win.scrollY > 1, inView: r.top >= 0 && r.bottom <= win.innerHeight + 0.5, hit: !!hit && (hit === node || node.contains(hit)) };
    });
  for (const height of [839, 500]) {
    await page.setViewportSize({ width: 412, height });
    // 839: as the moment opens (not scrolled by the app); 500: back at the top after the resize
    if (height !== 839) await page.evaluate(() => window.scrollTo(0, 0));
    await expect.poll(clear, { message: `Close the journal at ${height} px` }).toEqual({ scrolled: false, inView: true, hit: true });
    if (SHOTS) await page.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/journey'}/stamp-first-screen-${height}.png` });
    // the end of the page: the last button clears the dock (the walk arrives once its round is planned)
    const walk = page.getByTestId('stamp-walk');
    await expect(walk).toBeAttached();
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    const w = (await walk.boundingBox())!;
    const d = (await close.boundingBox())!;
    expect(w.y + w.height).toBeLessThanOrEqual(d.y - 4);
  }
  await close.click();
  await expect(page.getByTestId('journal-page').getByTestId('stamp')).toHaveCount(1);
  await expectPassport(page, 1);
});

// learner check S2-7: the place screen opened already scrolled down. A route change starts at the top of the page.
// The cause: the screen's entry animation (a transform) made the docked button scroll the page when it took focus.
test('Journal → place: the place screen opens at the top (scrollY 0)', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 412, height: 839 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  // one visit first: the place screen of a place already visited is longer (the reviewer's case)
  await openJourney(page);
  await page.goto('./#/session/new?lang=es&minutes=2&context=home');
  await runSession(page, 'es');
  await page.getByTestId('stamp-close').click();
  for (const height of [839, 500]) {
    await page.setViewportSize({ width: 412, height });
    await openJourney(page);
    await page.getByTestId('ticket-ride').getByText(/step/).waitFor();
    // the Journal was read further down before boarding
    await page.evaluate(() => window.scrollTo(0, 400));
    await pickMinutes(page, height === 839 ? 15 : 5); // the reviewer's path: the time sheet first
    await page.getByTestId('ticket-city').click(); // ADR-0089: the place screen opens from the ticket's city
    await page.getByTestId('place-go').waitFor();
    await page.waitForTimeout(600); // late content (scene, plan) has arrived
    expect(await page.evaluate(() => window.scrollY), `scrollY at ${height} px`).toBe(0);
    await expect(page.getByTestId('place-go')).toBeFocused(); // the main button still takes focus, without scrolling
    await expect(page.locator('.j-place-name')).toBeInViewport();
    if (SHOTS) await page.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/journey'}/place-top-${height}.png` });
  }
});

// learner check S3: the ticket said "8 steps" and the lesson then counted "1 / 21". One source of truth: the Journal
// ticket, the place screen and the lesson's own counter show the same number of steps (ja, fr and the ES proof).
for (const lang of ['es', 'fr', 'ja'] as const) {
  test(`${lang}: the ticket, the place screen and the lesson count the same steps`, async ({ page }) => {
    test.setTimeout(120_000);
    await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
    await openJourney(page);
    const steps = (s: string | null) => Number(/(\d+) steps?/.exec(s ?? '')?.[1]);
    const ride = page.getByTestId('ticket-ride');
    await ride.getByText(/step/).waitFor();
    const onTicket = steps(await ride.textContent());
    expect(onTicket).toBeGreaterThan(0);
    await page.getByTestId('ticket-city').click();
    const placeRide = page.getByTestId('place-ride');
    await expect(placeRide).toHaveText(/step/);
    expect(steps(await placeRide.textContent()), 'place screen').toBe(onTicket);
    await page.getByTestId('place-go').click();
    const bar = page.getByTestId('lesson').getByRole('progressbar');
    await expect(bar).toHaveAttribute('aria-label', new RegExp(`^1 / ${onTicket}$`));
  });
}

// ADR-0056 phase 3: no flash of other colours — the blocking pre-paint script puts the last journey palette on the
// page before any app code runs (here the app's scripts are held back, so only that script has run).
test.describe('before first paint', () => {
// without the service worker, so that holding back the app's scripts really holds them back (a worker would serve them)
test.use({ serviceWorkers: 'block' });
test('the journey palette is painted before the app starts (light and dark)', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await openJourney(page);
  await page.getByTestId('journal').waitFor();
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'journey');
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('lingua-worlds:shell-skin') ?? 'null') as { id: string; vars: Record<string, string> } | null);
  expect(stored?.id).toBe('journey');
  const day = stored!.vars['--jd-bg']!;
  const night = stored!.vars['--jn-bg']!;
  expect(day).toMatch(/^#[0-9a-f]{6}$/);
  // the running app keeps the browser chrome in the page colour
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', day);

  await page.route('**/*', (route) => (route.request().resourceType() === 'script' && !route.request().url().includes('boot-world.js') ? route.abort() : route.continue()));
  for (const [scheme, bg] of [['light', day], ['dark', night]] as const) {
    await page.emulateMedia({ colorScheme: scheme });
    await page.reload();
    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-shell', 'journey');
    await expect(html).toHaveAttribute('data-mode', scheme);
    expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--jd-bg'))).toBe(day);
    expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--jn-bg'))).toBe(night);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', bg);
    const rgb = (hex: string) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`;
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe(rgb(bg));
    await expect(page.getByTestId('journal')).toHaveCount(0);
  }
});
});
