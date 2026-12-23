// ADR-0081 rewards without guilt, ES proof (golden rule 2): the weekly goal is offered once on the home screen, fills
// as days with a finished session arrive (local week from Monday) and starts the next week quietly; a milestone
// ("first 10 met") and a reached weekly goal are celebrated once, inline and announced politely; Progress lists the
// badges; Settings changes the weekly goal. Never "missed", "lost" or "behind"; axe on every new surface.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, tab, openMeRows } from './helpers';

const LANG = 'es';
const GUILT = /miss|lost|behind|overdue|streak/i;

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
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

const session = (profileId: string, dayKey: string) => ({ id: `e2e-${dayKey}`, profileId, dayKey, startedAt: Date.parse(`${dayKey}T10:00:00`), endedAt: Date.parse(`${dayKey}T10:05:00`), plannedMinutes: 5, actualMinutes: 5, context: 'home', mode: 'screen', langs: [LANG], soundOff: false, blocks: [], explanation: [], completed: true, endedEarly: false });

test('weekly goal and milestones: offered once, celebrated once, badges on Progress, quiet new week (ES)', async ({ page }) => {
  test.setTimeout(120_000);
  await page.clock.install({ time: new Date('2026-12-16T10:00:00') }); // a Wednesday
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'A1' }] });

  // offered once on the home screen: pick 3 days a week
  const offer = page.getByTestId('week-offer');
  await expect(offer).toBeVisible();
  await expect(offer).toContainText('How many days a week feel right?');
  await axe(page);
  // ADR-0087: one tap on the number keeps it
  await offer.getByRole('button', { name: 'Keep 3 days a week' }).click();
  const card = page.getByTestId('week-card');
  await expect(card).toBeVisible();
  await expect(page.getByTestId('week-offer')).toHaveCount(0);
  await expect(page.getByTestId('week-line')).toHaveText('0 of 3 days');
  await expect(page.getByTestId('week-dots')).toHaveAttribute('aria-label', 'This week: 0 of 3 practice days');
  await expect(card).not.toContainText(GUILT);
  await axe(page);
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForTimeout(400);
  await axe(page); // night palette
  await page.emulateMedia({ colorScheme: 'light' });

  // three finished sessions this week (Mon, Tue, Wed) and ten units met (any evidence makes a unit "learning")
  const profileId = ((await dump(page, 'lingua-worlds:core', 'profiles')) as { id: string }[])[0]!.id;
  await put(page, 'lingua-worlds:core', 'sessions', ['2026-12-11', '2026-12-14', '2026-12-15', '2026-12-16'].map((d) => session(profileId, d)));
  const units = ((await dump(page, `lingua-worlds:lang-${LANG}`, 'c_units')) as { id: string }[]).slice(0, 10).map((u) => u.id);
  expect(units).toHaveLength(10);
  const facets = ['R', 'L', 'W', 'D', 'V', 'A', 'C', 'P', 'H'];
  const ts = Date.parse('2026-12-15T10:00:00');
  await put(
    page,
    `lingua-worlds:lang-${LANG}`,
    'reviewLog',
    units.flatMap((unitId, k) => facets.map((facet) => ({ id: `e2e-${k}-${facet}`, profileId, lang: LANG, ts: ts + k, dayKey: '2026-12-15', deviceId: 'e2e', kind: 'review', unitId, facet, taskType: 'cloze', mode: 'screen', correct: true, rating: 3, evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'e2e' }))),
  );

  // arriving again: one celebration card (inline under the ticket; Board stays usable), politely announced, with confetti
  await page.reload();
  const cele = page.getByTestId('celebrate');
  await expect(cele).toBeVisible();
  await expect(cele.getByRole('heading', { name: 'First 10 met' })).toBeVisible();
  await expect(page.getByTestId('celebrate-milestone')).toHaveAttribute('data-kind', 'met');
  await expect(page.getByTestId('celebrate-week')).toContainText('3 practice days this week');
  await expect(page.locator('[aria-live="polite"]').filter({ has: cele })).toHaveCount(1);
  await expect(page.getByTestId('celebrate-confetti')).toBeVisible(); // a real layer with real pieces (normal motion)
  await expect(page.getByTestId('celebrate-confetti').locator('i').first()).toBeVisible();
  await expect(cele).not.toContainText(GUILT);
  await expect(page.getByTestId('start')).toBeEnabled();
  await expect(page.getByTestId('week-line')).toHaveText('Week goal reached — lovely.');
  await expect(page.getByTestId('week-dots')).toHaveAttribute('data-done', '3'); // last week's Friday is not this week
  await axe(page);

  // reduced motion: the confetti is hidden and the badge is static
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(page.getByTestId('celebrate-confetti')).toBeHidden();
  await expect(page.getByTestId('celebrate-confetti').locator('i').first()).toBeHidden();
  expect(await cele.locator('.ms-badge').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  // nothing is marked as celebrated until the learner dismisses the card (a celebration never seen is never lost)
  const before = (await dump(page, 'lingua-worlds:core', 'settings')) as { key: string; value: unknown }[];
  expect(before.find((r) => r.key === `milestones:${LANG}`)).toBeUndefined();
  expect(before.find((r) => r.key === 'weeklyGoalCelebrated')).toBeUndefined();
  await cele.getByRole('button', { name: 'Lovely, thanks' }).click();
  await expect(cele).toHaveCount(0);

  // celebrated once: stored per profile and pack, and not shown again
  await expect.poll(async () => ((await dump(page, 'lingua-worlds:core', 'settings')) as { key: string }[]).some((r) => r.key === 'weeklyGoalCelebrated')).toBe(true);
  const settings = (await dump(page, 'lingua-worlds:core', 'settings')) as { key: string; value: unknown }[];
  expect(settings.find((r) => r.key === `milestones:${LANG}`)?.value).toEqual({ known: [], met: [10] });
  expect(settings.find((r) => r.key === 'weeklyGoalCelebrated')?.value).toBe('2026-12-14');
  expect(settings.find((r) => r.key === 'weeklyGoal')?.value).toBe(3);
  await page.reload();
  await expect(page.getByTestId('week-card')).toBeVisible();
  await expect(page.getByTestId('celebrate')).toHaveCount(0);

  // Progress (Me): the badge stays listed
  await tab(page, 'Me');
  await openMeRows(page);
  const shelf = page.getByTestId('milestones');
  await expect(shelf.getByTestId('milestone-badge')).toHaveCount(1);
  await expect(shelf).toContainText('10 met');
  await axe(page);

  // Settings → Study: change the weekly goal (2–7 days)
  await page.goto('./#/settings/profile');
  const setting = page.getByTestId('weekly-goal-setting');
  await expect(setting.getByRole('group').getByRole('button')).toHaveCount(6);
  await setting.getByRole('button', { name: '5 days', exact: true }).click();
  await expect(page.getByText('Weekly goal: 5 days')).toBeVisible();
  await axe(page);
  await tab(page, 'Journal');
  await expect(page.getByTestId('week-line')).toHaveText('3 of 5 days');
  await expect(page.getByTestId('celebrate')).toHaveCount(0);

  // next Monday before the day starts (03:30) still belongs to this week; at 10:00 a new week starts quietly
  await page.clock.setSystemTime(new Date('2026-12-21T03:30:00'));
  await page.reload();
  await expect(page.getByTestId('week-line')).toHaveText('3 of 5 days');
  await page.clock.setSystemTime(new Date('2026-12-21T10:00:00'));
  await page.reload();
  await expect(page.getByTestId('week-line')).toHaveText('0 of 5 days');
  await expect(page.getByTestId('week-card')).not.toContainText(GUILT);
  await expect(page.getByTestId('celebrate')).toHaveCount(0);
});
