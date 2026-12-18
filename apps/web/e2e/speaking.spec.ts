// ADR-0055 addendum: a learner of Japanese or French reaches a microphone where every pack has content — the
// optional "Say it" card of a lesson (once, on a line just heard) and "Speak" in the reader. The one SpeakBox
// control: listen, speak, compare. Nothing is graded, stored or sent. Chromium's fake microphone (project flags).
import { expect, test, type Page } from '@playwright/test';
import { correctAnswer, dump, onboard, pickPlace, startSession, trackForeignRequests, typeAnswer, answerListen, echoInput } from './helpers';
import { axe } from './aiHelpers';

test.skip(({ browserName }) => browserName !== 'chromium', 'fake microphone flags are Chromium-only');

const PACKS = [
  { id: 'ja', level: 'N2 (≈ B1–B2)', bcp: 'ja-JP' },
  { id: 'fr', level: 'B1', bcp: 'fr-FR' },
] as const;

/** Speak → Stop → play back → "Sounded like it" on the given speaking control (self-check route). */
async function speakOnce(page: Page, scope: ReturnType<Page['getByTestId']>) {
  const box = scope.getByTestId('speak-box');
  await expect(box).toHaveAttribute('data-route', 'selfCheck');
  await box.getByRole('button', { name: /Speak/ }).click();
  await expect(box).toHaveAttribute('data-phase', 'listening');
  await page.waitForTimeout(700);
  await box.getByRole('button', { name: /Stop/ }).click();
  const self = box.getByTestId('speak-self');
  await expect(self).toBeVisible();
  // learner check 7 Dec 2026: the self-check is scrolled above the sticky Continue; one "Play the model" only
  await expect(self.getByRole('button', { name: /Sounded like it/ })).toBeInViewport({ ratio: 1 });
  await expect(self.getByRole('button', { name: /Try again/ })).toBeInViewport({ ratio: 1 });
  await expect(scope.getByRole('button', { name: /Play the model/ })).toHaveCount(1);
  await self.getByRole('button', { name: /Play my recording/ }).click();
  await expect(self.getByRole('button', { name: /Play the model/ })).toBeVisible();
  await self.getByRole('button', { name: /Sounded like it/ }).click();
  await expect(self).toContainText('nothing is graded');
  // shared styles: the self-check group has no browser-default frame
  expect(await self.locator('fieldset').evaluate((el) => getComputedStyle(el).borderTopWidth)).toBe('0px');
}

/** Walks one lesson to its end; returns how many screens carried the "Say it" card and whether it was used. */
async function walkLesson(page: Page, lang: string, onSayIt?: () => Promise<void>): Promise<{ sayIt: number; screens: string[] }> {
  let sayIt = 0;
  const screens: string[] = [];
  await page.getByTestId('floor-opener').waitFor();
  for (let guard = 0; guard < 200; guard++) {
    if ((await page.getByTestId('listen-card').isVisible()) && (await answerListen(page))) continue; // ADR-0072 listening item
    if (await page.getByTestId('stamp-moment').isVisible()) return { sayIt, screens };
    let hit = false;
    for (const k of ['opener', 'natural', 'culture'] as const) {
      const card = page.getByTestId(`floor-${k}`);
      if (!(await card.isVisible())) continue;
      screens.push(k);
      // ADR-0072: the opener asks first; its text and the Say-it card come with the result
      if ((await card.getAttribute('data-asks')) === '1') await answerListen(page, { stay: true });
      // voice first: the text (and with it the Say-it card) comes after the voice, or when asked for
      const showText = card.getByRole('button', { name: 'Show text' });
      if (await showText.isVisible()) {
        await expect(card.getByTestId('say-it')).toHaveCount(0);
        await showText.click();
      }
      // the route check and the card's own chunk load after the text shows
      if (k !== 'culture') await card.getByTestId('say-it').waitFor({ timeout: 2500 }).catch(() => undefined);
      if (await card.getByTestId('say-it').isVisible()) {
        sayIt++;
        await onSayIt?.();
      }
      // one tap skips it: the screen's own Continue, on screen without scrolling
      await expect(card.getByRole('button', { name: 'Next', exact: true })).toBeInViewport({ ratio: 1 });
      await card.getByRole('button', { name: 'Next', exact: true }).click();
      await card.waitFor({ state: 'detached' });
      hit = true;
      break;
    }
    if (hit) continue;
    if (await page.getByTestId('pretest').isVisible()) {
      await page.getByRole('button', { name: "I don't know" }).click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
      continue;
    }
    const notice = page.getByTestId('notice');
    if (await notice.isVisible()) {
      if (await notice.getByRole('button', { name: 'Next', exact: true }).isVisible()) await notice.getByRole('button', { name: 'Next', exact: true }).click();
      else await notice.locator('button.seg').first().click();
      await page.waitForTimeout(100);
      continue;
    }
    const echo = page.getByTestId('floor-echo');
    if (await echo.isVisible()) {
      await (await echoInput(page)).fill((await echo.getAttribute('data-text')) ?? '');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await page.getByRole('button', { name: /^(Next|Continue)$/ }).click();
      continue;
    }
    if (await page.getByTestId('recall').isVisible()) {
      await typeAnswer(page, await correctAnswer(page, lang));
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await page.getByTestId('feedback').waitFor();
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      await page.getByTestId('feedback').waitFor({ state: 'detached' });
      continue;
    }
    // (Continue belongs to the screens handled above: clicking it here could skip a screen that is just appearing)
    for (const name of ['Got it', 'Next']) {
      const b = page.getByRole('button', { name, exact: true });
      if (await b.isVisible()) {
        await b.click();
        break;
      }
    }
    await page.waitForTimeout(100);
  }
  throw new Error(`lesson did not end; screens: ${screens.join(',')}`);
}

