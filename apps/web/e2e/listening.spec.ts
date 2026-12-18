// ADR-0072 listening, the ES proof (golden rule 2): the opener is "listen, then answer" (steps, answers locked until the
// audio, the text only after the answer), and a lesson of ≥ 5 min holds one listening exercise; a "pick the meaning"
// answer is weak evidence (quiz kind, weight 0.5, never mastery-eligible). Audio buttons say what they do. axe light + dark.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, pickPlace } from './helpers';
import { board, walkUntil } from './walk';

type Ev = { kind: string; taskType?: string; rating: number; evidenceWeight: number; masteryEligible: boolean; ts: number };

async function axe(page: Page) {
  await page.mouse.move(0, 0);
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.evaluate(() => Promise.all(document.getAnimations().filter((x) => Number.isFinite(x.effect?.getComputedTiming().endTime as number)).map((x) => x.finished.catch(() => undefined))));
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${colorScheme} ${v.id}: ${v.help}`)).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });
}

test('ES: listen, then answer — the opener asks about its scene, a lesson holds one listening exercise, weak evidence only', async ({ page }) => {
  test.setTimeout(240_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  await board(page, '15 min');

  // 1. the opener: three steps, labelled audio buttons, the answers wait for the audio, no text before the answer
  const opener = page.getByTestId('opener-listen');
  await opener.waitFor();
  await expect(opener.getByTestId('listen-steps').locator('li')).toHaveCount(3);
  await expect(opener.getByTestId('floor-listen')).toContainText('Listen');
  await expect(opener.getByTestId('floor-listen-slow')).toContainText('Slower');
  await expect(opener.getByTestId('tap-text')).toHaveCount(0);
  const opts = opener.getByTestId('listen-option');
  const typed = (await opts.count()) === 0;
  if (typed) await expect(opener.locator('#listen-answer')).toBeDisabled();
  else await expect(opts.first()).toBeDisabled();
  await axe(page);
  await opener.getByTestId('floor-listen').click();
  if (typed) {
    await expect(opener.locator('#listen-answer')).toBeEnabled({ timeout: 20_000 });
    await opener.locator('#listen-answer').fill('xyz');
    await opener.getByRole('button', { name: 'Check', exact: true }).click();
  } else {
    await expect(opts.first()).toBeEnabled({ timeout: 20_000 });
    await opts.first().click();
  }
  const result = opener.getByTestId('listen-result');
  await result.waitFor();
  await expect(result.getByTestId('tap-text').first()).toBeVisible(); // the scene text, tap-for-meaning, after the answer
  await axe(page);
  await result.getByRole('button', { name: 'Next', exact: true }).click();

  // 2. one listening exercise in the lesson (pick the meaning, or a question about another scene)
  const card = page.getByTestId('listen-card');
  await walkUntil(page, 'es', 'en', () => card.isVisible());
  const kind = await card.getAttribute('data-kind');
  expect(['meaning', 'question']).toContain(kind);
  await card.getByTestId('listen-play').click();
  const lo = card.getByTestId('listen-option');
  if (await lo.count()) {
    await expect(lo).toHaveCount(3);
    await expect(lo.first()).toBeEnabled({ timeout: 20_000 });
    await lo.first().click();
  } else {
    await expect(card.locator('#listen-answer')).toBeEnabled({ timeout: 20_000 });
    await card.locator('#listen-answer').fill('xyz');
    await card.getByRole('button', { name: 'Check', exact: true }).click();
  }
  await card.getByTestId('listen-result').waitFor();
  await expect(card.getByTestId('listen-result').locator('.tl').first()).toBeVisible();
  await axe(page);
  await card.getByTestId('listen-result').getByRole('button', { name: 'Next', exact: true }).click();
  if (kind === 'meaning') {
    await expect.poll(async () => ((await dump(page, 'lingua-worlds:lang-es', 'reviewLog')) as Ev[]).filter((e) => e.taskType === 'listen.meaning').length).toBe(1);
    const ev = ((await dump(page, 'lingua-worlds:lang-es', 'reviewLog')) as Ev[]).find((e) => e.taskType === 'listen.meaning')!;
    expect(ev.kind).toBe('quiz');
    expect(ev.evidenceWeight).toBe(0.5);
    expect(ev.masteryEligible).toBe(false);
    expect([1, 2]).toContain(ev.rating);
  }
});
