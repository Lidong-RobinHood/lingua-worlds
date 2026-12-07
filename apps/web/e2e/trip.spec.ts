// ADR-0056 §6 phase 4 — the Trip tab is the trip map of places (the Path map is gone): the map in the window frame,
// the stops on one line (departure, then the pack's places: today's trip · visited · open — nothing is locked), a stop
// opens the place screen, ONE Continue, the station bookshop into the Library, and "Along the line" (the course steps
// with honest states, a step's sheet with a mixed session and the test-out link). After a visit the stop counts the
// visit and Me shows the passport (first and last visit). ES is the proof pack (golden rule 2). Checked at 412 × 839
// and 412 × 500; axe in day and night.
// Screenshots for docs/screenshots/journey: SHOTS=1 E2E_PORT=4190 npx playwright test trip --project=chromium
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard, runSession, tab } from './helpers';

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
  page.getByTestId(testId).first().evaluate((node) => {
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
    await expect(page).toHaveURL(/#\/learn\/es$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Your trip' })).toBeVisible();
    await expect(page.getByTestId('tabbar').getByRole('button', { name: 'Trip', exact: true })).toHaveAttribute('aria-current', 'page');
    // the map: one labelled picture with the departure and the place, drawn from the pack's own data
    const map = page.getByTestId('trip-map');
    await expect(map).toBeVisible();
    await expect(map).toHaveAttribute('aria-label', /Madrid, Valencia \(Today’s trip\)/);
    const mapBox = (await map.boundingBox())!;
    expect(mapBox.x + mapBox.width).toBeLessThanOrEqual(412);
    // the stops: departure first, then today's place; no stop is locked or disabled
    const stops = page.getByTestId('trip-stops');
    await expect(stops.getByRole('listitem').first()).toContainText('Madrid');
    await expect(stops.getByRole('listitem').first()).toContainText('Departure');
    const stop = page.getByTestId('trip-stop');
    await expect(stop).toHaveCount(1);
    await expect(stop).toHaveAttribute('data-state', 'today');
    await expect(stop).toHaveAttribute('aria-current', 'step');
    await expect(stop).toContainText('Valencia');
    await expect(stop.locator('[lang^="es"]')).toContainText('Mercado Central');
    await expect(page.locator('[data-testid="trip-stop"][disabled], [data-testid="path-node"][disabled]')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText(/locked —|overdue|streak/i);
    // everything the Path map offered is still here and reachable at this height (nothing hidden under the tab bar)
    for (const id of ['trip-stop', 'path-continue', 'trip-bookshop', 'path-node']) expect(await reachable(page, id), id).toBe(true);
    const nodes = page.getByTestId('path-node');
    for (const st of await nodes.evaluateAll((els) => els.map((e) => e.getAttribute('data-state')))) expect(['new', 'learning', 'mastered', 'needs-refresh']).toContain(st);
    await page.evaluate(() => window.scrollTo(0, 0));
    await bothModes(page, `trip-${height}`);
    // a step opens its sheet: units, Practise (mixed) and Test me out of this
    await nodes.first().click();
    const sheet = page.getByTestId('path-sheet');
    await expect(sheet.getByRole('listitem').first()).toBeVisible();
    await expect(sheet.getByRole('button', { name: /Practise/ })).toBeInViewport({ ratio: 1 });
    await expect(sheet.getByRole('button', { name: 'Test me out of this' })).toBeInViewport({ ratio: 1 });
    await page.keyboard.press('Escape');
    await expect(sheet).toHaveCount(0);
    // the station bookshop opens the Library of this language
    await page.getByTestId('trip-bookshop').click();
    await expect(page).toHaveURL(/#\/library\/es/);
    // a stop opens its place screen
    await tab(page, 'Trip');
    await page.getByTestId('trip-stop').click();
    await expect(page.getByTestId('place')).toHaveAttribute('data-place', 'es.place.valencia-mercado');
    await expect(page.getByTestId('place-go')).toBeInViewport();
  });
}

test('after a visit from the Trip tab the stop counts it, and Me shows the passport with the first and last visit', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await tab(page, 'Me');
  await expect(page.getByTestId('me-passport')).toContainText('Your first stamp comes with your first trip.');
  await tab(page, 'Trip');
  await page.getByTestId('trip-stop').click();
  await page.getByTestId('place-go').click();
  await runSession(page, 'es');
  await page.getByTestId('stamp-moment').waitFor();
  await page.getByTestId('stamp-close').click();
  // the Trip's styles (loaded once the tab was opened) never leak into the Journal's ticket: no sideways scrolling
  await page.getByTestId('journal').waitFor();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await tab(page, 'Trip');
  const stop = page.getByTestId('trip-stop');
  await expect(stop).toContainText('Visits: 1');
  await expect(stop).toHaveAttribute('data-state', 'today'); // visited today: still today's trip (the Journal's rule)
  await tab(page, 'Me');
  const pass = page.getByTestId('me-passport');
  await expect(pass.getByTestId('me-passport-place')).toHaveCount(1);
  await expect(pass.getByTestId('me-passport-place')).toContainText('Valencia');
  await expect(pass.getByTestId('me-passport-place')).toContainText(/First visit .+ · last visit .+ · Visits: 1/);
  await expect(pass.getByTestId('stamp')).toBeVisible();
  await bothModes(page, 'me-passport');
});
