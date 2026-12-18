// ADR-0080 moment-to-moment rewards (owner 16 Dec 2026), ES proof (golden rule 2): a right answer gets a praise word and a
// rising chime, 3 right in a row shows "3 in a row!", a miss gets no praise, no combo and no sound, a re-ask answered
// right says "Got it this time!", the bar starts slightly filled and fills on each answer, the finish celebrates
// (confetti, most-in-a-row tile, personal best) and the "Sound effects" setting (on by default) turns the chime off.
// axe: no serious/critical violations on the right-answer panel and the finish.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { answerListen, correctAnswer, dump, onboard, pickPlace, startSession, toFirstRecall, typeAnswer, echoInput } from './helpers';

/** Counts synthesised notes: the WebAudio context is replaced by a counter before the app starts. */
async function countNotes(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __notes: number; AudioContext: unknown };
    w.__notes = 0;
    const param = { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} };
    w.AudioContext = class {
      currentTime = 0;
      state = 'running';
      destination = {};
      resume() {
        return Promise.resolve();
      }
      createOscillator() {
        w.__notes++;
        return { type: '', frequency: param, connect() {}, start() {}, stop() {} };
      }
      createGain() {
        return { gain: param, connect() {} };
      }
    };
  });
}
const notes = (page: Page) => page.evaluate(() => (window as unknown as { __notes: number }).__notes);

