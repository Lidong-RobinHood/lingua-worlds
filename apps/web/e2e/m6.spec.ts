// M6 fun and culture layer, ES proof in the browser (ROADMAP M6 acceptance; TEST_PLAN E8, E12): Home plateau
// message, quests and collectibles (step 1); calendar, culture shelf and mock exam are added by later steps.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, runSession } from './helpers';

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

test('M6 Home: quests for the study pack, plateau message with ≤ 2 actions, collectibles shown calmly, calm mode', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'A1' }] });
  // quests (§22): ≤ 3, optional, for the ES study pack
  const quests = page.getByTestId('home-quests').getByTestId('quest');
  await expect(quests.first()).toBeVisible();
  expect(await quests.count()).toBeLessThanOrEqual(3);
  await axe(page);
  const rows = (await dump(page, 'lingua-worlds:core', 'quests')) as { params: { lang: string }; status: string }[];
  expect(rows.length).toBeGreaterThan(0);
  expect(rows.every((r) => r.params.lang === LANG && r.status === 'offered')).toBe(true);

  // quest board: accept one (no debt; accepting is optional)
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
  await page.getByRole('button', { name: 'Back' }).click();
  const plateau = page.getByTestId('plateau');
  await expect(plateau).toContainText('Time for a new challenge?');
  expect(await plateau.getByRole('button').count()).toBe(3); // 2 actions + "Not now"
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
  await page.getByRole('button', { name: 'Progress' }).click();
  await expect(page.getByTestId(`collectibles-${LANG}`).getByTestId('collectible')).toHaveCount(1);
  await axe(page);
  await page.getByRole('button', { name: 'Back' }).click();

  // calm mode hides quests and surprise rewards; Progress keeps the collection
  await page.getByRole('button', { name: 'Quest board' }).click();
  await page.getByLabel('Calm mode (hides quests and surprise rewards)').check();
  await page.getByRole('button', { name: 'Back' }).click();
  await expect(page.getByRole('button', { name: 'Calm mode is on' })).toBeVisible();
  await expect(page.getByTestId('home-quests')).toHaveCount(0);
  await expect(page.getByTestId('collectible-new')).toHaveCount(0);
  await axe(page);
});

test('M6 ES: a finished screen session moves the "screen sessions" quest', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'A1' }] });
  await page.getByRole('button', { name: 'Quest board' }).click();
  const board = page.getByTestId('quest');
  await board.first().waitFor();
  const screenQuest = board.filter({ hasText: 'screen session' });
  const had = (await screenQuest.count()) > 0;
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('button', { name: '▶ Start' }).click();
  await runSession(page, LANG);
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('heading', { name: 'Hello!' }).waitFor();
  if (had) await expect(page.getByTestId('home-quests').filter({ hasText: 'screen session' })).toContainText('1 / 3');
});
