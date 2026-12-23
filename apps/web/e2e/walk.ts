// Shared lesson walkers for the task-card and help-ladder specs (moved out of task-cards.spec.ts unchanged).
import type { Page } from '@playwright/test';
import { answerListen, correctAnswer, echoInput } from './helpers';

/** UI words of the current app language that these walks press. */
export const WORDS = {
  en: { cont: ['Continue', 'Got it', 'Next'], check: 'Check', dontKnow: "I don't know" },
  de: { cont: ['Weiter', 'Verstanden', 'Alles klar'], check: 'Prüfen', dontKnow: 'Weiß ich nicht' },
  zh: { cont: ['继续', '明白了', '下一个'], check: '检查', dontKnow: '我不知道' },
} as const;

export async function tapNotice(page: Page) {
  const notice = page.getByTestId('notice');
  const [a, b] = ((await notice.getAttribute('data-span')) ?? '0,0').split(',').map(Number);
  const segs = notice.locator('button.seg');
  const n = await segs.count();
  for (let k = 0; k < n; k++) {
    const st = Number(await segs.nth(k).getAttribute('data-start'));
    if (st >= a! && st < b!) {
      await segs.nth(k).click();
      return;
    }
  }
  if (n) await segs.first().click();
}

/** Walks the session until `want` holds: floor cards continue, intros are read, other pretests are "I don't know",
 * notices are tapped, other recalls answered right and sure. */
export async function walkUntil(page: Page, lang: string, ui: keyof typeof WORDS, want: () => Promise<boolean>): Promise<void> {
  const w = WORDS[ui];
  let more = 0;
  for (let guard = 0; guard < 250; guard++) {
    if (await want()) return;
    if (await page.getByTestId('session-empty').isVisible()) throw new Error('walkUntil: this lesson has nothing in it (session-empty), so the wanted card cannot come');
    if (await answerListen(page)) continue;
    if (await page.getByRole('heading', { name: /Nice work|Gut gemacht|做得好/ }).isVisible()) {
      // which card types a session draws is random: take up to three more mini-rounds before giving up
      const oneMore = page.getByRole('button', { name: /One more mini-round\?|Noch eine Mini-Runde\?|再来一小轮？/ });
      // it arrives once that round is planned, and never when it would be empty
      if (more < 3 && (await oneMore.waitFor({ timeout: 10_000 }).then(() => true, () => false))) {
        more++;
        await oneMore.click();
        continue;
      }
      throw new Error('session ended first');
    }
    if (await page.getByTestId('stamp-moment').isVisible()) {
      if (await want()) return; // it came up since the check above
      // the same on the stamp moment (ADR-0056): "Take a short walk" is the extra mini-round
      const walk = page.getByTestId('stamp-walk');
      if (more < 3 && (await walk.waitFor({ state: 'attached', timeout: 10_000 }).then(() => true, () => false))) {
        more++;
        await walk.click();
        continue;
      }
      throw new Error('session ended first');
    }
    if (await page.getByTestId('pretest').isVisible()) {
      // the card's help buttons arrive a moment after the card (pieces need the tokens): give `want` time to hold
      let held = false;
      for (let k = 0; k < 10 && !held; k++) {
        await page.waitForTimeout(100);
        held = await want();
      }
      if (held) return;
      await page.getByTestId('pretest').getByTestId('dont-know').click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
      continue;
    }
    const notice = page.getByTestId('notice');
    if ((await notice.isVisible()) && (await notice.locator('button.seg').count()) > 0) {
      await tapNotice(page);
      continue;
    }
    const echo = page.getByTestId('floor-echo');
    if ((await echo.isVisible()) && (await echo.getByRole('button', { name: w.check, exact: true }).isVisible())) {
      await (await echoInput(page)).fill((await echo.getAttribute('data-text')) ?? '');
      await echo.getByRole('button', { name: w.check, exact: true }).click();
      continue;
    }
    for (const id of ['recall', 'cleanrun']) {
      const card = page.getByTestId(id);
      // ADR-0047 addendum 4: a card with pieces opens with them; the walker answers with the keyboard
      const ti = card.getByTestId('type-instead');
      if ((await card.isVisible()) && (await ti.isVisible())) await ti.click();
      if ((await card.isVisible()) && (await card.locator('#answer').isVisible())) {
        await card.locator('#answer').fill(await correctAnswer(page, lang, id));
        await card.getByRole('button', { name: w.check, exact: true }).click();
        await page.getByTestId('feedback').waitFor();
      }
    }
    let clicked = false;
    for (const name of w.cont) {
      const b = page.getByRole('button', { name, exact: true }).last();
      if (await b.isVisible()) {
        await b.click();
        clicked = true;
        break;
      }
    }
    if (!clicked) await page.waitForTimeout(100);
  }
  throw new Error('card not reached');
}

/** Taps the bank's pieces in an order that spells `answer` (spaces ignored). */
export async function buildWithPieces(page: Page, card: string, answer: string): Promise<void> {
  const bank = page.getByTestId(card).getByTestId('pieces-bank');
  const labels = await bank.getByRole('button').allTextContents();
  const strip = (s: string) => s.replace(/\s+/g, '');
  const solve = (rest: string, used: number[]): number[] | undefined => {
    if (!rest) return used;
    for (let k = 0; k < labels.length; k++) {
      if (used.includes(k)) continue;
      const p = strip(labels[k]!);
      if (p && rest.startsWith(p)) {
        const r = solve(rest.slice(p.length), [...used, k]);
        if (r) return r;
      }
    }
    return undefined;
  };
  const order = solve(strip(answer), []);
  if (!order) throw new Error(`cannot build "${answer}" from ${JSON.stringify(labels)}`);
  for (const k of order) await bank.getByRole('button', { name: labels[k]!, exact: true }).first().click();
}

/** Journal → the time chip's sheet (label in the current app language) → Board → the place screen → the lesson. */
export async function board(page: Page, minutes?: string) {
  await page.getByTestId('journal').waitFor();
  if (minutes) {
    await page.getByTestId('time-chip').click();
    const sheet = page.getByTestId('time-sheet');
    await sheet.getByRole('button', { name: minutes, exact: true }).click();
    await sheet.getByTestId('sheet-close').click();
    await sheet.waitFor({ state: 'detached' });
  }
  await page.locator('[data-testid="resume"], [data-testid="start"]').first().click();
  await page.locator('[data-testid="place-go"], [data-testid="lesson"]').first().waitFor();
  const go = page.getByTestId('place-go');
  if (await go.isVisible()) await go.click();
  await page.getByTestId('lesson').waitFor();
}

