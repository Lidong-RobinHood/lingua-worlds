// ADR-0100: the 3D Trip and Me. Both tabs at phone width in es, fr and ja (ES is the proof): the picture is there (WebGL or the
// flat stand-in), one gold button, nothing sideways, folded rows open, axe in light and dark; Me with 0 and with a few
// dozen words (the town's count follows the Me number, a list of the same words exists for screen readers).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, openAllStops, openMeRows, tab } from './helpers';

async function axeBoth(page: Page) {
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode });
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });
}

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

for (const lang of ['es', 'fr', 'ja'] as const) {
  test(`Trip (${lang}): the 3D window, the card with one gold Board, All stops folded; no sideways scroll; axe`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
    await tab(page, 'Trip');
    await expect(page.getByTestId('trip-stage')).toBeVisible();
    await expect(page.getByTestId('trip-stage')).toHaveAttribute('data-to', /.+/);
    await expect(page.getByTestId('trip-card')).toBeVisible();
    await expect(page.getByTestId('trip-count')).toContainText(/0 of 30/);
    await expect(page.getByTestId('trip-card').locator('.poster-gold')).toHaveCount(1);
    await expect(page.getByTestId('path-continue')).toBeInViewport({ ratio: 1 });
    await expect(page.getByTestId('trip-all-summary')).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await expect(page.locator('main')).not.toContainText(/locked —|overdue|streak/i);
    await axeBoth(page);
    await openAllStops(page);
    await expect(page.getByTestId('trip-stops')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}

for (const [lang, n] of [['es', 0], ['es', 12], ['fr', 12], ['ja', 12]] as const) {
  test(`Me (${lang}, ${n} words): the town, the number, the rows; the words are listed for screen readers; axe`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 360, height: 740 });
    await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
    if (n) await meet(page, lang, 0, n);
    await page.reload();
    await tab(page, 'Me');
    const town = page.getByTestId('town');
    await expect(town).toBeVisible();
    await expect(town).toHaveAttribute('data-count', String(n));
    await expect(page.getByTestId('me-hero')).toBeVisible();
    await expect(page.getByTestId('me-hero').locator('.me-num')).toHaveText(String(n));
    await expect(page.getByTestId('me-collection')).toBeVisible();
    await expect(page.getByTestId('me-level')).toBeVisible();
    await expect(page.getByTestId('me-settings')).toBeVisible();
    if (n) {
      await page.getByTestId('town-list').locator('summary').focus(); // a screen-reader control: reached by keyboard
      await page.keyboard.press('Enter');
      await expect(page.getByTestId('town-list').getByRole('button')).toHaveCount(n);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await axeBoth(page);
    await openMeRows(page);
    await expect(page.getByTestId('mastery')).toBeVisible();
    await expect(page.getByTestId('ruler')).toHaveCount(5);
    expect(await dump(page, `lingua-worlds:lang-${lang}`, 'mastery')).toEqual([]); // looking at the town grants nothing
  });
}
