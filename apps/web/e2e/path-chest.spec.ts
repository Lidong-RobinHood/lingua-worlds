// ADR-0083 (design A, owner decision 17 Dec 2026): the rail that moves on and the surprise chest. The ES proof
// (golden rule 2): the night train stands where the story really is, drives along the drawn rail to its new place at the
// stamp moment (ADR-0083 addendum; not under reduced motion),
// "Board" (ADR-0089: one name) starts the next lesson straight away the way the Journal's Board does, the drive stays
// above the dock on day 1 and on small phones, and a chest waiting on the rail opens to a cosmetic find that
// lands in the album on Me. Axe in light and dark; nothing leaves the device.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, pickPlace, runSession, startSession, trackForeignRequests, openMeRows } from './helpers';

async function axeBoth(page: Page) {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${colorScheme} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });
}

/** The Journal's 3D picture (ADR-0107): every name plate shown is whole inside the card and none covers another. */
async function platesClear(rail: ReturnType<Page['getByTestId']>) {
  await expect(rail.locator('.stage-label').first()).toBeVisible();
  const bad = await rail.evaluate((el) => {
    const c = el.getBoundingClientRect();
    const boxes = Array.from(el.querySelectorAll<HTMLElement>('.stage-label:not([hidden])')).map((n) => ({ name: n.textContent, r: n.getBoundingClientRect() }));
    return boxes.flatMap((a, i) => [
      ...(a.r.left < c.left || a.r.right > c.right || a.r.top < c.top || a.r.bottom > c.bottom ? [`${a.name} cut`] : []),
      ...boxes.slice(i + 1).filter((b) => a.r.left < b.r.right && b.r.left < a.r.right && a.r.top < b.r.bottom && b.r.top < a.r.bottom).map((b) => `${a.name} on ${b.name}`),
    ]);
  });
  expect(bad).toEqual([]);
}

/** Samples the train during its drive (in the rail's viewBox units): where its middle is, how far along the path the
 * animation is, and how far the middle is from the drawn new stretch of line. */
