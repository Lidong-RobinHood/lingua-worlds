// ADR-0094 (owner 22 Dec 2026): the next city opens after a fixed count. The ticket reads "Tarragona · 12 of 30 words &
// patterns", the train moves on with the count, and the city opens exactly at 30 — then the ticket counts toward the next
// one. Evidence is written straight into the review log (test-only), as a lesson would; nothing about a level estimate
// is involved. Checked at 360 × 740 (the screenshots of the ticket) and for ES (golden rule 2).
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { dump, onboard, tab, openAllStops } from './helpers';

const LANG_DB = 'lingua-worlds:lang-es';

/** Writes `n` review events on `n` distinct course units, as if `n` words and patterns had been met (after the day the rule began). */
async function meet(page: Page, from: number, n: number): Promise<void> {
  const profileId = ((await dump(page, 'lingua-worlds:core', 'profiles')) as { id: string }[])[0]!.id;
  await page.evaluate(
    ([db, pid, start, count]) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open(db as string);
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const d = open.result;
          const ids = d.transaction('c_units', 'readonly').objectStore('c_units').getAllKeys();
          ids.onsuccess = () => {
            const units = (ids.result as string[]).sort().slice(start as number, (start as number) + (count as number));
            const tx = d.transaction('reviewLog', 'readwrite');
            const now = Date.now();
            units.forEach((unitId, i) => {
              tx.objectStore('reviewLog').put({ id: `e2e-${start}-${i}`, profileId: pid, lang: 'es', ts: now + i, dayKey: '2099-01-01', deviceId: 'e2e', kind: 'review', unitId, facet: 'W', taskType: 'recall', mode: 'screen', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'e2e', sessionId: 'e2e-session', correct: true });
            });
            tx.oncomplete = () => {
              d.close();
              resolve();
            };
            tx.onerror = () => reject(tx.error);
          };
        };
      }),
    [LANG_DB, profileId, from, n] as const,
  );
}

const shot = async (page: Page, name: string) => {
  if (process.env.CITY_SHOTS) await page.screenshot({ path: `${process.env.CITY_SHOTS}/${name}.png` });
};

test('ES: the ticket counts toward the next city, the city opens at exactly 30, then the next leg starts at 0 of 30', async ({ page }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 360, height: 740 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  const toward = page.getByTestId('ticket-toward');
  const rail = page.getByTestId('rail');

  // a new learner: 0 of 30 toward Tarragona, the train at the departure
  await expect(toward).toContainText('Tarragona');
  await expect(toward.getByTestId('ticket-toward-count')).toHaveText('0 of 30 words & patterns');
  await expect(rail).toHaveAttribute('data-at', '0');
  await shot(page, 'ticket-0-of-30');

  // 12 met: "Tarragona · 12 of 30", the train has moved on; no level, no lock
  await meet(page, 0, 12);
  await page.reload();
  await expect(toward.getByTestId('ticket-toward-count')).toHaveText('12 of 30 words & patterns');
  await expect(toward).toHaveAttribute('data-learned', '12');
  const at12 = Number(await rail.getAttribute('data-at'));
  expect(at12).toBeGreaterThan(0);
  expect(at12).toBeLessThan(2);
  await expect(page.locator('main')).not.toContainText(/Opens at|locked|keep practising/i);
  await shot(page, 'ticket-12-of-30');

  // the Trip: Tarragona says how many more, Barcelona counts from the start (cumulative), no buttons
  await tab(page, 'Trip');
  await openAllStops(page);
  await expect(page.getByTestId('trip-opens').first()).toContainText('18 more words & patterns');
  await expect(page.getByTestId('trip-opens').nth(1)).toContainText('48 more words & patterns');
  await expect(page.locator('[data-testid="trip-opens"] button')).toHaveCount(0);
  await tab(page, 'Journal');

  // 29 met: still closed, one word to go, the train short of the city
  await meet(page, 12, 17);
  await page.reload();
  await expect(toward.getByTestId('ticket-toward-count')).toHaveText('29 of 30 words & patterns');
  const at29 = Number(await rail.getAttribute('data-at'));
  expect(at29).toBeGreaterThan(at12);
  expect(at29).toBeLessThan(2);
  await shot(page, 'ticket-29-of-30');

  // 30 met: Tarragona opens at exactly this moment — the train is on it, the ticket counts toward Barcelona from 0
  await meet(page, 29, 1);
  await page.reload();
  await expect(toward).toContainText('Barcelona');
  await expect(toward.getByTestId('ticket-toward-count')).toHaveText('0 of 30 words & patterns');
  await expect(rail).toHaveAttribute('data-at', '2');
  await shot(page, 'ticket-30-city-open');
  await tab(page, 'Trip');
  await openAllStops(page);
  // Tarragona is a stop to visit now (and Cancún on the second line, which follows the same rule); four cities on each
  // line are still to come
  await expect(page.locator('[data-testid="trip-stop"][data-place*="tarragona"]')).toBeVisible();
  await expect(page.getByTestId('trip-opens')).toHaveCount(8);
  await expect(page.getByTestId('trip-opens').first()).toContainText('30 more words & patterns');
});
