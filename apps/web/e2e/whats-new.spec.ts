// ADR-0075: after an update the start screen shows a short "What's new" card once; a first install shows none.
// (The "new version ready" banner needs a real service-worker update; it reuses the Settings notice's signal.)
import { expect, test } from '@playwright/test';
import { axe } from './aiHelpers';
import { dump, onboard } from './helpers';

test('whats new: none on a first install, once after an update, gone after "Got it"', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await expect(page.getByTestId('journal')).toBeVisible();
  await expect(page.getByTestId('whats-new')).toHaveCount(0);
  await expect.poll(async () => (await dump(page, 'lingua-worlds:core', 'settings')).some((r) => (r as { key: string }).key === 'whatsNewSeen')).toBe(true);
  // pretend the learner last saw an older release
  await page.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open('lingua-worlds:core');
        req.onsuccess = () => {
          const d = req.result;
          const st = d.transaction('settings', 'readwrite').objectStore('settings');
          const all = st.getAll();
          all.onsuccess = () => {
            const row = (all.result as { key: string; value: unknown }[]).find((r) => r.key === 'whatsNewSeen')!;
            st.put({ ...row, value: 'r00000000' });
            st.transaction.oncomplete = () => (d.close(), resolve());
          };
        };
        req.onerror = () => reject(req.error);
      }),
  );
  await page.reload();
  const card = page.getByTestId('whats-new');
  await expect(card).toBeVisible();
  await expect(card.getByRole('heading', { name: "What's new" })).toBeVisible();
  expect(await card.locator('li').count()).toBeGreaterThan(0);
  await axe(page);
  await card.getByRole('button', { name: 'Got it' }).click();
  await expect(card).toHaveCount(0);
  await expect.poll(async () => (await dump(page, 'lingua-worlds:core', 'settings')).some((r) => (r as { key: string; value: unknown }).key === 'whatsNewSeen' && (r as { value: unknown }).value !== 'r00000000')).toBe(true);
  await page.reload();
  await expect(page.getByTestId('journal')).toBeVisible();
  await expect(page.getByTestId('whats-new')).toHaveCount(0);
});
