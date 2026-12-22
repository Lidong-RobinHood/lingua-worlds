// M4 wiring, ES proof in the browser (ROADMAP M4 acceptance): ES placement (10 min) yields θ per skill and seeds known
// items without any mastery; an ES jump-ahead challenge passes into probation and starts the 7-day cooldown.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { closeStamp, correctAnswer, dump, onboard, pickPlace, runSession, startSession, tab, answerListen, openMeRows } from './helpers';

const LANG = 'es';
type Ev = { kind: string; rating?: number; masteryEligible: boolean };
type Card = { unitId: string; status: string; seededBy?: string; probationUntil?: number; introducedAt?: number };

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

/** Answers every item of the current card stream correctly and sure until `done` appears. */
async function answerAll(page: Page, testId: string, done: string): Promise<number> {
  let n = 0;
  for (let guard = 0; guard < 80; guard++) {
    if (await answerListen(page)) continue; // ADR-0072 listening cards
    await page.locator(`[data-testid="${testId}"], [data-testid="${done}"]`).first().waitFor();
    if (await page.getByTestId(done).isVisible()) break;
    const ctx = await page.getByTestId(testId).getAttribute('data-context');
    await page.getByLabel('Your answer').fill(await correctAnswer(page, LANG, testId));
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    n++;
    await page.waitForFunction(
      ([id, c, d]) => document.querySelector(`[data-testid="${id}"]`)?.getAttribute('data-context') !== c || !!document.querySelector(`[data-testid="${d}"]`),
      [testId, ctx, done] as const,
    );
  }
  await page.getByTestId(done).waitFor();
  return n;
}

test('M4 ES placement: 10 minutes over skill and topic cells → rulers move, known items seeded, probe events only', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await page.goto('./#/placement/es');
  await page.getByRole('button', { name: 'Begin' }).waitFor();
  await axe(page);
  await page.getByRole('group', { name: 'Length' }).getByRole('button', { name: '10 min', exact: true }).click();
  await expect(page.getByTestId('placement-length-help')).toContainText('About 10 minutes');
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByTestId('placement').waitFor();
  await axe(page);
  const n = await answerAll(page, 'placement', 'placement-result');
  expect(n).toBeGreaterThan(6);
  await expect(page.getByTestId('placement-result')).toContainText('Writing');
  await expect(page.getByTestId('placement-known')).toContainText('marked as known');
  await axe(page);
  const events = (await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as Ev[];
  expect(events.length).toBe(n);
  expect(events.every((e) => e.kind === 'probe' && e.rating === undefined && !e.masteryEligible)).toBe(true);
  const cards = (await dump(page, `lingua-worlds:lang-${LANG}`, 'cards')) as Card[];
  const active = cards.filter((c) => c.status === 'active');
  expect(active.length).toBeGreaterThan(0);
  expect(active.every((c) => c.seededBy === 'probe' && c.introducedAt === undefined)).toBe(true);
  expect(await dump(page, `lingua-worlds:lang-${LANG}`, 'mastery')).toEqual([]);
  await page.getByRole('button', { name: 'Go to home' }).click();
  await page.getByTestId('journal').waitFor();
});

