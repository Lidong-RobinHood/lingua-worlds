// LANGUAGE_PACK_SPEC §3.17c, ALGORITHMS §9.7 (ADR-0053 Proposed), ES proof (golden rule 2): memory hooks show in the
// Library, on the new-item card and after a miss — never while a recall is open; the first session of the day opens
// with the theme of the day; the media corner names a work without a link; no request leaves the origin; axe clean.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { correctAnswer, onboard, startSession, trackForeignRequests, typeAnswer, answerListen, echoInput } from './helpers';

const LANG = 'es';

async function axe(page: Page, where: string) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity));
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`), where).toEqual([]);
}

test('memory hooks in the Library (ES): a grammar point and a word show their hooks, labelled, without links', async ({ page }) => {
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await page.goto(`./#/library/${LANG}/grammar/${encodeURIComponent('es.gram.ES033')}`);
  const detail = page.getByTestId('lib-grammar-detail');
  await expect(detail).toBeVisible();
  const notes = detail.getByTestId('hook-notes');
  await expect(notes).toBeVisible();
  await expect(notes).toContainText('estar');
  await expect(notes).toContainText('Written by AI · not yet checked');
  await expect(notes.locator('a')).toHaveCount(0);
  await expect(notes.locator('[data-kind]')).toHaveCount(2);
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode });
    await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
    await axe(page, `library hooks ${mode}`);
  }
  await page.emulateMedia({ colorScheme: 'light' });

  await page.goto(`./#/library/${LANG}/word/${encodeURIComponent('es.lexeme.casa')}`);
  const word = page.getByTestId('lib-word-detail');
  await expect(word.getByTestId('hook-notes')).toContainText('Casablanca');
  // a general-knowledge fact is labelled as not re-checked
  await expect(word.getByTestId('hook-notes')).toContainText('Fact not re-checked');
  expect(foreign).toEqual([]);
});

test('session (ES): theme of the day on the opener, hooks on the new-item card and after a miss, never beside an open recall', async ({ page }) => {
  test.setTimeout(300_000);
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  // 15 min: the beginner on-ramp (ADR-0088) starts with short words; the everyday ones with hooks follow within the lesson
  await startSession(page, 15);

  // first session of the day: the theme's scene opens the session and its note sits under it
  const opener = page.getByTestId('floor-opener');
  await opener.waitFor();
  if ((await opener.getAttribute('data-asks')) === '1') await answerListen(page, { stay: true }); // ADR-0072: the text comes after the answer
  const theme = opener.getByTestId('theme-note');
  // voice first (ALGORITHMS §9.1): the theme note comes with the scene text, not before the voice
  const showText = opener.getByRole('button', { name: 'Show text' });
  if (await showText.isVisible()) {
    await expect(theme).toHaveCount(0);
    await showText.click();
  }
  // ADR-0090 (item 13): the scene's title and description fold under the opener's More
  await expect(theme).toBeHidden();
  await opener.getByTestId('opener-more-open').click();
  await expect(theme).toBeVisible();
  await expect(theme).toContainText('Scene of the day');
  await expect(theme.locator('[lang="es-ES"]')).toBeVisible();
  await axe(page, 'opener with theme');
  await opener.getByRole('button', { name: 'Next', exact: true }).click();

  let introHooks = 0;
  let missHooks = 0;
  let asked = 0;
  let media = 0;
  let themedEcho = 0;
  for (let guard = 0; guard < 400; guard++) {
    if (await answerListen(page)) continue; // ADR-0072 listening cards
    if (await page.getByTestId('stamp-moment').isVisible()) break;
    const gotIt = page.getByTestId('intro-next');
    if (await gotIt.isVisible()) {
      // ADR-0090 (item 14): the memory hook sits under the new-item card's More
      if (await page.getByTestId('intro-more-open').isVisible()) await page.getByTestId('intro-more-open').click();
      if (await page.getByTestId('hook-notes').isVisible()) {
        if (introHooks === 0) await axe(page, 'intro with hook');
        introHooks++;
      }
      await gotIt.click();
      continue;
    }
    if (await page.getByTestId('pretest').isVisible()) {
      await expect(page.getByTestId('hook-notes')).toHaveCount(0);
      await page.getByRole('button', { name: "I don't know" }).click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
      continue;
    }
    const notice = page.getByTestId('notice');
    if (await notice.isVisible()) {
      await expect(page.getByTestId('hook-notes')).toHaveCount(0);
      if (await notice.getByRole('button', { name: 'Next', exact: true }).isVisible()) {
        await notice.getByRole('button', { name: 'Next', exact: true }).click();
        continue;
      }
      const [a, b] = ((await notice.getAttribute('data-span')) ?? '0,0').split(',').map(Number);
      const segs = notice.locator('button.seg');
      const n = await segs.count();
      for (let k = 0; k < n; k++) {
        const st = Number(await segs.nth(k).getAttribute('data-start'));
        if (st >= a! && st < b!) {
          await segs.nth(k).click();
          break;
        }
      }
      await notice.getByText('✓ Right').waitFor();
      continue;
    }
    const echo = page.getByTestId('floor-echo');
    if (await echo.isVisible()) {
      if (await echo.locator('label[data-themed]').count()) themedEcho++;
      await (await echoInput(page)).fill((await echo.getAttribute('data-text')) ?? '');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await page.getByRole('button', { name: /^(Next|Continue)$/ }).click();
      continue;
    }
    let floorHit = false;
    for (const k of ['opener', 'natural', 'culture'] as const) {
      const card = page.getByTestId(`floor-${k}`);
      if (await card.isVisible()) {
        const corner = card.getByTestId('media-corner');
        if (await corner.count()) {
          media++;
          await expect(corner.locator('a')).toHaveCount(0);
          await axe(page, 'culture with media corner');
        }
        await card.getByRole('button', { name: 'Next', exact: true }).click();
        floorHit = true;
        break;
      }
    }
    if (floorHit) continue;
    const recall = page.getByTestId('recall');
    if (await recall.isVisible()) {
      // honest mastery: no pack hook while the answer is open
      await expect(page.getByTestId('hook-notes')).toHaveCount(0);
      const right = await correctAnswer(page, LANG);
      const wrong = asked % 2 === 1;
      await typeAnswer(page, wrong ? 'zzz' : right);
      await page.getByRole('button', { name: wrong ? "Check — I'm not sure" : 'Check', exact: true }).click();
      asked++;
      const fb = page.getByTestId('feedback');
      await fb.waitFor();
      if (wrong) {
        if (await fb.getByTestId('hook-notes').count()) {
          if (missHooks === 0) await axe(page, 'feedback with hook');
          missHooks++;
        }
      } else if (!(await fb.getByTestId('partial').count())) {
        // a clean correct answer: no hook
        await expect(fb.getByTestId('hook-notes')).toHaveCount(0);
      }
      if (await page.getByTestId('rescue').isVisible()) await page.getByRole('button', { name: 'Not now' }).click();
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      continue;
    }
    await page.waitForTimeout(100);
  }
  expect(asked).toBeGreaterThan(0);
  expect(introHooks).toBeGreaterThan(0);
  expect(missHooks).toBeGreaterThan(0);
  // informational counters: the media corner and the themed echo depend on the theme of the day and the queue
  test.info().annotations.push({ type: 'hooks', description: `intro ${introHooks}, miss ${missHooks}, media ${media}, themed echo ${themedEcho}` });
  expect(foreign).toEqual([]);
});
