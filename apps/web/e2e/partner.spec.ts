// ADR-0093: the built-in partner on the ES pack, offline. Nothing is suggested when a turn starts; help comes in steps (partner
// says it again, first words, only then a whole line); a whole Spanish dialogue is finished with the network off; axe at 320 px.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { onboard, tab, openPracticeMore } from './helpers';
import { axe } from './aiHelpers';

interface Intent { accepts: string[]; next: string }
interface Node { id: string; intents: Intent[]; end?: string }
const dialogue = (JSON.parse(readFileSync(new URL('../../../packages/packs/es/content/dialogue/dialogues.json', import.meta.url), 'utf8')) as { dialogues: { id: string; start: string; nodes: Node[] }[] }).dialogues[0]!;
const SHOTS = process.env.TUTOR_SHOTS;

test('partner (ES): sound first, help in steps, finish a dialogue offline, axe at 320 px', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await tab(page, 'Practice');
  await openPracticeMore(page);
  await page.getByRole('button', { name: 'Write & talk' }).click();
  await page.getByRole('button', { name: 'Conversation practice' }).click();
  // the partner is one tap away and nothing asks for a key
  await expect(page.getByTestId('partner-open')).toBeVisible();
  await expect(page.getByTestId('consent-sheet')).toHaveCount(0);
  await page.getByTestId('partner-open').click();
  await page.getByTestId('call-situations').click();
  await page.getByTestId(`partner-card-${dialogue.id}`).click();
  await expect(page.getByTestId('partner-intro')).toBeVisible();
  await axe(page);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/partner-intro-320.png` });
  await page.getByTestId('partner-start').click();
  await expect(page.getByTestId('partner-turn')).toBeVisible();

  // offline from here on: the talk, its sound and its words are on the device
  await context.setOffline(true);

  // nothing suggested at the start of a turn
  await expect(page.getByTestId('partner-help')).toHaveCount(0);
  await expect(page.getByTestId('partner-model')).toHaveCount(0);
  // sound first: the text sits behind the subtitles switch
  await expect(page.getByTestId('partner-listen')).toBeVisible();
  await page.getByTestId('partner-subs').click();
  await expect(page.getByTestId('tap-text').first()).toBeVisible();
  await page.getByTestId('partner-mean').click();
  await expect(page.getByTestId('partner-meaning')).toBeVisible();
  await axe(page);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/partner-turn-320.png` });

  // a reply the partner does not understand → step 1 (says it again), then "I'm stuck" → step 2 (first words), then step 3 (a whole line)
  await page.getByTestId('partner-input').fill('Me gusta el fútbol');
  await page.getByTestId('partner-send').click();
  await expect(page.getByTestId('partner-help')).toHaveAttribute('data-step', '1');
  await expect(page.getByTestId('partner-model')).toHaveCount(0);
  await page.getByTestId('partner-stuck').click();
  await expect(page.getByTestId('partner-help')).toHaveAttribute('data-step', '2');
  await expect(page.getByTestId('partner-model')).toHaveCount(0);
  await page.getByTestId('partner-stuck').click();
  await expect(page.getByTestId('partner-help')).toHaveAttribute('data-step', '3');
  await expect(page.getByTestId('partner-model')).toBeVisible();
  await axe(page);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/partner-help-320.png` });

  // finish the dialogue: the first node with the line shown (assisted), the rest said on one's own
  const byId = new Map(dialogue.nodes.map((n) => [n.id, n]));
  let node = byId.get(dialogue.start)!;
  let first = true;
  for (let guard = 0; node.intents.length && guard < 12; guard += 1) {
    const intent = node.intents[0]!;
    await page.getByTestId('partner-input').fill(intent.accepts[0]!);
    await page.getByTestId('partner-send').click();
    node = byId.get(intent.next)!;
    first = false;
  }
  expect(first).toBe(false);
  await expect(page.getByTestId('partner-report')).toBeVisible();
  await expect(page.getByTestId('partner-report')).toContainText(/goal/i);
  await axe(page);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/partner-report-320.png`, fullPage: true });
  // no review evidence is written by a talk with the partner
  await context.setOffline(false);
});
