// TEST_PLAN §7 for M2b: E6 (commute, ES — the M2b ES proof) and E7 (car = auto mode of the commute player).
// Chromium cannot decode AAC: the player then waits each clip's length (WebEpisodePlayer fallback), so chapters
// still advance in real time.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, runSession } from './helpers';

const LANG = 'es';
type Ev = { kind: string; rating?: number; evidenceWeight: number; mode: string; pickerContext?: string; sessionId?: string; ts: number };

async function seedCards(page: Page) {
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await page.getByRole('button', { name: '▶ Start' }).click();
  await runSession(page, LANG);
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('heading', { name: 'Hello!' }).waitFor();
}
async function startEpisode(page: Page, ctx: string, minutes: number) {
  await page.getByRole('group', { name: 'Where are you?' }).getByRole('button', { name: ctx, exact: true }).click();
  await page.getByRole('group', { name: 'How much time do you have?' }).getByRole('button', { name: `${minutes} min`, exact: true }).click();
  await page.getByRole('button', { name: '▶ Start' }).click();
  await page.getByTestId('commute-start').click();
  await page.getByTestId('commute-chapter').waitFor();
}
const audioEvents = async (page: Page) => ((await dump(page, `lingua-worlds:lang-${LANG}`, 'reviewLog')) as Ev[]).filter((e) => e.mode === 'audio').sort((a, b) => a.ts - b.ts);
async function waitDrillWindow(page: Page) {
  await expect(page.getByTestId('commute-chapter')).toHaveAttribute('data-kind', 'drill', { timeout: 30_000 });
  await expect(page.getByTestId('commute-knew')).toBeEnabled({ timeout: 20_000 });
}

test('E6: transit-audio episode — metadata, again in the window, skip = exposure, no action = exposure, recap knew = Hard', async ({ page }) => {
  test.setTimeout(240_000);
  await seedCards(page);
  await startEpisode(page, 'transit · audio', 15);
  // Media Session metadata names the chapter; silent rehearsal in transit
  await expect.poll(() => page.evaluate(() => (navigator.mediaSession.metadata as MediaMetadata | null)?.title ?? '')).toContain('Scene');
  await waitDrillWindow(page);
  await expect(page.getByTestId('rehearsal')).toHaveText('Answer in your head.');
  await page.getByTestId('commute-prev').click(); // "Not yet": again + replay
  await expect.poll(async () => (await audioEvents(page)).length).toBe(1);
  let ev = await audioEvents(page);
  expect(ev[0]).toMatchObject({ kind: 'self_report', rating: 1, evidenceWeight: 1, pickerContext: 'transit-audio' });
  const idx = await page.getByTestId('commute-chapter').getAttribute('data-index');
  await page.getByTestId('commute-next').click(); // skip → exposure, no rating
  await expect.poll(async () => (await audioEvents(page)).length).toBe(2);
  ev = await audioEvents(page);
  expect(ev[1]!.kind).toBe('exposure');
  expect(ev[1]!.rating).toBeUndefined();
  expect(await page.getByTestId('commute-chapter').getAttribute('data-index')).not.toBe(idx);
  // let one drill chapter play to its end with no action → exposure
  await waitDrillWindow(page);
  const drillIdx = await page.getByTestId('commute-chapter').getAttribute('data-index');
  await expect(page.getByTestId('commute-chapter')).not.toHaveAttribute('data-index', drillIdx!, { timeout: 30_000 });
  await expect.poll(async () => (await audioEvents(page)).length, { timeout: 10_000 }).toBe(3);
  expect((await audioEvents(page))[2]!.kind).toBe('exposure');
  // end early → recap at the next screen use
  await page.getByRole('button', { name: '← End episode' }).click();
  await page.getByTestId('commute-done').waitFor();
  await page.getByRole('button', { name: 'Back to home' }).click();
  const recap = page.getByTestId('recap');
  await recap.waitFor();
  await recap.getByTestId('recap-knew').first().click();
  await recap.getByTestId('recap-save').click();
  await recap.waitFor({ state: 'detached' });
  ev = await audioEvents(page);
  expect(ev.length).toBe(4);
  expect(ev[3]).toMatchObject({ kind: 'self_report', rating: 2, evidenceWeight: 0.6 });
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as { mode: string; context: string; endedEarly: boolean; floor?: { output: string } }[];
  expect(sessions.find((x) => x.mode === 'audio')).toMatchObject({ context: 'transit-audio', endedEarly: true, floor: { output: 'prompted' } });
});

test('E6: walk episode says "aloud"; on-screen "Knew it" in the window = Hard 0.6', async ({ page }) => {
  test.setTimeout(180_000);
  await seedCards(page);
  await startEpisode(page, 'walking', 10);
  await waitDrillWindow(page);
  await expect(page.getByTestId('rehearsal')).toHaveText('Say it aloud.');
  await page.getByTestId('commute-knew').click();
  await expect.poll(async () => (await audioEvents(page)).length).toBe(1);
  expect((await audioEvents(page))[0]).toMatchObject({ kind: 'self_report', rating: 2, evidenceWeight: 0.6, pickerContext: 'walk' });
});

test('E7: car — safety line, no grading or response controls, only play/pause and skip; AAA contrast', async ({ page }) => {
  test.setTimeout(180_000);
  await seedCards(page);
  await page.getByRole('group', { name: 'Where are you?' }).getByRole('button', { name: 'car', exact: true }).click();
  await expect(page.getByText('Car: passive listening only. Nothing to tap while driving.')).toBeVisible();
  await page.getByRole('button', { name: '▶ Start' }).click();
  await page.getByTestId('commute-start').click();
  await expect(page.getByTestId('car-safety')).toBeVisible();
  await expect(page.getByText('buttons only navigate')).toBeVisible();
  await expect(page.getByTestId('commute-knew')).toHaveCount(0);
  await expect(page.getByText('Show text')).toHaveCount(0);
  await expect(page.locator('input, textarea')).toHaveCount(0);
  await expect(page.getByTestId('commute-pause')).toBeVisible();
  await expect(page.getByTestId('commute-next')).toBeVisible();
  // previous only replays in auto mode: nothing is graded
  await expect(page.getByTestId('commute-chapter')).toHaveAttribute('data-kind', 'drill', { timeout: 30_000 });
  await page.waitForTimeout(6000);
  await page.getByTestId('commute-prev').click();
  await page.waitForTimeout(300);
  expect((await audioEvents(page)).filter((e) => e.kind === 'self_report')).toHaveLength(0);
  const r = await new AxeBuilder({ page }).withRules(['color-contrast-enhanced']).analyze();
  expect(r.violations).toEqual([]);
  const all = await new AxeBuilder({ page }).analyze();
  expect(all.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
});
