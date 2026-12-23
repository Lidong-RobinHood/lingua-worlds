// ADR-0056 §6 phase 4 — the Trip tab is the trip map of places (the Path map is gone): the map in the window frame,
// the stops on one line (departure, then the pack's places: today's trip · visited · open — nothing is locked), a stop
// opens the place screen, ONE Continue, the station bookshop into the Library, and "Along the line" (the course steps
// with honest states, a step's sheet with a mixed session and the test-out link). After a visit the stop counts the
// visit and Me shows the passport (first and last visit). Places that are not open yet show "30 more words & patterns"
// (the k-th city 30 × k after the start, ADR-0094) — never buttons, no visit counts — and ES has a separate second line on its own map (owner
// decision 9 Dec 2026, ADR-0056 P11); JA and FR show their own places the same way. ES is the proof pack (golden rule 2). Checked at 412 × 839
// and 412 × 500; axe in day and night.
// Screenshots for docs/screenshots/journey: SHOTS=1 E2E_PORT=4190 npx playwright test trip --project=chromium
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard, runSession, startSession, tab, openAllStops, openMeRows } from './helpers';

const SHOTS = !!process.env.SHOTS;
const DIR = process.env.SHOT_DIR ?? '../../docs/screenshots/journey';

async function bothModes(page: Page, name?: string) {
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
    if (SHOTS && name) {
      // whole page with the tab bar at the bottom: the viewport grows to the page for the shot
      const size = page.viewportSize()!;
      await page.setViewportSize({ width: size.width, height: Math.max(size.height, await page.evaluate(() => document.documentElement.scrollHeight)) });
      await page.waitForTimeout(150);
      await page.screenshot({ path: `${DIR}/${name}-${mode}.png` });
      await page.setViewportSize(size);
    }
  }
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
}

/** The element is on screen once scrolled to, and nothing covers its middle (the tab bar included). */
const reachable = (page: Page, testId: string) =>
  // a section taller than the screen (the second line) is reachable when its heading is
  (testId === 'trip-line' ? page.getByTestId(testId).first().getByRole('heading') : page.getByTestId(testId).first()).evaluate((node) => {
    node.scrollIntoView({ block: 'center' });
    const r = node.getBoundingClientRect();
    const hit = node.ownerDocument.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return r.top >= 0 && r.bottom <= window.innerHeight + 0.5 && r.right <= window.innerWidth + 0.5 && !!hit && (hit === node || node.contains(hit));
  });