for (const p of PACKS) {
  test(`${p.id}: "Say it" once in a lesson — speak, compare, nothing graded; skipped in one tap`, async ({ page }) => {
    test.setTimeout(240_000);
    const foreign = trackForeignRequests(page);
    await onboard(page, { packs: [{ id: p.id, role: 'study', level: p.level }] });
    await startSession(page, 5);
    let used = false;
    const first = await walkLesson(page, p.id, async () => {
      const card = page.getByTestId('say-it');
      await expect(card).toContainText('Say it');
      // ADR-0090 (item 13): one mic button; the "nothing is graded" sentence and the route line sit behind ⓘ
      await expect(card).not.toContainText('Nothing is graded');
      await card.getByTestId('say-it-info').click();
      await expect(page.getByTestId('say-it-info-sheet')).toContainText('Nothing is graded');
      await page.getByTestId('say-it-info-sheet').getByTestId('sheet-close').click();
      await axe(page);
      const before = (await dump(page, `lingua-worlds:lang-${p.id}`, 'reviewLog')).length;
      await speakOnce(page, card);
      await axe(page);
      // speaking wrote no evidence at all (no review event, no card change)
      expect((await dump(page, `lingua-worlds:lang-${p.id}`, 'reviewLog')).length).toBe(before);
      used = true;
    });
    expect(first.sayIt).toBe(1);
    expect(used).toBe(true);
    // the floor still records a checked, typed output for the screen session (speaking does not replace it)
    const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as { floor?: { output?: string } }[];
    expect(sessions.at(-1)?.floor?.output).toBe('verified');
    const events = (await dump(page, `lingua-worlds:lang-${p.id}`, 'reviewLog')) as { taskFormat?: string; spokenRoute?: string }[];
    expect(events.filter((e) => e.taskFormat === 'spoken' || e.spokenRoute)).toEqual([]);
    expect(foreign).toEqual([]);
    expect(await dump(page, 'lingua-worlds:core', 'requestLog')).toHaveLength(0);
  });

  test(`${p.id}: reader — tap Speak, repeat the line, compare with the model`, async ({ page }) => {
    await onboard(page, { packs: [{ id: p.id, role: 'study', level: p.level }] });
    await page.goto(`./#/read?lang=${p.id}`);
    await page.getByTestId('reader-text').first().click();
    await page.getByTestId('reader-body').waitFor();
    const whole = page.getByTestId('reader-speak-text');
    const perSentence = page.getByTestId('reader-speak').first();
    await expect(whole.or(perSentence).first()).toBeVisible();
    await axe(page);
    await ((await whole.isVisible()) ? whole : perSentence).click();
    const sheet = page.getByTestId('speak-sheet');
    await expect(sheet.getByTestId('speak-line')).toHaveAttribute('lang', p.bcp);
    await speakOnce(page, sheet);
    await axe(page);
    await sheet.getByTestId('sheet-close').click();
    await expect(sheet).toHaveCount(0);
    expect(await dump(page, `lingua-worlds:lang-${p.id}`, 'reviewLog')).toHaveLength(0);
  });
}

test('no "Say it" with sound off or on transit (speaking aloud does not fit there)', async ({ page }) => {
  test.setTimeout(240_000);
  await onboard(page, { packs: [{ id: 'fr', role: 'study', level: 'B1' }] });
  await pickPlace(page, 'transit');
  await startSession(page, 2);
  expect((await walkLesson(page, 'fr')).sayIt).toBe(0);
});
