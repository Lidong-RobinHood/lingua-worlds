// ADR-0100: pictures of the new Trip and Me for the owner (only when SHOT_DIR is set; never part of the normal run): es, fr and ja,
// light and dark, 320, 360 and 1240 px, with 0, 12, 60 and 300 words, the contact sheet of every island, and the big towns with
// their drawing times.
import { writeFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, tab } from './helpers';

const DIR = process.env.SHOT_DIR;
test.skip(!DIR, 'pictures only on request');

async function meet(page: Page, lang: string, from: number, n: number) {
  const profileId = (
    (await dump(page, "lingua-worlds:core", "profiles")) as { id: string }[]
  )[0]!.id;
  await page.evaluate(
    ([db, pid, start, count, lg]) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open(db as string);
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const d = open.result;
          const ids = d
            .transaction("c_units", "readonly")
            .objectStore("c_units")
            .getAllKeys();
          ids.onsuccess = () => {
            const units = (ids.result as string[])
              .sort()
              .slice(start as number, (start as number) + (count as number));
            const tx = d.transaction("reviewLog", "readwrite");
            const now = Date.now();
            units.forEach((unitId, i) =>
              tx
                .objectStore("reviewLog")
                .put({
                  id: `e2e-${start}-${i}`,
                  profileId: pid,
                  lang: lg,
                  ts: now + i,
                  dayKey: "2099-01-01",
                  deviceId: "e2e",
                  kind: "review",
                  unitId,
                  facet: "W",
                  taskType: "recall",
                  mode: "screen",
                  evidenceWeight: 1,
                  masteryEligible: false,
                  schedulerVersion: "e2e",
                  sessionId: "e2e-session",
                  correct: true,
                }),
            );
            tx.oncomplete = () => {
              d.close();
              resolve();
            };
          };
        };
      }),
    [`lingua-worlds:lang-${lang}`, profileId, from, n, lang] as const,
  );
}


async function shots(page: Page, name: string) {
  for (const w of [360, 320, 1240]) {
    await page.setViewportSize({ width: w, height: w === 1240 ? 900 : 740 });
    for (const mode of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: mode });
      await page.waitForTimeout(w === 360 ? 1100 : 700);
      await page.screenshot({ path: `${DIR}/${name}-${w}-${mode}.png` });
    }
  }
  await page.setViewportSize({ width: 360, height: 740 });
  await page.emulateMedia({ colorScheme: 'light' });
}

for (const [lang, counts] of [['es', [0, 12, 60, 300, 4000]], ['fr', [0, 60, 300]], ['ja', [0, 60, 300]]] as const) {
  for (const n of counts) {
    test(`pictures ${lang} ${n}`, async ({ page }) => {
      test.setTimeout(600_000);
      await page.setViewportSize({ width: 360, height: 740 });
      await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
      if (n) await meet(page, lang, 0, n);
      await page.reload();
      await tab(page, 'Trip');
      await page.getByTestId('trip-stage').waitFor();
      await page.waitForTimeout(1500);
      await shots(page, `trip-${lang}-${n}`);
      const cele = page.getByTestId('celebrate');
      if (await cele.count()) await cele.getByRole('button').first().click();
      await tab(page, 'Me');
      await page.getByTestId('town').waitFor();
      await page.waitForTimeout(2000);
      await shots(page, `me-${lang}-${n}`);
      if (n >= 300) {
        await page.setViewportSize({ width: 360, height: 740 });
        await page.getByTestId('town').getByRole('button', { name: /whole town/i }).click();
        await page.waitForTimeout(1200);
        await page.screenshot({ path: `${DIR}/me-${lang}-${n}-whole.png` });
        writeFileSync(`${DIR}/me-${lang}-${n}-count.txt`, `${await page.getByTestId('town').getAttribute('data-count')}\n`);
      }
      if (n === 12 || n === 300) {
        await page.getByTestId('me-collection').locator('summary').first().click();
        await page.getByTestId('me-level').locator('summary').first().click();
        await page.waitForTimeout(500);
        await page.screenshot({ path: `${DIR}/me-${lang}-${n}-rows.png`, fullPage: true });
      }
      if (n === 0) {
        await tab(page, 'Trip');
        await page.getByTestId('trip-all-summary').click();
        await page.screenshot({ path: `${DIR}/trip-${lang}-${n}-all.png`, fullPage: true });
      }
      expect(await dump(page, `lingua-worlds:lang-${lang}`, 'mastery')).toEqual([]);
    });
  }
}

test('contact sheet of every island, and the big towns', async ({ page }) => {
  test.setTimeout(240_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }, { id: 'fr', role: 'study', level: 'beginner' }, { id: 'ja', role: 'study', level: 'beginner' }] });
  await page.setViewportSize({ width: 1500, height: 1000 });
  await page.goto('./#/islands');
  await page.getByTestId('island-sheet').waitFor();
  await expect(page.getByTestId('island-sheet')).toHaveAttribute('data-count', '27');
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${DIR}/islands-${mode}.png` });
  }
  for (const set of ['es', 'frja']) {
    await page.goto(`./#/islands?set=${set === 'es' ? 1 : 2}`);
    await page.getByTestId('island-sheet').waitFor();
    for (const mode of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: mode });
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${DIR}/islands-${set}-${mode}.png` });
    }
  }
  await page.emulateMedia({ colorScheme: 'light' });
  const lines: string[] = [];
  for (const n of [12, 60, 300, 4000]) {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(`./#/islands?town=${n}`);
    await page.getByTestId('island-sheet').waitFor();
    await expect(page.getByTestId('island-sheet')).toHaveAttribute('data-ms', /ms/, { timeout: 60_000 });
    const ms = await page.getByTestId('island-sheet').getAttribute('data-ms');
    const heap = await page.evaluate(() => (performance as unknown as { memory?: { usedJSHeapSize: number } }).memory?.usedJSHeapSize ?? 0);
    lines.push(`${n} words: draw ${ms}; JS heap ${(heap / 1048576).toFixed(0)} MB`);
    await page.screenshot({ path: `${DIR}/town-${n}-360.png` });
  }
  writeFileSync(`${DIR}/town-timings.txt`, lines.join('\n') + '\n');
});
