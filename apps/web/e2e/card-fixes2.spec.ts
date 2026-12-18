// ADR-0092 (Fable's second beginner walk-through): card fixes, ES is the proof pack (golden rule 2).
// - 320 px German, "New to it": the lesson cards pass axe including `label-content-name-mismatch` (every pill's name
//   starts with its visible word) and `scrollable-region-focusable`; "Copy the line" with pieces says "Bau die Zeile.",
//   keeps the top bar above the pieces, the line to copy in view and the Type pill whole; after Prüfen the built line
//   stays, read-only (no empty field).
// - "Can't listen" on the opening scene: the scene's kicker says "Read a scene".
// Screenshots when CARDS2_SHOTS names a folder.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { answerListen, onboard, pickPlace } from './helpers';
import { board } from './walk';

const shot = async (page: Page, name: string) => {
  if (!process.env.CARDS2_SHOTS) return;
  await page.evaluate(() => Promise.all(document.getAnimations().filter((x) => Number.isFinite(x.effect?.getComputedTiming().endTime as number)).map((x) => x.finished.catch(() => undefined))));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${process.env.CARDS2_SHOTS}/${name}.png` });
};

/** axe, serious/critical, with the experimental label-in-name rule switched on (Fable ran it). */
async function axeCard(page: Page, where: string) {
  await page.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity).map((a) => a.finished.catch(() => undefined)))).catch(() => undefined);
  const r = await new AxeBuilder({ page }).options({ rules: { 'label-content-name-mismatch': { enabled: true } } }).analyze();
  const bad = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
  for (const v of bad) for (const n of v.nodes.slice(0, 5)) console.log(`axe ${v.id} @ ${where} :: ${n.target.join(' ')} :: ${n.failureSummary?.replace(/\s+/g, ' ')}`);
  expect(bad.map((v) => `${v.id}: ${v.help}`), where).toEqual([]);
}

/** The box of an element in the viewport. */
const box = async (page: Page, testId: string) => (await page.getByTestId(testId).first().boundingBox())!;

test.describe('320 px German', () => {
  test.use({ viewport: { width: 320, height: 640 }, locale: 'de-DE' });

  test('ES "New to it": lesson cards pass axe (label in name, scrollable bank); Copy the line builds, stays in view and keeps the line', async ({ page }) => {
    test.setTimeout(300_000);
    await page.goto('./');
    await page.getByTestId('start-board').click();
    await page.getByTestId('pack-es').click();
    await page.getByTestId('start-level-new').click();
    await page.getByTestId('start-go').click();
    await page.getByTestId('lesson').waitFor();

    let recallChecked = false;
    let echoSeen = false;
    for (let guard = 0; guard < 300 && !echoSeen; guard++) {
      if (await answerListen(page)) continue;
      const walk = page.getByTestId('stamp-walk');
      if (await walk.isVisible()) {
        await walk.click(); // the next mini-round: the echo may come in a later lesson
        continue;
      }
      const recall = page.locator('[data-testid="recall"], [data-testid="pretest"]').first();
      if (await recall.isVisible()) {
        if (!recallChecked && (await recall.getByTestId('pieces-bank').isVisible())) {
          // Teile / Tippen / Weiß ich nicht / Unsicher: every pill's name starts with its visible word
          await axeCard(page, 'recall card with pieces');
          recallChecked = true;
        }
        await recall.getByTestId('dont-know').click();
        await page.waitForTimeout(150);
        continue;
      }
      const echo = page.getByTestId('floor-echo');
      if ((await echo.isVisible()) && (await echo.getByTestId('pieces-bank').isVisible())) {
        echoSeen = true;
        await expect(echo.getByTestId('echo-ask')).toHaveText('Bau die Zeile.');
        await expect(echo.locator('input')).toHaveCount(0);
        await shot(page, 'echo-320-de-pieces');
        const text = ((await echo.getAttribute('data-text')) ?? '').replace(/\s+/g, '');
        for (let k = 0; k < 30 && (await echo.getByTestId('pieces-bank').getByRole('button').count()); k++) {
          const placed = (await echo.locator('.piece-placed').allTextContents()).join('').replace(/\s+/g, '');
          const opts = echo.getByTestId('pieces-bank').getByRole('button');
          const labels = (await opts.allTextContents()).map((x) => x.replace(/\s+/g, ''));
          const k2 = labels.findIndex((l) => l && text.slice(placed.length).startsWith(l));
          if (k2 < 0) break;
          await opts.nth(k2).click();
        }
        await shot(page, 'echo-320-de-built');
        // the built line itself is on screen, not under the pinned line to copy
        const built0 = await page.getByTestId('pieces-line').boundingBox();
        const line0 = await box(page, 'echo-line');
        expect(built0!.y, 'built line below the line to copy').toBeGreaterThanOrEqual(line0.y + line0.height - 1);
        await axeCard(page, 'echo with pieces');
        // the top bar is above the pieces; the line to copy is below it, on screen; the Type pill is whole
        const top = await page.locator('.lesson-top').boundingBox();
        const line = await box(page, 'echo-line');
        expect(line.y, 'line below the top bar').toBeGreaterThanOrEqual(top!.y + top!.height - 1);
        expect(line.y + line.height, 'line on screen').toBeLessThanOrEqual(640);
        const stack = await page.evaluate(() => {
          const bar = document.querySelector('.lesson-top')!.getBoundingClientRect();
          const el = document.elementFromPoint(bar.left + bar.width / 2, bar.top + bar.height / 2);
          return !!el?.closest('.lesson-top');
        });
        expect(stack, 'nothing covers the top bar').toBe(true);
        const ti = await box(page, 'type-instead');
        expect(ti.y + ti.height, 'Tippen whole').toBeLessThanOrEqual(640);
        expect(ti.x + ti.width).toBeLessThanOrEqual(320);
        const built = (await echo.locator('.piece-placed').allTextContents()).join('').replace(/\s+/g, '');
        await echo.getByRole('button', { name: 'Prüfen', exact: true }).click();
        // after the check: the built line stays (read-only), no empty "type this line" field
        await expect(echo.getByTestId('echo-answer')).toBeVisible();
        expect(((await echo.getByTestId('echo-answer').textContent()) ?? '').replace(/\s+/g, '')).toBe(built);
        await expect(echo.locator('input')).toHaveCount(0);
        await shot(page, 'echo-320-de-checked');
        break;
      }
      for (const name of ['Weiter', 'Verstanden']) {
        const b = page.getByRole('button', { name, exact: true }).last();
        if (await b.isVisible()) {
          await b.click();
          break;
        }
      }
      const notice = page.getByTestId('notice');
      if ((await notice.isVisible()) && (await notice.locator('button.seg').count())) await notice.locator('button.seg').first().click();
      await page.waitForTimeout(120);
    }
    expect(recallChecked, 'a recall card with pieces was checked').toBe(true);
    expect(echoSeen, 'a Copy the line card with pieces was reached').toBe(true);
  });
});

test.describe('412 px English', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'fake microphone flags are Chromium-only');
  test.use({ viewport: { width: 412, height: 839 }, deviceScaleFactor: 2 });

  test("ES: Can't listen on the opening scene — its kicker says Read a scene", async ({ page }) => {
    test.setTimeout(120_000);
    await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
    await pickPlace(page, 'desk');
    await board(page, '15 min');
    const opener = page.getByTestId('opener-listen');
    await opener.waitFor();
    await opener.getByTestId('cant-listen').click();
    const read = page.getByTestId('floor-opener');
    await expect(read).toHaveAttribute('data-text-first', '1');
    await expect(read.locator('.card-kicker').first()).toHaveText('Read a scene');
    await expect(read).not.toContainText(/listen to a scene/i);
    await shot(page, 'opener-after-cant-listen');
  });
});
