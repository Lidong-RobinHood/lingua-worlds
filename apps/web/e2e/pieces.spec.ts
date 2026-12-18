// ADR-0047 word pieces on the ES fixture: a new item offers pieces one tap away ("Choose from pieces", ADR-0059 help
// ladder: the card always starts blank); building the right answer records a 'pieces' event (Hard, weight 0.5, never
// mastery-eligible); "Type it instead" works; the finish screen keeps pieces apart
// from retrievals; with the setting off no pieces are offered. axe on the pieces screen.
import AxeBuilder from '@axe-core/playwright';
import { devices, expect, test, type Page } from '@playwright/test';
import { closeStamp, correctAnswer, dump, onboard, pickPlace, recalledCount, runSession, startSession, typeAnswer, answerListen } from './helpers';

const LANG = 'es';

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

/** Walks through floor cards, pretests, intros and notice items until a recall card shows. */
async function toRecall(page: Page): Promise<void> {
  for (let guard = 0; guard < 80; guard++) {
    if (await answerListen(page)) continue; // ADR-0072 listening cards
    if (await page.getByTestId('recall').isVisible()) return;
    if (await page.getByTestId('pretest').isVisible()) {
      await page.getByRole('button', { name: "I don't know" }).click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
      continue;
    }
    const notice = page.getByTestId('notice');
    if (await notice.isVisible()) {
      if (await notice.getByRole('button', { name: 'Next', exact: true }).isVisible()) await notice.getByRole('button', { name: 'Next', exact: true }).click();
      else if ((await notice.locator('button.seg').count()) > 0) await notice.locator('button.seg').first().click();
      await page.waitForTimeout(100);
      continue;
    }
    if (await page.getByTestId('floor-echo').isVisible()) {
      await page.getByTestId('floor-echo').locator('input').fill((await page.getByTestId('floor-echo').getAttribute('data-text')) ?? '');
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

/** Finding 1 (learner verification): after Check the whole feedback panel (verdict, answer, Next) is on screen,
 * the page did not jump, and focus sits on Next. */
async function panelInView(page: Page): Promise<void> {
  const fb = page.getByTestId('feedback');
  await expect(fb).toBeInViewport({ ratio: 1 });
  await expect(fb.locator('.fb-head')).toBeInViewport({ ratio: 1 });
  await expect(fb.getByRole('button', { name: 'Next', exact: true })).toBeInViewport({ ratio: 1 });
  await expect(fb.getByRole('button', { name: 'Next', exact: true })).toBeFocused();
  // pinned to the bottom edge of the viewport (it used to sit at the end of the lesson body, which made the jump)
  await expect.poll(async () => fb.evaluate((el) => Math.round(window.innerHeight - el.getBoundingClientRect().bottom))).toBe(0);
}

/** Long answers stay typed (comfort cap PIECES_MAX_NEEDED): types those correctly until an item offers pieces
 * (ADR-0047 addendum 4: such a card opens with the pieces). Returns how many typed retrievals it answered on the way. */
async function toPiecesRecall(page: Page): Promise<number> {
  let typed = 0;
  for (let guard = 0; guard < 12; guard++) {
    if (await answerListen(page)) continue; // ADR-0072 listening cards
    await toRecall(page);
    await page.locator('#answer, [data-testid="type-instead"]').first().waitFor();
    if (await page.getByTestId('recall').getByTestId('type-instead').isVisible()) return typed;
    await typeAnswer(page, await correctAnswer(page, LANG));
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await page.locator('[data-testid="feedback"][data-tone="ok"]').waitFor();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
    typed++;
  }
  throw new Error('no item with pieces');
}

test('ADR-0047/0058: a new item opens with pieces → pieces event (Hard, 0.5, not eligible); Type it instead; setting off → no pieces', async ({ page, browser }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  await startSession(page, 15);
  let typedSkips = await toPiecesRecall(page);

  // 1) a new item opens with the pieces (ADR-0047 addendum 4), an "easier step" caption and "Type it instead"
  const recall = page.getByTestId('recall');
  await expect(recall.getByTestId('pieces')).toBeVisible();
  // ADR-0082: the "easier step" caption is behind the card's ⓘ
  await recall.getByTestId('card-info').click();
  await expect(recall.getByTestId('pieces-easier')).toBeVisible();
  await recall.getByTestId('card-info-sheet').getByTestId('sheet-close').click();
  await recall.getByTestId('card-info-sheet').waitFor({ state: 'detached' });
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
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await page.locator('[data-testid="feedback"][data-tone="ok"]').waitFor();
  await panelInView(page);
  let events = (await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as { kind: string; taskFormat?: string; rating?: number; evidenceWeight: number; masteryEligible: boolean; ts: number }[];
  const last = events.filter((e) => e.kind === 'review').sort((a, b) => b.ts - a.ts)[0]!;
  expect(last).toMatchObject({ taskFormat: 'pieces', rating: 2, evidenceWeight: 0.5, masteryEligible: false });
  await page.getByRole('button', { name: 'Next', exact: true }).click();

  // 2) the next recall item with pieces: "Type it instead" to the typed input, "Choose from pieces" back
  typedSkips += await toPiecesRecall(page);
  await expect(page.getByTestId('pieces')).toBeVisible();
  await page.getByTestId('type-instead').click();
  await expect(page.locator('#answer')).toBeVisible();
  await expect(page.getByTestId('use-pieces')).toBeVisible();
  await page.getByTestId('use-pieces').click();
  await expect(page.getByTestId('pieces')).toBeVisible();
  await page.getByTestId('type-instead').click();
  await page.getByLabel('Your answer').fill(await correctAnswer(page, LANG));
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await page.locator('[data-testid="feedback"][data-tone="ok"]').waitFor();
  await panelInView(page);
  events = (await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as typeof events;
  expect(events.filter((e) => e.kind === 'review').sort((a, b) => b.ts - a.ts)[0]!.taskFormat).toBe('typedShort');
  await page.getByRole('button', { name: 'Next', exact: true }).click();

  // 3) finish: the pieces answer is counted apart, never as a retrieval
  const r = await runSession(page, LANG);
  // "recalled" counts typed answers checked right (UI_SPEC §3.3); the pieces answer is never one of them
  expect(r.items + 1 + typedSkips).toBeGreaterThanOrEqual(await recalledCount(page, LANG));
  await expect(page.getByText(new RegExp(`^${await recalledCount(page, LANG)} recalled`))).toBeVisible();
  await expect(page.getByTestId('end-pieces')).toContainText('1 built from pieces');
  await closeStamp(page);

  // 4) setting off → no pieces (a fresh profile: this one has used up today's new items)
  const ctx = await browser.newContext({ ...devices['Pixel 7'], baseURL: test.info().project.use.baseURL });
  const fresh = await ctx.newPage();
  await onboard(fresh, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await fresh.goto('./#/settings');
  const toggle = fresh.getByTestId('offer-pieces');
  await expect(toggle).toBeChecked();
  await axe(fresh);
  await toggle.uncheck();
  await expect.poll(async () => ((await dump(fresh, 'lingua-worlds:core', 'settings')) as { key: string; value: unknown }[]).find((s) => s.key === 'offerPieces')?.value).toBe(false);
  await fresh.goto('./');
  await fresh.getByTestId('journal').waitFor();
  await startSession(fresh, 5);
  await toRecall(fresh);
  await expect(fresh.locator('#answer')).toBeVisible();
  await expect(fresh.getByTestId('pieces')).toHaveCount(0);
  await expect(fresh.getByTestId('type-instead')).toHaveCount(0);
  await expect(fresh.getByTestId('use-pieces')).toHaveCount(0);
  await ctx.close();
});
