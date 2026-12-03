// ADR-0047 word pieces on the ES fixture: a new item offers pieces; building the right answer records a 'pieces'
// event (Hard, weight 0.5, never mastery-eligible); "Type instead" works; the finish screen keeps pieces apart
// from retrievals; with the setting off no pieces are offered. axe on the pieces screen.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { correctAnswer, dump, onboard, runSession } from './helpers';

const LANG = 'es';

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

/** Walks through floor cards, pretests, intros and notice items until a recall card shows. */
async function toRecall(page: Page): Promise<void> {
  for (let guard = 0; guard < 80; guard++) {
    if (await page.getByTestId('recall').isVisible()) return;
    if (await page.getByTestId('pretest').isVisible()) {
      await page.getByRole('button', { name: "I don't know" }).click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
      continue;
    }
    const notice = page.getByTestId('notice');
    if (await notice.isVisible()) {
      if (await notice.getByRole('button', { name: 'Continue' }).isVisible()) await notice.getByRole('button', { name: 'Continue' }).click();
      else if ((await notice.locator('button.seg').count()) > 0) await notice.locator('button.seg').first().click();
      await page.waitForTimeout(100);
      continue;
    }
    if (await page.getByTestId('floor-echo').isVisible()) {
      await page.getByLabel('Type this line').fill((await page.getByTestId('floor-echo').getAttribute('data-text')) ?? '');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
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
  throw new Error('no recall card reached');
}

/** Finds an order of the bank's pieces that spells `answer` (spaces ignored) and taps it. */
async function buildWithPieces(page: Page, answer: string): Promise<void> {
  const bank = page.getByTestId('pieces-bank');
  const labels = await bank.getByRole('button').allTextContents();
  const target = answer.replace(/\s+/g, '');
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
  const order = solve(target, []);
  if (!order) throw new Error(`cannot build "${answer}" from ${JSON.stringify(labels)}`);
  // placed buttons leave a hidden gap in the bank, so the k-th label keeps its index among the bank's buttons
  for (const k of order) {
    const text = labels[k]!;
    const btns = bank.getByRole('button', { name: text, exact: true });
    await btns.first().click();
  }
}

test('ADR-0047: pieces for a new item → pieces event (Hard, 0.5, not eligible); Type instead; setting off → no pieces', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await page.getByRole('button', { name: 'desk' }).click();
  await page.getByRole('button', { name: '5 min', exact: true }).click();
  await page.getByRole('button', { name: /Start/ }).click();
  await toRecall(page);

  // 1) a new item opens with pieces, an "easier step" caption and an always-visible "Type instead"
  const recall = page.getByTestId('recall');
  await expect(recall.getByTestId('pieces')).toBeVisible();
  await expect(recall.getByTestId('pieces-easier')).toBeVisible();
  await expect(recall.getByTestId('type-instead')).toBeVisible();
  await expect(page.locator('#answer')).toHaveCount(0);
  const pieceButtons = recall.getByTestId('pieces-bank').getByRole('button');
  expect(await pieceButtons.count()).toBeGreaterThanOrEqual(3);
  for (const b of await pieceButtons.all()) {
    expect(await b.getAttribute('lang')).toBeTruthy();
    expect((await b.boundingBox())!.height).toBeGreaterThanOrEqual(48);
  }
  await axe(page);
  const answer = await correctAnswer(page, LANG);
  await buildWithPieces(page, answer);
  // tapping a placed piece returns it; place it again
  const line = recall.getByTestId('pieces-line');
  const placed = await line.getByRole('button').count();
  expect(placed).toBeGreaterThan(0);
  const lastLabel = (await line.getByRole('button').last().textContent()) ?? '';
  await line.getByRole('button').last().click();
  await expect(line.getByRole('button')).toHaveCount(placed - 1);
  await recall.getByTestId('pieces-bank').getByRole('button', { name: lastLabel, exact: true }).first().click();
  await axe(page);
  await page.getByRole('button', { name: 'Check · sure' }).click();
  await page.getByText('✓ Right').waitFor();
  let events = (await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as { kind: string; taskFormat?: string; rating?: number; evidenceWeight: number; masteryEligible: boolean; ts: number }[];
  const last = events.filter((e) => e.kind === 'review').sort((a, b) => b.ts - a.ts)[0]!;
  expect(last).toMatchObject({ taskFormat: 'pieces', rating: 2, evidenceWeight: 0.5, masteryEligible: false });
  await page.getByRole('button', { name: 'Next', exact: true }).click();

  // 2) the next recall item: "Type instead" switches to the typed input, "Use pieces" switches back
  await toRecall(page);
  await page.getByTestId('type-instead').click();
  await expect(page.locator('#answer')).toBeVisible();
  await expect(page.getByTestId('use-pieces')).toBeVisible();
  await page.getByTestId('use-pieces').click();
  await expect(page.getByTestId('pieces')).toBeVisible();
  await page.getByTestId('type-instead').click();
  await page.getByLabel('Your answer').fill(await correctAnswer(page, LANG));
  await page.getByRole('button', { name: 'Check · sure' }).click();
  await page.getByText('✓ Right').waitFor();
  events = (await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as typeof events;
  expect(events.filter((e) => e.kind === 'review').sort((a, b) => b.ts - a.ts)[0]!.taskFormat).toBe('typedShort');
  await page.getByRole('button', { name: 'Next', exact: true }).click();

  // 3) finish: the pieces answer is counted apart, never as a retrieval
  const r = await runSession(page, LANG);
  await expect(page.getByText(new RegExp(`^${r.items + 1} retrievals`))).toBeVisible();
  await expect(page.getByTestId('end-pieces')).toContainText('1 built from pieces');
  await page.getByRole('button', { name: 'Done' }).click();

  // 4) setting off → the next session offers no pieces
  await page.goto('./#/settings');
  const toggle = page.getByTestId('offer-pieces');
  await expect(toggle).toBeChecked();
  await axe(page);
  await toggle.uncheck();
  await expect.poll(async () => ((await dump(page, 'lingua-worlds:core', 'settings')) as { key: string; value: unknown }[]).find((s) => s.key === 'offerPieces')?.value).toBe(false);
  await page.goto('./');
  await page.getByRole('heading', { name: 'Hello!' }).waitFor();
  await page.getByRole('button', { name: '5 min', exact: true }).click();
  await page.getByRole('button', { name: /Start/ }).click();
  await toRecall(page);
  await expect(page.locator('#answer')).toBeVisible();
  await expect(page.getByTestId('pieces')).toHaveCount(0);
  await expect(page.getByTestId('type-instead')).toHaveCount(0);
});
