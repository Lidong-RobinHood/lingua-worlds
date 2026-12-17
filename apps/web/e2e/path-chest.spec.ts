// ADR-0083 (design A, owner decision 17 Dec 2026): the rail that moves on and the surprise chest. The ES proof
// (golden rule 2): the token stands where the story really is, hops on at the stamp moment (not under reduced motion),
// "Next stop" starts the next lesson the way Board does, and a chest waiting on the rail opens to a cosmetic find that
// lands in the album on Me. Axe in light and dark; nothing leaves the device.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, pickPlace, runSession, startSession, trackForeignRequests } from './helpers';

async function axeBoth(page: Page) {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${colorScheme} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });
}

test('ES: the token hops on after a visit, and "Next stop" starts the next lesson like Board', async ({ page }) => {
  test.setTimeout(240_000);
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  const rail = page.getByTestId('rail');
  // a new learner: the token at the departure, the next stop named on the ticket and on the rail
  await expect(rail).toHaveAttribute('data-at', '0');
  await expect(rail.getByRole('img')).toHaveAccessibleName(/Valencia/);
  await expect(page.getByTestId('ticket-where')).toContainText('1 of');
  await expect(page.getByTestId('start')).toContainText('Board');
  await startSession(page, 2);
  await runSession(page, 'es');

  const moment = page.getByTestId('stamp-moment');
  await moment.waitFor();
  const hop = moment.getByTestId('stamp-rail');
  // the first of three visits to chapter 1's place moves the token a third of the way — and it is shown hopping
  await expect(hop).toHaveAttribute('data-at', '0.33');
  await expect(hop).toHaveAttribute('data-hop', '');
  expect(await hop.locator('.rail-token').evaluate((el) => getComputedStyle(el).animationName)).toBe('rail-hop');
  // big numbers, the details behind "More"
  await expect(moment.locator('.j-facts.j-big li')).toHaveCount(3);
  await expect(moment.getByTestId('stamp-more')).not.toHaveAttribute('open', '');
  await expect(moment.getByTestId('stamp-next')).toBeInViewport({ ratio: 1 });
  await expect(moment).not.toContainText(/streak|XP|points|overdue|missed/i);
  await axeBoth(page);
  // reduced motion: no hop, the new state at once
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await hop.locator('.rail-token').evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  // "Next stop" = Board: the place screen of the next stop with the remembered time and place
  await moment.getByTestId('stamp-next').click();
  await expect(page).toHaveURL(/#\/place\/es\/es\.place\.valencia-mercado\?minutes=2/);
  await page.getByTestId('place').getByRole('button', { name: 'Back to the journal' }).click();
  await page.getByTestId('journal').waitFor();
  // the Journal's rail keeps the new position (derived from the stamps, never stored)
  await expect(page.getByTestId('rail')).toHaveAttribute('data-at', '0.33');
  await expect(page.getByTestId('rail')).not.toHaveAttribute('data-hop', /.*/);
  expect(foreign).toEqual([]);
});

test('ES: a surprise chest waits on the rail, opens to a find, and the find is in the album on Me', async ({ page }) => {
  test.setTimeout(120_000);
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await expect(page.getByTestId('chest')).toHaveCount(0);
  // a chest earned earlier (the ring filled on another day): seeded as the app stores it, then the Journal is reopened
  const settings = (await dump(page, 'lingua-worlds:core', 'settings')) as { profileId: string; key: string }[];
  const profileId = settings[0]!.profileId;
  await page.evaluate(
    (pid) =>
      new Promise<void>((resolve, reject) => {
        const r = indexedDB.open('lingua-worlds:core');
        r.onsuccess = () => {
          const tx = r.result.transaction('settings', 'readwrite');
          tx.objectStore('settings').put({ profileId: pid, key: 'chest', value: { earns: [{ id: 'ring:2026-12-01', reason: 'ring', earnedAt: 1 }] }, updatedAt: 1 });
          tx.oncomplete = () => {
            r.result.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    profileId,
  );
  await page.reload();
  await page.getByTestId('journal').waitFor();
  const chest = page.getByTestId('rail').getByTestId('chest');
  await expect(chest).toBeVisible();
  await expect(chest).toHaveAccessibleName(/chest/i);
  await axeBoth(page);
  await chest.click();
  const reveal = page.getByTestId('chest-reveal');
  await expect(reveal).toBeVisible();
  const item = await reveal.locator('[data-item]').getAttribute('data-item');
  expect(item).toMatch(/^(postcard|tile):/);
  await expect(reveal).not.toContainText(/missed|expire|lost|hurry/i);
  await axeBoth(page);
  await reveal.getByTestId('chest-keep').click();
  await expect(page.getByTestId('chest')).toHaveCount(0);
  // stored once, opened, with the find; nothing else changed
  const row = ((await dump(page, 'lingua-worlds:core', 'settings')) as { key: string; value: { earns: { openedAt?: number; item?: string; lang?: string }[] } }[]).find((x) => x.key === 'chest')!;
  expect(row.value.earns).toHaveLength(1);
  expect(row.value.earns[0]!.item).toBe(item);
  expect(row.value.earns[0]!.lang).toBe('es');
  expect(row.value.earns[0]!.openedAt).toBeGreaterThan(1);
  // the album on Me
  await page.getByTestId('tabbar').getByRole('button', { name: 'Me', exact: true }).click();
  const album = page.getByTestId('chest-album');
  await expect(album.getByTestId('chest-find')).toHaveCount(1);
  await axeBoth(page);
  // a reload shows the same: the chest does not come back
  await page.goto('./#/');
  await page.getByTestId('journal').waitFor();
  await expect(page.getByTestId('chest')).toHaveCount(0);
  expect(foreign).toEqual([]);
});
