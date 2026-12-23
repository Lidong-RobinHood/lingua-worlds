// The ticket's time and place chips at 320 px: every choice shows its whole words on one line, each chip is a 44 px tap
// target, and Board stays whole above the tab bar. ES is the proof pack (golden rule 2).
import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers';

/** What is wrong with the chips right now (empty = nothing). */
const chipFaults = (page: Page) =>
  page.evaluate(() => {
    const out: string[] = [];
    for (const id of ['time-chip', 'place-chip']) {
      const chip = document.querySelector<HTMLElement>(`[data-testid="${id}"]`)!;
      const r = chip.getBoundingClientRect();
      const range = document.createRange();
      for (const node of Array.from(chip.querySelectorAll('*')).concat(chip).flatMap((e) => Array.from(e.childNodes))) {
        if (node.nodeType !== 3 || !node.textContent?.trim()) continue;
        range.selectNodeContents(node);
        const lines = new Set(Array.from(range.getClientRects()).map((x) => Math.round(x.top))).size;
        const box = range.getBoundingClientRect();
        if (lines > 1) out.push(`${id}: "${chip.textContent}" wraps`);
        if (box.left < r.left || box.right > r.right) out.push(`${id}: "${chip.textContent}" spills`);
      }
      for (const e of [chip, ...Array.from(chip.querySelectorAll<HTMLElement>('span'))]) if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') out.push(`${id}: "${chip.textContent}" cut`);
      if (r.height < 44) out.push(`${id}: ${r.height} px high`);
      if (r.right > window.innerWidth) out.push(`${id}: off screen`);
    }
    return out;
  });

const boardFits = (page: Page) =>
  page.evaluate(() => {
    window.scrollTo(0, 0);
    const b = (document.querySelector('[data-testid="start"]') ?? document.querySelector('[data-testid="resume"]'))!.getBoundingClientRect();
    return b.top >= 0 && b.bottom <= document.querySelector('[data-testid="tabbar"]')!.getBoundingClientRect().top;
  });

const APPS = [
  { app: 'English', done: 'Done' },
  { app: 'Deutsch', done: 'Fertig' },
  { app: '中文', done: '完成' },
] as const;

for (const { app, done } of APPS) {
  test(`ticket chips at 320 px (${app}): every place and length whole on one line, 44 px, Board on the first screen`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setViewportSize({ width: 320, height: 640 });
    await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
    if (app !== 'English') {
      await page.evaluate(() => (location.hash = '#/settings'));
      await page.getByRole('group', { name: 'App language' }).getByRole('button', { name: app, exact: true }).click();
      await page.evaluate(() => (location.hash = '#/'));
    }
    await page.getByTestId('journal').waitFor();
    /** picks the i-th button of the sheet's first group (the place or the length), then closes the sheet */
    const pick = async (chip: string, sheet: string, i: number) => {
      await page.getByTestId(chip).click();
      const s = page.getByTestId(sheet);
      await s.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      // the places sit in two groups (screen and listen-only); the lengths are the sheet's first group
      const options = sheet === 'place-sheet' ? s.locator('.j-ctx button') : s.getByRole('group').first().getByRole('button');
      const count = await options.count();
      await options.nth(i).click();
      await s.getByRole('button', { name: done, exact: true }).click();
      await s.waitFor({ state: 'detached' });
      return count;
    };
    let places = 1;
    for (let p = 0; p < places; p++) {
      places = await pick('place-chip', 'place-sheet', p);
      let lengths = 1;
      // the longest length last
      for (let m = 0; m < lengths; m++) {
        lengths = await pick('time-chip', 'time-sheet', m);
        expect(await chipFaults(page), `place ${p}, length ${m}`).toEqual([]);
        expect(await boardFits(page), `Board, place ${p}, length ${m}`).toBe(true);
      }
    }
    await page.screenshot({ path: test.info().outputPath('last.png') });
  });
}