async function axe(page: Page, what: string) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${what} ${v.id}: ${v.help}`)).toEqual([]);
}

/** Moves past every screen that is not a recall card (scene, intro, guess, notice, listening, echo, clean run). */
async function toNextRecallOrEnd(page: Page, lang: string): Promise<'recall' | 'end'> {
  for (let k = 0; k < 120; k++) {
    if (await page.locator('[data-testid="stamp-moment"], [data-testid="session-finish"]').first().isVisible()) return 'end';
    if (await page.getByTestId('recall').isVisible()) return 'recall';
    if (await page.getByTestId('pretest').isVisible()) {
      await page.getByRole('button', { name: "I don't know" }).click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
      continue;
    }
    if (await page.getByTestId('cleanrun').isVisible()) {
      await page.getByLabel('Your answer').fill(await correctAnswer(page, lang, 'cleanrun'));
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await page.getByRole('button', { name: 'Next' }).click();
      continue;
    }
    const echo = page.getByTestId('floor-echo');
    if (await echo.isVisible()) {
      await (await echoInput(page)).fill((await echo.getAttribute('data-text')) ?? '');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await page.getByRole('button', { name: /^(Next|Continue)$/ }).click();
      continue;
    }
    if (await answerListen(page)) continue;
    const notice = page.getByTestId('notice');
    if ((await notice.isVisible()) && !(await notice.getByRole('button', { name: 'Next', exact: true }).isVisible())) {
      const [a, b] = ((await notice.getAttribute('data-span')) ?? '0,0').split(',').map(Number);
      const segs = notice.locator('button.seg');
      for (let i = 0; i < (await segs.count()); i++) {
        const st = Number(await segs.nth(i).getAttribute('data-start'));
        const en = Number(await segs.nth(i).getAttribute('data-end'));
        if (st < b! && en > a!) {
          await segs.nth(i).click();
          break;
        }
      }
      await notice.getByText('✓ Right').waitFor();
    }
    for (const name of ['Continue', 'Got it', 'Next', 'Carry on']) {
      const btn = page.getByRole('button', { name, exact: true });
      if (await btn.isVisible()) {
        await btn.click();
        break;
      }
    }
    await page.waitForTimeout(120);
  }
  throw new Error('no recall card and no end');
}

test('ES: praise, combo, quiet miss, "Got it this time!", filling bar, finish celebration and personal best', async ({ page }) => {
  test.setTimeout(600_000);
  await countNotes(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  // an earlier record of 1 in a row, so this lesson's run is a new personal best
  const [profile] = (await dump(page, 'lingua-worlds:core', 'profiles')) as { id: string }[];
  await page.evaluate(
    (profileId) =>
      new Promise<void>((resolve, reject) => {
        const req = indexedDB.open('lingua-worlds:core');
        req.onsuccess = () => {
          const tx = req.result.transaction('settings', 'readwrite');
          tx.objectStore('settings').put({ profileId, key: 'rewards.bestCombo', value: { best: 1 }, updatedAt: Date.now() });
          tx.oncomplete = () => (req.result.close(), resolve());
          tx.onerror = () => reject(tx.error);
        };
        req.onerror = () => reject(req.error);
      }),
    profile!.id,
  );
  await pickPlace(page, 'desk');
  await startSession(page, 15);
  // endowed progress: the bar never opens empty
  const fill = page.getByTestId('lesson-progress').locator('.pbar-fill');
  const startPct = parseFloat(await fill.evaluate((el) => (el as HTMLElement).style.width));
  expect(startPct).toBeGreaterThan(0);
  expect(startPct).toBeLessThan(15);

  await toFirstRecall(page);
  const fb = page.getByTestId('feedback');
  // the cards after the opener arrived with their sting (ADR-0082: 2 soft notes each)
  const stung = await notes(page);
  expect(stung).toBeGreaterThan(0);
  // 1) a miss: no praise, no combo, no sound (and the amber panel)
  await typeAnswer(page, 'zzz');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await fb.waitFor();
  await expect(fb).toHaveAttribute('data-tone', 'retry');
  await page.waitForTimeout(700);
  await expect(fb.getByTestId('praise')).toHaveCount(0);
  await expect(fb.getByTestId('combo')).toHaveCount(0);
  await expect(page.getByTestId('lesson-progress')).not.toHaveAttribute('data-answered', 'on'); // no gleam on a miss
  await expect(fb).not.toContainText(/streak|lost|lose/i);
  expect(await notes(page)).toBe(stung);
  await page.getByRole('button', { name: 'Next' }).click();

  // 2) right answers: praise each time, a chime, the bar fills at once, 3 in a row shows the combo
  let sawCombo = false;
  let sawAgain = false;
  for (let guard = 0; guard < 90; guard++) {
    if ((await toNextRecallOrEnd(page, 'es')) === 'end') break;
    const recall = page.getByTestId('recall');
    const reask = (await recall.getAttribute('data-reask')) === '1'; // ADR-0088: "I don't know" is on every recall now
    const before = Number(await page.getByTestId('lesson-progress').getAttribute('aria-valuenow'));
    const n0 = await notes(page);
    await typeAnswer(page, await correctAnswer(page, 'es'));
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await fb.waitFor();
    if ((await fb.getAttribute('data-tone')) !== 'ok') {
      await page.getByRole('button', { name: 'Next' }).click();
      continue;
    }
    // any answer counted right ("mind the …" included) gets the praise; the check stamp pops with its ring and sparks
    const praise = fb.getByTestId('praise');
    await expect(praise).toBeVisible();
    const ico = fb.locator('.fb-ico').first();
    expect(await ico.evaluate((el) => getComputedStyle(el).animationName)).toBe('rw-stamp');
    expect(await ico.evaluate((el) => [getComputedStyle(el, '::before').animationName, getComputedStyle(el, '::after').animationName])).toEqual(['lw-ok-ring', 'lw-sparks']);
    await expect(page.getByTestId('lesson-progress')).toHaveAttribute('data-answered', 'on');
    if (reask) {
      await expect(praise).toHaveText('Got it this time!');
      sawAgain = true;
    }
    if (!reask) expect(Number(await page.getByTestId('lesson-progress').getAttribute('aria-valuenow'))).toBe(before + 1);
    await expect.poll(() => notes(page), { timeout: 8000 }).toBeGreaterThan(n0);
    // the combo shows only at 3, 5, 10, 15 … right answers in a row (clean-run answers count too)
    const combo = fb.getByTestId('combo');
    if (await combo.count()) {
      const n = Number(((await combo.textContent()) ?? '').match(/\d+/)?.[0]);
      expect(n === 3 || (n >= 5 && n % 5 === 0)).toBe(true);
      await expect(page.getByTestId('lesson-progress')).toHaveAttribute('data-combo', 'on');
      if (n === 3 && !sawCombo) {
        await expect(combo).toHaveText('3 in a row!');
        await axe(page, 'combo panel');
        sawCombo = true;
      }
    }
    await page.getByRole('button', { name: 'Next' }).click();
  }
  expect(sawCombo).toBe(true);
  expect(sawAgain).toBe(true);

  // 3) the finish: confetti, the most-in-a-row tile, the personal best; no guilt copy
  const end = page.locator('[data-testid="stamp-moment"], [data-testid="session-finish"]').first();
  await end.waitFor();
  await expect(end.getByTestId('confetti')).toBeVisible();
  await expect(end.getByTestId('tile-combo')).toContainText(/\d+\s*most in a row/);
  await expect(end.getByTestId('tile-combo-sr')).toHaveText(/^Most right answers in a row: \d+$/); // the tiles are aria-hidden: the same fact as text
  await expect(end.getByTestId('personal-best')).toContainText(/New personal best: \d+ in a row!/);
  await expect(end).not.toContainText(/streak|overdue|lost/i);
  await page.waitForTimeout(2000);
  await axe(page, 'finish');
  // reduced motion: no confetti
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(end.getByTestId('confetti')).toBeHidden();
});

test('ES: "Sound effects" is on by default; turned off, a right answer still gets its praise but no sound', async ({ page }) => {
  test.setTimeout(180_000);
  await countNotes(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.goto('./#/settings');
  const ap = page.getByTestId('appearance');
  const group = ap.getByRole('group', { name: 'Sound effects' });
  await expect(group.getByRole('button', { name: 'On', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await group.getByRole('button', { name: 'Off', exact: true }).click();
  await expect(group.getByRole('button', { name: 'Off', exact: true })).toHaveAttribute('aria-pressed', 'true');
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('lingua-worlds:appearance'))) ?? '{}')).toMatchObject({ sfx: 'off', sfxChosen: true });
  await page.reload();
  await page.goto('./#/settings');
  await expect(page.getByTestId('appearance').getByRole('group', { name: 'Sound effects' }).getByRole('button', { name: 'Off', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('./#/');
  await page.getByTestId('journal').waitFor();
  await pickPlace(page, 'desk');
  await startSession(page, 5);
  await toFirstRecall(page);
  await typeAnswer(page, await correctAnswer(page, 'es'));
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await expect(page.getByTestId('feedback')).toHaveAttribute('data-tone', 'ok');
  await expect(page.getByTestId('praise')).toBeVisible();
  await page.waitForTimeout(1500);
  expect(await notes(page)).toBe(0);
});