test('M4 ES jump-ahead challenge from Progress: a pass puts the items on probation; the scope then rests 7 days', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await tab(page, 'Me');
  await openMeRows(page);
  const entry = page.getByTestId(`progress-${LANG}`).getByTestId('challenge-entry');
  await entry.waitFor();
  // ADR-0089: the one "Test me out" for the next level sits behind More
  await entry.locator('summary').click();
  await axe(page);
  const button = entry.getByRole('button').first();
  const label = (await button.textContent()) ?? '';
  expect(label).toContain('Test me out of');
  await button.click();
  await page.getByTestId('challenge').waitFor();
  await axe(page);
  const n = await answerAll(page, 'challenge', 'challenge-result');
  expect(n).toBeGreaterThanOrEqual(1);
  await expect(page.getByTestId('challenge-result')).toContainText('Welcome to this level.');
  await expect(page.getByTestId('challenge-result')).toContainText('on probation for two weeks');
  await axe(page);
  const cards = (await dump(page, `lingua-worlds:lang-${LANG}`, 'cards')) as Card[];
  const seeded = cards.filter((c) => c.seededBy === 'challenge');
  expect(seeded.length).toBeGreaterThan(0);
  expect(seeded.every((c) => typeof c.probationUntil === 'number')).toBe(true);
  const events = (await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as Ev[];
  expect(events.every((e) => e.kind === 'challenge' && !e.masteryEligible && e.rating === undefined)).toBe(true);
  expect(await dump(page, `lingua-worlds:lang-${LANG}`, 'mastery')).toEqual([]);
  const challenges = (await dump(page, `lingua-worlds:lang-${LANG}`, 'challenges')) as { passed: boolean }[];
  expect(challenges.map((c) => c.passed)).toEqual([true]);
  // the same scope again → calm "later" note, no new set
  await page.getByRole('button', { name: 'Done' }).click();
  await openMeRows(page);
  await page.getByTestId(`progress-${LANG}`).getByTestId('challenge-entry').locator('summary').click();
  await page.getByTestId(`progress-${LANG}`).getByRole('button', { name: label }).click();
  await expect(page.getByTestId('challenge-later')).toContainText('can be taken again from');
});

test('M4 ES 30-minute deep session at a desk, sound off: why-lines on Home, §11 blocks, written self-review, break prompt, stored blocks', async ({ page }) => {
  test.setTimeout(240_000);
  await page.clock.install();
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk', 'Sound off');
  // the time chip's sheet: 30 minutes brings the deep-session note (and its why-lines)
  await page.getByTestId('time-chip').click();
  const time = page.getByTestId('time-sheet');
  await time.getByRole('group', { name: 'How much time do you have?' }).getByRole('button', { name: '30 min', exact: true }).click();
  await expect(time.getByTestId('home-deep')).toContainText('Deep session');
  await axe(page);
  await time.getByRole('button', { name: 'Done', exact: true }).click();
  await startSession(page);
  let jumped = false;
  const r = await runSession(page, LANG, {
    onFloor: async (kind) => {
      if (kind === 'deep-input' || kind === 'deep-output' || kind === 'deep-selfreview' || kind === 'deep-cando') await axe(page);
      // §11 break prompt: 26 minutes pass during the input block
      if (kind === 'deep-input' && !jumped) {
        jumped = true;
        await page.clock.fastForward('26:00');
      }
    },
  });
  for (const k of ['opener', 'natural', 'deep-input', 'deep-output', 'culture', 'deep-capture', 'deep-cando', 'break']) expect(r.floor).toContain(k);
  expect(r.floor).not.toContain('deep-fluency'); // 30 min drops fluency (§11)
  type Row = { plannedMinutes: number; blocks: { kind: string }[]; explanation: string[]; floor?: { output: string } };
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as Row[];
  const row = sessions.find((x) => x.plannedMinutes === 30)!;
  expect(row.blocks.map((b) => b.kind)).toEqual(['opener', 'warmup', 'input', 'language', 'output', 'close']);
  expect(row.explanation[0]).toBe(`explicit|${LANG}|study`);
  expect(row.floor?.output).toBe('verified');
  const captures = (await dump(page, `lingua-worlds:lang-${LANG}`, 'captures')) as { text: string; status: string; source: string }[];
  expect(captures).toEqual([expect.objectContaining({ text: 'test', status: 'inbox', source: 'manual' })]);
});

test('M4 ES Progress: practice trail (days practised, no loss copy), honest-mastery line with n (focus list: integration test)', async ({ page }) => {
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await startSession(page);
  await runSession(page, LANG); // every second answer is wrong-and-unsure, then "I was right"
  await closeStamp(page);
  await tab(page, 'Me');
  await openMeRows(page);
  await expect(page.getByTestId('trail')).toContainText('days practised: 1');
  await expect(page.getByTestId('trail')).toContainText('1 of the last 7 days');
  await expect(page.getByTestId(`progress-${LANG}`).getByTestId('honest-rate')).toContainText('not enough yet for a rate (n = 0)');
  const text = (await page.locator('main, body').first().textContent()) ?? '';
  expect(text).not.toMatch(/streak|lost|overdue|missed/i);
  await axe(page);
});