for (const height of [839, 500]) {
  test(`trip map (ES) at 412 × ${height}: places on one line, nothing locked, a stop opens the place, the course steps stay reachable`, async ({ page }) => {
    await page.setViewportSize({ width: 412, height });
    await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
    await tab(page, 'Trip');
    await openAllStops(page);
    await expect(page).toHaveURL(/#\/learn\/es$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Your trip' })).toBeVisible();
    await expect(page.getByTestId('tabbar').getByRole('button', { name: 'Trip', exact: true })).toHaveAttribute('aria-current', 'page');
    // the map: one labelled picture with the departure and the place, drawn from the pack's own data
    // ADR-0100: the picture is the 3D window (two islands and the train); the city list is folded under "All stops"
    const map = page.getByTestId('trip-stage');
    await expect(map).toBeVisible();
    // ADR-0100 addendum: the Journal's leg — a new learner stands at the departure with the first city ahead, while the
    // line below is about the next city that opens (Tarragona). The departure has no place page: its name is no button.
    await expect(map).toHaveAttribute('data-from', 'origin');
    await expect(map).toHaveAttribute('data-to', 'es.place.valencia-mercado');
    await expect(map).toHaveAttribute('data-at', '0');
    await expect(map.locator('.stage-label', { hasText: 'Madrid' })).toBeVisible();
    await expect(map.locator('button.stage-label')).toHaveCount(1);
    await expect(map.locator('button.stage-label')).toContainText('Valencia');
    // the count's plate only ever stands on the city that opens next, never on an open one
    await expect(map.locator('.stage-label', { hasText: /in \d/ })).toHaveCount(0);
    const mapBox = (await map.boundingBox())!;
    expect(mapBox.x + mapBox.width).toBeLessThanOrEqual(412);
    await expect(page.getByTestId('trip-card')).toContainText('Opens next: Tarragona');
    await expect(page.getByTestId('trip-count')).toContainText('0 of 30 words & patterns');
    await openAllStops(page);
    // the stops: departure first, then today's place; no stop is locked or disabled
    const stops = page.getByTestId('trip-stops');
    await expect(stops.getByRole('listitem').first()).toContainText('Madrid');
    await expect(stops.getByRole('listitem').first()).toContainText('Departure');
    const stop = page.getByTestId('trip-stop');
    await expect(stop).toHaveCount(1);
    await expect(stop).toHaveAttribute('data-state', 'today');
    await expect(stop).toHaveAttribute('aria-current', 'step');
    await expect(stop).toContainText('Valencia');
    await expect(stop.locator('span[lang^="es"]')).toContainText('Mercado Central');
    await expect(page.locator('[data-testid="trip-stop"][disabled], [data-testid="path-node"][disabled]')).toHaveCount(0);
    // ADR-0094: the places further along open after 30 more words and patterns each — calm rows, not buttons, no visit counts
    const opens = stops.getByTestId('trip-opens');
    expect(await opens.evaluateAll((els) => els.map((e) => e.querySelector('b')?.textContent))).toEqual(['Tarragona', 'Barcelona', 'Zaragoza', 'Córdoba', 'Sevilla']); // target-language names big (owner 11 Dec 2026)
    for (const [k, el] of (await opens.all()).entries()) {
      await expect(el).toContainText(`${30 * (k + 1)} more words & patterns`);
      await expect(el).not.toContainText(/Opens at|level/);
      await expect(el.locator('button, a')).toHaveCount(0);
      await expect(el).not.toContainText(/Visits|locked/i);
    }
    await expect(stops.getByTestId('trip-upcoming')).toHaveCount(0);
    // the Mexican line stands on its own: its own heading, its own map, never joined to the Spanish line
    const mx = page.getByTestId('trip-line');
    await expect(mx).toHaveCount(1);
    await expect(mx.getByRole('heading', { level: 2 })).toHaveText('Tren Maya (Maya Train)');
    // ADR-0087: the line's note sits behind its ⓘ
    await mx.getByTestId('trip-line-info').click();
    await expect(page.getByTestId('trip-line-info-sheet')).toContainText('A separate line, not joined to this one.');
    await page.getByTestId('trip-line-info-sheet').getByTestId('sheet-close').click();
    await expect(mx.getByTestId('trip-opens')).toHaveCount(5);
    await expect(page.locator('main')).not.toContainText(/locked —|overdue|streak/i);
    // everything the Path map offered is still here and reachable at this height (nothing hidden under the tab bar)
    for (const id of ['trip-stop', 'trip-opens', 'path-continue', 'trip-bookshop', 'trip-line', 'path-node']) expect(await reachable(page, id), id).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const nodes = page.getByTestId('path-node');
    for (const st of await nodes.evaluateAll((els) => els.map((e) => e.getAttribute('data-state')))) expect(['new', 'learning', 'mastered', 'needs-refresh']).toContain(st);
    await page.evaluate(() => window.scrollTo(0, 0));
    await bothModes(page, `trip-${height}`);
    // a step opens its sheet: units, Board (mixed) and Test me out of this
    await nodes.first().click();
    const sheet = page.getByTestId('path-sheet');
    await expect(sheet.getByRole('listitem').first()).toBeVisible();
    await expect(sheet.getByRole('button', { name: /Board/ })).toBeInViewport({ ratio: 1 });
    await expect(sheet.getByRole('button', { name: 'Test me out of this' })).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    // the station bookshop opens the Library of this language
    await page.getByTestId('trip-bookshop').click();
    await expect(page).toHaveURL(/#\/library\/es/);
    // a stop opens its place screen
    await tab(page, 'Trip');
    await openAllStops(page);
    await page.getByTestId('trip-stop').click();
    await expect(page.getByTestId('place')).toHaveAttribute('data-place', 'es.place.valencia-mercado');
    await expect(page.getByTestId('place-go')).toBeInViewport();
  });
}

test('after a visit from the Trip tab the stop counts it, and Me shows the passport with the first and last visit', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await tab(page, 'Me');
  await openMeRows(page);
  await expect(page.getByTestId('me-passport')).toContainText('Your first stamp comes with your first lesson.');
  await tab(page, 'Trip');
  await openAllStops(page);
  await page.getByTestId('trip-stop').click();
  await page.getByTestId('place-go').click();
  await runSession(page, 'es');
  await page.getByTestId('stamp-moment').waitFor();
  await page.getByTestId('stamp-close').click();
  // the Trip's styles (loaded once the tab was opened) never leak into the Journal's ticket: no sideways scrolling
  await page.getByTestId('journal').waitFor();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await tab(page, 'Trip');
  await openAllStops(page);
  const stop = page.getByTestId('trip-stop');
  await expect(stop).toContainText('Visits: 1');
  await expect(stop).toHaveAttribute('data-state', 'today'); // visited today: still today's trip (the Journal's rule)
  await tab(page, 'Me');
  await openMeRows(page);
  const pass = page.getByTestId('me-passport');
  await expect(pass.getByTestId('me-passport-place')).toHaveCount(1);
  await expect(pass.getByTestId('me-passport-place')).toContainText('Valencia');
  await expect(pass.getByTestId('me-passport-place')).toContainText(/First visit .+ · last visit .+ · Visits: 1/);
  await expect(pass.getByTestId('stamp')).toBeVisible();
  await bothModes(page, 'me-passport');
});

// Owner 23 Dec 2026: the train stands in the same place on the Trip as on the Journal.
test('after a short lesson the Trip shows the leg and the spot the Journal\'s train is on (ES)', async ({ page }) => {
  test.setTimeout(180_000);
  const journey = JSON.parse(readFileSync(new URL('../../../packages/packs/es/content/journey/journey.json', import.meta.url), 'utf8')) as { places: { id: string; line?: number }[] };
  const stopIds = ['origin', ...journey.places.filter((p) => p.line === undefined).map((p) => p.id)];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  const same = async () => {
    await tab(page, 'Journal');
    const rail = page.getByTestId('rail');
    await expect(rail).toBeVisible();
    const at = Number(await rail.getAttribute('data-at'));
    await tab(page, 'Trip');
    const stage = page.getByTestId('trip-stage');
    const k = Math.floor(at + 1e-6);
    await expect(stage).toHaveAttribute('data-at', String(at));
    await expect(stage).toHaveAttribute('data-from', stopIds[k]!);
    await expect(stage).toHaveAttribute('data-to', stopIds[k + 1] ?? '');
    expect(Number(await stage.getAttribute('data-t'))).toBeCloseTo(at - k, 1);
    return at;
  };
  const before = await same();
  await tab(page, 'Journal');
  await startSession(page, 2);
  await runSession(page, 'es');
  await page.getByTestId('stamp-moment').waitFor();
  await page.getByTestId('stamp-close').click();
  await page.getByTestId('journal').waitFor();
  expect(await same()).toBeGreaterThan(before);
});

// JA and FR show their announced cities the same way (owner choices 9 Dec 2026); no second line there.
for (const lang of ['ja', 'fr'] as const) {
  test(`trip map (${lang.toUpperCase()}): the places further along the line open after 30 more words and patterns each, never buttons`, async ({ page }) => {
    const journey = JSON.parse(readFileSync(new URL(`../../../packages/packs/${lang}/content/journey/journey.json`, import.meta.url), 'utf8')) as { places: { city: { text: string; gloss: { en: string } }; line?: number }[] };
    const laterPlaces = journey.places.filter((p, i) => i > 0 && p.line === undefined);
    const later = laterPlaces.map((p) => p.city.text); // the target-language name is the big one (owner 11 Dec 2026)
    await page.setViewportSize({ width: 412, height: 839 });
    await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
    await tab(page, 'Trip');
    await openAllStops(page);
    await expect(page.getByTestId('trip-stop')).toHaveCount(1);
    await expect(page.getByTestId('trip-stop')).toHaveAttribute('data-state', 'today');
    const opens = page.getByTestId('trip-opens');
    expect(await opens.evaluateAll((els) => els.map((e) => e.querySelector('b')?.textContent))).toEqual(later);
    for (const [k, el] of (await opens.all()).entries()) {
      await expect(el).toContainText(`${30 * (k + 1)} more words & patterns`);
      await expect(el.locator('[lang]').first()).toHaveAttribute('lang', new RegExp(`^${lang}`));
    }
    await expect(page.locator('[data-testid="trip-opens"] button')).toHaveCount(0);
    await expect(page.getByTestId('trip-upcoming')).toHaveCount(0);
    await expect(page.getByTestId('trip-line')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.evaluate(() => window.scrollTo(0, 0));
    await bothModes(page, `${lang}-trip-839`);
  });
}

// Owner decision 22 Dec 2026 (cities open after a fixed count, ADR-0094): a place a beginner has not reached shows calmly
// as "60 more words & patterns" (the k-th city after the start is 30 × k away) — not a button, no visit counts — and its
// place screen offers no start. Runs on the ES pack's own data.
test('count + visits (ES): a city not open yet shows how many words & patterns are still to meet, calm and not visitable', async ({ page }) => {
  const pack = (f: string) => JSON.parse(readFileSync(new URL(`../../../packages/packs/es/content/${f}`, import.meta.url), 'utf8'));
  const journey = pack('journey/journey.json') as { places: { id: string; opensAt?: number; line?: number }[] };
  const main = journey.places.filter((p) => p.line === undefined);
  const later = main[2];
  test.skip(!later || (later.opensAt ?? 0) === 0, 'the ES pack has no second city that opens by a count yet');
  await page.setViewportSize({ width: 412, height: 839 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await tab(page, 'Trip');
  await openAllStops(page);
  const row = page.locator(`[data-testid="trip-opens"][data-place="${later!.id}"]`);
  await expect(row).toBeVisible();
  await expect(row).toContainText('60 more words & patterns');
  await expect(row).not.toContainText(/Opens at|locked/i);
  await expect(row.locator('button')).toHaveCount(0);
  await expect(page.locator(`[data-testid="trip-stop"][data-place="${later!.id}"]`)).toHaveCount(0);
  await bothModes(page);
  await page.goto(`./#/place/es/${encodeURIComponent(later!.id)}?minutes=5&context=home`);
  await expect(page.getByTestId('place-opens')).toContainText('opens after 60 more words & patterns');
  await expect(page.getByTestId('place-go')).toHaveCount(0);
});
