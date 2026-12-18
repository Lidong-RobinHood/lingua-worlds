// Learner check 9 Dec 2026 (ADR-0063, UI_SPEC §3.3, §11): the feedback says one of three calm things — "✓ Right",
// "Right — mind the accents" (a slip that counts) or "Not this time" (with the learner's answer and the right one) — and
// the guess-first card gets a verdict line with the sentence still on screen. Run on the ES pack (golden rule 2) at a
// wide and a narrow phone width, with axe on every state.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { answerListen, correctAnswer, ensureTyping, onboard, startSession, typeAnswer, echoInput } from './helpers';

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}
/** the answer with its first plain vowel accented: a spelling slip the lenient check counts (ACC) */
const withAccent = (s: string) => s.replace(/[aeiou]/, (v) => ({ a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' })[v]!);

for (const width of [839, 500]) {
  test.describe(`at ${width} px`, () => {
    test.use({ viewport: { width, height: 900 } });
    test(`es: right / right — mind the accents / not this time, and the guess-first verdict (${width} px)`, async ({ page }) => {
      test.setTimeout(300_000);
      // B2 (grammar first), not "New to it": the beginner on-ramp starts with one-word greetings read for meaning
      // (ADR-0088 addendum), so typed pack-checked answers and guess-first cards would come only lessons later
      await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'B2' }] });
      await startSession(page, 5);
      const seen = { guess: false, right: false, slip: false, miss: false };
      let rounds = 0;
      for (let guard = 0; guard < 600 && !Object.values(seen).every(Boolean); guard++) {
        if (await answerListen(page)) continue; // ADR-0072 listening cards
        if (await page.getByTestId('stamp-moment').isVisible()) {
          if (++rounds >= 8) break;
          await page.getByTestId('stamp-walk').click();
          await page.getByTestId('lesson').waitFor();
          continue;
        }
        if (await page.getByTestId('guess-verdict').isVisible()) {
          await page.getByTestId('intro-next').click();
          continue;
        }
        // a card's own big button (Next since ADR-0090); the feedback panel's Next is pressed below, after it is read
        const cont = page.locator('button.bottom').filter({ hasText: /^(Next|Continue)$/ }).first();
        if (await cont.isVisible()) await cont.click();
        const notice = page.getByTestId('notice');
        if ((await notice.isVisible()) && (await notice.locator('button.seg').count()) > 0 && !(await notice.getByTestId('notice-verdict').isVisible())) {
          await notice.locator('button.seg').first().click();
          continue;
        }
        if (await page.getByTestId('floor-echo').isVisible()) {
          await (await echoInput(page)).fill((await page.getByTestId('floor-echo').getAttribute('data-text')) ?? '');
          await page.getByRole('button', { name: 'Check', exact: true }).click();
          continue;
        }
        const pre = page.getByTestId('pretest');
        if (await pre.isVisible()) {
          if (seen.guess) {
            await page.getByRole('button', { name: "I don't know" }).click();
            await pre.waitFor({ state: 'detached' });
            continue;
          }
          const right = await correctAnswer(page, 'es', 'pretest');
          await ensureTyping(page);
          await page.getByLabel('Your answer').fill(right);
          await pre.getByRole('button', { name: 'Check', exact: true }).click();
          const v = page.getByTestId('guess-verdict');
          await expect(v).toBeVisible();
          await expect(v).toHaveAttribute('data-correct', 'true');
          await expect(v.getByRole('status')).toContainText('Your guess was right.');
          await axe(page);
          seen.guess = true;
          continue;
        }
        const recall = page.getByTestId('recall');
        if (!(await recall.isVisible())) {
          await page.waitForTimeout(100);
          continue;
        }
        const right = await correctAnswer(page, 'es');
        const isPack = (await recall.getAttribute('data-check')) === 'pack';
        // a pack-checked answer without accents can carry a slip; take it whenever one comes (they are rarer)
        const slippable = isPack && withAccent(right) !== right && !/[áéíóú]/.test(right);
        const fb = page.getByTestId('feedback');
        if (!seen.slip && slippable) {
          const slip = withAccent(right);
          await typeAnswer(page, slip);
          await page.getByRole('button', { name: 'Check', exact: true }).click();
          await expect(fb.getByText('Right — mind the accents', { exact: true })).toBeVisible();
          await expect(fb.getByTestId('partial')).toHaveText(`You wrote “${slip}” — it is written “${right}”.`);
          await axe(page);
          seen.slip = true;
        } else if (!seen.right) {
          await typeAnswer(page, right);
          await page.getByRole('button', { name: 'Check', exact: true }).click();
          // ADR-0082: a right answer shows the ✓ and the praise word; the panel is named "✓ Right"
          await expect(fb).toHaveAttribute('data-tone', 'ok');
          await expect(fb).toHaveAttribute('aria-label', '✓ Right');
          await expect(fb.getByTestId('praise')).toBeVisible();
          await expect(fb.getByTestId('fb-sentence')).toBeVisible();
          await axe(page);
          seen.right = true;
        } else if (!seen.miss) {
          await typeAnswer(page, 'zzz');
          await page.getByRole('button', { name: 'Check', exact: true }).click();
          await expect(fb.getByText('Not this time', { exact: true })).toBeVisible();
          await expect(fb.getByTestId('your-answer')).toHaveText('Your answer: zzz');
          await expect(fb.getByTestId('answer-line')).toBeVisible();
          await expect(fb.getByTestId('was-right')).toHaveCount(0);
          await axe(page);
          seen.miss = true;
        } else {
          await typeAnswer(page, right);
          await page.getByRole('button', { name: 'Check', exact: true }).click();
        }
        await page.getByRole('button', { name: 'Next', exact: true }).click();
      }
      expect(seen).toEqual({ guess: true, right: true, slip: true, miss: true });
    });
  });
}