/** Every stop name is clear of the train's body (screen boxes), and inside the viewport. */
async function namesClear(page: Page, rail: ReturnType<Page['getByTestId']>) {
  const r = await rail.evaluate((el) => {
    const boxes = Array.from(el.querySelectorAll('.tr-body')).map((b) => b.getBoundingClientRect());
    return Array.from(el.querySelectorAll('.rail-name')).map((n) => {
      const a = n.getBoundingClientRect();
      const hit = boxes.some((b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom);
      return { name: n.textContent, hit, left: a.left, right: a.right };
    });
  });
  const vw = page.viewportSize()!.width;
  for (const n of r) {
    expect(n.hit, `${n.name} under the train`).toBe(false);
    expect(n.left).toBeGreaterThanOrEqual(0);
    expect(n.right).toBeLessThanOrEqual(vw);
  }
}

async function sampleDrive(rail: ReturnType<Page['getByTestId']>, ms: number) {
  return rail.evaluate(
    (el, ms) =>
      new Promise<{ t: number; x: number; y: number; d: number; off: number }[]>((resolve) => {
        const svg = el.querySelector('svg')!;
        const train = el.querySelector('.rail-train') as SVGGElement;
        const path = el.querySelector('.rail-new') as SVGPathElement;
        const pts: [number, number][] = [];
        const len = path.getTotalLength();
        for (let i = 0; i <= 80; i++) {
          const p = path.getPointAtLength((len * i) / 80);
          pts.push([p.x, p.y]);
        }
        const out: { t: number; x: number; y: number; d: number; off: number }[] = [];
        const t0 = performance.now();
        const tick = () => {
          // the train's own origin (its middle), through the drive's offset path, in the rail's viewBox units
          const q = new DOMPoint(0, 0).matrixTransform(train.getScreenCTM()!).matrixTransform(svg.getScreenCTM()!.inverse());
          const x = q.x;
          const y = q.y;
          const d = Math.min(...pts.map(([px, py]) => Math.hypot(px - x, py - y)));
          out.push({ t: performance.now() - t0, x, y, d, off: parseFloat(getComputedStyle(train).offsetDistance) || 0 });
          if (performance.now() - t0 < ms) setTimeout(tick, 60);
          else resolve(out);
        };
        tick();
      }),
    ms,
  );
}

test('ES: the train drives on along the rail after a visit, and "Board" starts the next lesson straight away', async ({ page }) => {
  test.setTimeout(240_000);
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  const rail = page.getByTestId('rail');
  // a new learner: the token at the departure, the next stop named on the ticket and on the rail
  await expect(rail).toHaveAttribute('data-at', '0');
  await expect(rail.getByRole('img')).toHaveAccessibleName(/Valencia/);
  // the stop names never sit under the train (owner, 17 Dec 2026: "Madrid" was covered); the stop it stands on keeps
  // a visible ring
  await platesClear(rail);
  await expect(rail.locator('.stage-label', { hasText: 'Madrid' })).toBeVisible();
  await expect(page.getByTestId('ticket-where')).toContainText('1 of');
  await expect(page.getByTestId('start')).toContainText('Board');
  await startSession(page, 2);
  await runSession(page, 'es');

  const moment = page.getByTestId('stamp-moment');
  await moment.waitFor();
  const hop = moment.getByTestId('stamp-rail');
  // ADR-0094: the first lesson moves the train on — a third of the way to chapter 1's place by its visit and further by the
  // words and patterns met toward the next city (0 of 30 before, some of 30 after) — and it drives there along the
  // drawn line (its middle stays on the line, it only goes forward, up the screen), then stands still at the new place
  const atAfter = await hop.getAttribute('data-at');
  expect(Number(atAfter)).toBeGreaterThan(0.33);
  expect(Number(atAfter)).toBeLessThan(2);
  await expect(hop).toHaveAttribute('data-hop', '');
  const train = hop.getByTestId('rail-train');
  expect(await train.evaluate((el) => getComputedStyle(el).animationName)).toBe('rail-drive');
  const secs = Number(await hop.getAttribute('data-drive-s'));
  expect(secs).toBeGreaterThanOrEqual(1.5);
  expect(secs).toBeLessThanOrEqual(2.5);
  const samples = await sampleDrive(hop, 1300 + secs * 1000 + 600);
  const moving = samples.filter((p) => p.off > 0.5 && p.off < 99.5);
  expect(moving.length).toBeGreaterThanOrEqual(5);
  for (let k = 1; k < samples.length; k++) expect(samples[k]!.off).toBeGreaterThanOrEqual(samples[k - 1]!.off - 0.01);
  for (const p of moving) expect(p.d).toBeLessThan(2);
  expect(moving[moving.length - 1]!.y).toBeLessThan(moving[0]!.y);
  const end = samples[samples.length - 1]!;
  expect(end.off).toBe(100);
  await namesClear(page, hop);
  // big numbers, the details behind "More"
  // ADR-0091 item 12: only numbers that say something — no zero tile, the "most in a row" tile only above 1
  const tiles = moment.locator('.j-facts.j-big li');
  await expect(tiles.first()).toBeVisible();
  expect(await tiles.count()).toBeGreaterThanOrEqual(1);
  expect(await tiles.count()).toBeLessThanOrEqual(3);
  for (const n of await tiles.locator('b.lw-count').allTextContents()) expect(Number(n)).toBeGreaterThan(0);
  await expect(moment.getByTestId('stamp-more')).not.toHaveAttribute('open', '');
  await expect(moment.getByTestId('stamp-next')).toBeInViewport({ ratio: 1 });
  await expect(moment).not.toContainText(/streak|XP|points|overdue|missed/i);
  await axeBoth(page);
  // reduced motion: no drive, the train simply fades in at its new place (no offset path) — the very spot where the
  // drive ended
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await train.evaluate((el) => getComputedStyle(el).animationName)).toBe('rail-appear');
  expect(await train.evaluate((el) => getComputedStyle(el).offsetPath)).toBe('none');
  const calm = await sampleDrive(hop, 0);
  expect(Math.abs(calm[0]!.x - end.x) + Math.abs(calm[0]!.y - end.y)).toBeLessThan(0.5);
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  // ADR-0089: one tap, one name — "Board" goes straight into the next lesson at the next stop, with the remembered
  // time and place
  await expect(moment.getByTestId('stamp-next')).toHaveText('Board');
  await moment.getByTestId('stamp-next').click();
  await expect(page).toHaveURL(/#\/session\/.*minutes=2&context=desk.*place=es\.place\.valencia-mercado/);
  await page.getByTestId('lesson').waitFor();
  await page.getByRole('button', { name: 'End session' }).click();
  await page.getByTestId('leave-sheet').getByRole('button', { name: 'End for now' }).click();
  await page.getByTestId('journal').waitFor();
  // the Journal's rail keeps the new position (derived from the stamps, never stored)
  await expect(page.getByTestId('rail')).toHaveAttribute('data-at', atAfter!);
  await expect(page.getByTestId('rail')).not.toHaveAttribute('data-hop', /.*/);
  await platesClear(page.getByTestId('rail'));
  // and at a phone of 320 px
  await page.setViewportSize({ width: 320, height: 640 });
  await page.waitForTimeout(300);
  await platesClear(page.getByTestId('rail'));
  expect(foreign).toEqual([]);
});

// ADR-0089 (Fable item 3): on day 1 (the first-day tour on) and on a small phone the train's drive is seen — the rail sits
// right under the stamp's numbers, the tour's tip below it, and the train never goes under the docked Board.
for (const [w, h] of [[412, 839], [320, 640]] as const) {
  test(`ES day 1 at ${w} × ${h}: the train drives above the dock, the tour tip below the rail`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: w, height: h });
    await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }], tour: true });
    await expect(page.getByTestId('tour')).toHaveAttribute('data-tip', '1');
    await startSession(page, 2);
    await runSession(page, 'es');
    const moment = page.getByTestId('stamp-moment');
    await moment.waitFor();
    await expect(moment.getByTestId('tour')).toHaveAttribute('data-tip', '3');
    const hop = moment.getByTestId('stamp-rail');
    await expect(hop).toHaveAttribute('data-hop', '');
    const train = hop.getByTestId('rail-train');
    const dock = page.locator('.j-dock');
    const clear = async () => {
      const t = (await train.boundingBox())!;
      const d = (await dock.boundingBox())!;
      return t.y + t.height <= d.y;
    };
    // during the drive (it starts after the stamp lands, ~1.3 s) and after it
    for (let k = 0; k < 8; k++) {
      expect(await clear(), `train above the dock at ${k * 400} ms`).toBe(true);
      await page.waitForTimeout(400);
    }
    expect(await clear(), 'train above the dock after the drive').toBe(true);
    const r = (await hop.boundingBox())!;
    const tip = (await moment.getByTestId('tour').boundingBox())!;
    expect(tip.y).toBeGreaterThanOrEqual(r.y + r.height - 1);
    if (process.env.FLOW_SHOTS) await page.screenshot({ path: `${process.env.FLOW_SHOTS}/stamp-day1-${w}x${h}.png` });
  });
}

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
  await openMeRows(page);
  const album = page.getByTestId('chest-album');
  await expect(album.getByTestId('chest-find')).toHaveCount(1);
  await axeBoth(page);
  // a reload shows the same: the chest does not come back
  await page.goto('./#/');
  await page.getByTestId('journal').waitFor();
  await expect(page.getByTestId('chest')).toHaveCount(0);
  expect(foreign).toEqual([]);
});
