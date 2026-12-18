// ADR-0084 (owner 17 Dec 2026), the ES proof: "Can't listen now" on a listening card swaps it for its reading version
// and keeps the rest of the lesson free of sound (no play buttons, no audio, no sting or chime); "Can't speak now" on
// the Say it card swaps it for the line to read. Neither tap writes evidence. axe light + dark.
// Screenshots (412 × 839, scale 2) when CANT_SHOTS names a folder.
import { expect, test, type Page } from '@playwright/test';
import { answerListen, dump, onboard, pickPlace } from './helpers';
import { axe } from './aiHelpers';
import { board, walkUntil } from './walk';

test.skip(({ browserName }) => browserName !== 'chromium', 'fake microphone flags are Chromium-only');
test.use({ viewport: { width: 412, height: 839 }, deviceScaleFactor: 2 });

type Ev = { kind: string; taskType?: string; evidenceWeight: number; masteryEligible: boolean };
const shot = async (page: Page, name: string) => {
  if (!process.env.CANT_SHOTS) return;
  // the card has finished sliding in (ADR-0082)
  await page.evaluate(() => Promise.all(document.getAnimations().filter((x) => Number.isFinite(x.effect?.getComputedTiming().endTime as number)).map((x) => x.finished.catch(() => undefined))));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${process.env.CANT_SHOTS}/${name}.png` });
};
const events = async (page: Page) => (await dump(page, 'lingua-worlds:lang-es', 'reviewLog')) as Ev[];
/** anything that would make a sound: play buttons of any card, the Say it card */
const sound = (page: Page) => page.locator('.listen-btn, [data-testid="say-it"], [data-testid="cant-listen"]');

test("ES: Can't listen now — the listening card becomes a reading card, the rest of the lesson has no sound", async ({ page }) => {
  test.setTimeout(300_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  await board(page, '15 min');

  // the opener is a sound card: it offers the switch (short label, full accessible name)
  const opener = page.getByTestId('opener-listen');
  await opener.waitFor();
  const tool = opener.getByTestId('cant-listen');
  await expect(tool).toBeVisible();
  await expect(tool).toHaveAccessibleName(/Can't listen now/);
  await expect(tool).toContainText("Can't listen");

  // the lesson's listening exercise
  const card = page.getByTestId('listen-card');
  await walkUntil(page, 'es', 'en', () => card.isVisible());
  await expect(card.getByTestId('cant-listen')).toBeVisible();
  await expect(card.getByTestId('listen-play')).toBeVisible();
  await page.mouse.move(0, 0);
  await shot(page, '1-listen-card-with-cant-listen');
  await axe(page);
  const before = (await events(page)).length;
  await card.getByTestId('cant-listen').click();

  // the same exercise, now to read: the sentence shows, no play button, the answers are open at once
  await expect(card).toHaveAttribute('data-read', '1');
  await expect(card.getByTestId('listen-read')).toBeVisible();
  await expect(card.locator('.tl').first()).toBeVisible();
  await expect(card.getByTestId('listen-play')).toHaveCount(0);
  await expect(card.getByTestId('cant-listen')).toHaveCount(0);
  await expect(page.getByTestId('quiet-note')).toBeVisible();
  await page.mouse.move(0, 0);
  await shot(page, '2-reading-version');
  await axe(page);
  // the tap itself is no answer: nothing written
  expect((await events(page)).length).toBe(before);
  const kind = await card.getAttribute('data-kind');
  const opts = card.getByTestId('listen-option');
  if (await opts.count()) {
    await expect(opts.first()).toBeEnabled();
    await opts.first().click();
  } else {
    await card.locator('#listen-answer').fill('xyz');
    await card.getByRole('button', { name: 'Check', exact: true }).click();
  }
  await card.getByTestId('listen-result').getByRole('button', { name: 'Next', exact: true }).click();
  if (kind === 'meaning') {
    // graded like the no-audio fallback: one weak quiz event, never mastery-eligible
    await expect.poll(async () => (await events(page)).filter((e) => e.taskType === 'listen.meaning').length).toBe(1);
    const ev = (await events(page)).find((e) => e.taskType === 'listen.meaning')!;
    expect(ev.kind).toBe('quiz');
    expect(ev.evidenceWeight).toBe(0.5);
    expect(ev.masteryEligible).toBe(false);
  }

  // the rest of the lesson: no play button, no Say it, no second offer; the lesson completes
  const stamp = page.getByTestId('stamp-moment');
  let natural = false;
  // this lesson only: the walker may chain a next lesson after the stamp (a new session id), where sound is back
  const lesson = page.url().split('?')[0];
  await walkUntil(page, 'es', 'en', async () => {
    if ((await stamp.isVisible()) || page.url().split('?')[0] !== lesson) return true;
    await expect(sound(page)).toHaveCount(0);
    if (await page.getByTestId('floor-natural').isVisible()) {
      natural = true;
      await expect(page.getByTestId('floor-natural').getByTestId('tap-text').first().or(page.getByTestId('floor-natural').locator('.tl').first())).toBeVisible();
    }
    return stamp.isVisible();
  });
  expect(natural).toBe(true);
  type Row = { completed: boolean; floor?: { soundOffAt?: string; naturalSource: string; voiceFirst: string; slots: Record<string, string> } };
  await expect.poll(async () => ((await dump(page, 'lingua-worlds:core', 'sessions')) as Row[]).some((r) => r.completed)).toBe(true);
  const row = ((await dump(page, 'lingua-worlds:core', 'sessions')) as Row[]).find((r) => r.completed)!;
  expect(row.floor?.soundOffAt).toBeTruthy();
  expect(row.floor?.naturalSource).toBe('text'); // the natural-speed moment came after the switch: read as text
  expect(row.floor?.voiceFirst).toBe('audio'); // the opener was heard before it
  for (const s of ['voiceFirst', 'scene', 'natural', 'culture', 'output']) expect(row.floor?.slots[s]).toBeTruthy();
});

test("ES: Can't speak now — the Say it card becomes the line to read", async ({ page }) => {
  test.setTimeout(300_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  await board(page);
  const say = page.getByTestId('say-it');
  // the Say it card comes with the scene text: after the opener's answer (or the voice / "Show text")
  const opener = page.getByTestId('floor-opener');
  await opener.waitFor();
  if ((await opener.getAttribute('data-asks')) === '1') await answerListen(page, { stay: true });
  else if (await opener.getByRole('button', { name: 'Show text' }).isVisible()) await opener.getByRole('button', { name: 'Show text' }).click();
  await say.waitFor({ timeout: 5000 }).catch(() => undefined);
  if (!(await say.isVisible()))
    await walkUntil(page, 'es', 'en', async () => {
      const show = page.getByRole('button', { name: 'Show text' });
      if (await show.isVisible()) await show.click();
      await say.waitFor({ timeout: 2500 }).catch(() => undefined);
      return say.isVisible();
    });
  const tool = say.getByTestId('cant-speak');
  await expect(tool).toBeVisible();
  await expect(tool).toHaveAccessibleName(/Can't speak now/);
  await say.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await shot(page, '3-say-it-with-cant-speak');
  await axe(page);
  const line = (await say.getByTestId('speak-box').getAttribute('data-expected')) ?? undefined;
  const before = (await events(page)).length;
  await tool.click();
  const read = page.getByTestId('say-read');
  await expect(read).toBeVisible();
  await expect(say).toHaveCount(0);
  if (line) await expect(read.locator('.tl')).toContainText(line.slice(0, 3));
  expect((await events(page)).length).toBe(before);
  await read.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await shot(page, '4-read-instead');
  await axe(page);
  // the rest of the lesson: no Say it again; the lesson completes
  const stamp = page.getByTestId('stamp-moment');
  const lesson = page.url().split('?')[0];
  await walkUntil(page, 'es', 'en', async () => {
    if ((await stamp.isVisible()) || page.url().split('?')[0] !== lesson) return true;
    await expect(page.getByTestId('say-it')).toHaveCount(0);
    return false;
  });
});
