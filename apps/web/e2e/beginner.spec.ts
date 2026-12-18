// ADR-0088 beginner on-ramp (Fable's lazy-beginner walk-through, 18 Dec 2026): a "New to it" learner always has an
// easy way to answer — word pieces on every recall (a one-word answer as whole-word pieces) and "I don't know" on every
// recall card; "Copy the line" starts with the line's own pieces; a Japanese beginner is offered the kana course on the
// ticket, before the first lesson; the Journal kiosk never shows a beginner a tip above A2. ES is the proof pack.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { answerListen, skipTour } from './helpers';

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

async function bookNewToIt(page: Page, id: string): Promise<void> {
  await page.goto('./');
  await page.getByTestId('start-board').click();
  await page.getByTestId(`pack-${id}`).click();
  await page.getByTestId('start-level-new').click();
  await page.getByTestId('start-ticket').waitFor();
}

/** Walks the first lesson; checks every recall and echo on the way; returns what it saw. ADR-0088 addendum (owner 18
 * Dec 2026): every listening question on the on-ramp is answered by tapping options (never typed); `onPrompt` sees each
 * recall and guess-first card before it is answered. */
async function walkFirstLesson(page: Page, onPrompt?: (card: Locator) => Promise<void>): Promise<{ recalls: number; echoes: number; listens: number }> {
  let recalls = 0;
  let echoes = 0;
  let listens = 0;
  for (let guard = 0; guard < 120; guard++) {
    if ((await page.getByTestId('session-finish').isVisible()) || (await page.getByTestId('stamp-moment').isVisible())) return { recalls, echoes, listens };
    const listen = page.locator('[data-testid="opener-listen"], [data-testid="listen-card"]').first();
    if ((await listen.isVisible()) && !(await listen.getByTestId('listen-result').isVisible())) {
      listens++;
      await expect(listen.locator('#listen-answer')).toHaveCount(0);
    }
    if (await answerListen(page)) continue;
    const recall = page.getByTestId('recall');
    if (await recall.isVisible()) {
      recalls++;
      await onPrompt?.(recall);
      await expect(recall.getByTestId('dont-know')).toBeVisible();
      await expect(recall.getByTestId('pieces-bank')).toBeVisible();
      if (recalls === 1) await axe(page);
      await recall.getByTestId('dont-know').click();
      await page.getByRole('button', { name: /^(Next|Continue)$/ }).first().click();
      continue;
    }
    const pre = page.getByTestId('pretest');
    if (await pre.isVisible()) {
      await onPrompt?.(pre);
      await expect(pre.getByTestId('pieces-bank')).toBeVisible();
      await pre.getByTestId('dont-know').click();
      await pre.waitFor({ state: 'detached' });
      continue;
    }
    const echo = page.getByTestId('floor-echo');
    if (await echo.isVisible()) {
      echoes++;
      await expect(echo.getByTestId('pieces-bank')).toBeVisible();
      // build the line from its own pieces: the right order is the line itself
      const text = ((await echo.getAttribute('data-text')) ?? '').replace(/\s+/g, '');
      for (let k = 0; k < 20 && (await echo.getByTestId('pieces-bank').getByRole('button').count()); k++) {
        const placed = (await echo.locator('.piece-placed').allTextContents()).join('').replace(/\s+/g, '');
        const rest = text.slice(placed.length);
        const opts = echo.getByTestId('pieces-bank').getByRole('button');
        const labels = (await opts.allTextContents()).map((x) => x.replace(/\s+/g, ''));
        const k2 = labels.findIndex((l) => l && rest.startsWith(l));
        if (k2 < 0) break;
        await opts.nth(k2).click();
      }
      await echo.getByRole('button', { name: 'Check', exact: true }).click();
      await expect(echo.locator('.verdict-line')).toHaveAttribute('data-tone', 'ok');
      await expect(echo.getByTestId('echo-answer')).toBeVisible(); // ADR-0092: the built line stays after Check
      await expect(echo.locator('input')).toHaveCount(0);
      await echo.getByRole('button', { name: 'Next', exact: true }).click();
      continue;
    }
    const notice = page.getByTestId('notice');
    if (await notice.isVisible()) {
      const go = notice.getByRole('button', { name: /^(Next|Continue)$/ });
      if (await go.isVisible()) await go.click();
      else if ((await notice.locator('button.seg').count()) > 0) await notice.locator('button.seg').first().click();
      await page.waitForTimeout(100);
      continue;
    }
    for (const name of ['Got it', 'Continue', 'Next']) {
      const b = page.getByRole('button', { name, exact: true });
      if (await b.isVisible()) {
        await b.click();
        break;
      }
    }
    await page.waitForTimeout(100);
  }
  throw new Error('first lesson did not finish');
}

test('es "New to it": pieces and "I don\'t know" on every recall of the first lesson; echo starts with pieces', async ({ page }) => {
  await bookNewToIt(page, 'es');
  await expect(page.getByTestId('start-script')).toHaveCount(0); // ES proof: no script of its own
  await page.getByTestId('start-go').click();
  await page.getByTestId('lesson').waitFor();
  const seen = await walkFirstLesson(page);
  expect(seen.recalls + seen.echoes).toBeGreaterThan(0);
});

test('ja "New to it": the ticket offers the kana course before the first lesson', async ({ page }) => {
  await bookNewToIt(page, 'ja');
  const script = page.getByTestId('start-script');
  await expect(script).toContainText('Hiragana');
  await axe(page);
  await script.click();
  await expect(page.getByTestId('script-group').first()).toBeVisible();
});

test('ja "I know a lot": no kana offer on the ticket', async ({ page }) => {
  await page.goto('./');
  await page.getByTestId('start-board').click();
  await page.getByTestId('pack-ja').click();
  await page.getByTestId('start-level-lot').click();
  await page.getByTestId('level-ja').getByRole('button', { name: /^N3\b/ }).click();
  await page.getByTestId('start-ticket').waitFor();
  await expect(page.getByTestId('start-script')).toHaveCount(0);
});

test('es beginner: the Journal kiosk never shows a tip starting above A2', async ({ page }) => {
  await bookNewToIt(page, 'es');
  await page.getByTestId('start-skip').click();
  await page.getByTestId('journal').waitFor();
  await skipTour(page);
  const kiosk = page.getByTestId('corner-kiosk');
  if (await kiosk.count()) await expect(kiosk).not.toContainText(/· (B1|B2|C1)/);
});

// ADR-0088 addendum (owner 18 Dec 2026, second walk-through item 7): a Japanese beginner reads the prompt with furigana
// before answering (the reading-aid mode's beginner default), never over the gap itself
test('ja "New to it": prompts carry furigana before the answer; listening is options only', async ({ page }) => {
  await bookNewToIt(page, 'ja');
  await page.getByTestId('start-go').click();
  await page.getByTestId('lesson').waitFor();
  let withKanji = 0;
  const seen = await walkFirstLesson(page, async (card) => {
    const prompt = card.locator('.prompt-card .tl').first();
    const text = (await prompt.textContent()) ?? '';
    if (!/[\u4e00-\u9fff]/u.test(text)) return;
    withKanji++;
    await expect(card.getByTestId('aid-sentence').locator('ruby').first()).toBeVisible();
    await expect(card.getByTestId('aid-sentence').locator('.gap ruby')).toHaveCount(0);
  });
  expect(seen.recalls).toBeGreaterThanOrEqual(0);
  expect(withKanji, 'a prompt with kanji in the first lesson').toBeGreaterThan(0);
});
