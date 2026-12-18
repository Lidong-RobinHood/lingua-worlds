// Fable's second beginner walk-through (18 Dec 2026, ADR-0091): on small phones the Journal's Board button sits whole
// above the tab bar without scrolling (items 2), and the ticket's city name never breaks inside a word — the ring
// shrinks first (item 1). The ticket says "Stop 1 of 6 · Visit 1 of 3" (item 20). ES is the proof pack; JA checks
// the city with its reading.
import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers';

const fits = (page: Page) =>
  page.evaluate(() => {
    const b = document.querySelector('[data-testid="start"]')!.getBoundingClientRect();
    const tab = document.querySelector('[data-testid="tabbar"]')!.getBoundingClientRect();
    return { top: b.top >= 0, aboveTab: b.bottom <= tab.top, scrollY: Math.round(window.scrollY) };
  });

/** every word of the city name renders on one line (no break inside a word) */
const wordsWhole = (page: Page) =>
  page.getByTestId('ticket-city').evaluate((el) => {
    const b = el.querySelector('b') ?? el;
    const range = document.createRange();
    const text = b.firstChild;
    if (!text || text.nodeType !== 3) return true;
    const s = text.textContent ?? '';
    let i = 0;
    for (const w of s.split(/\s+/)) {
      const at = s.indexOf(w, i);
      range.setStart(text, at);
      range.setEnd(text, at + w.length);
      if (new Set(Array.from(range.getClientRects()).map((r) => Math.round(r.top))).size > 1) return false;
      i = at + w.length;
    }
    return true;
  });

for (const [w, h] of [
  [320, 640],
  [360, 740],
] as const) {
  for (const id of ['es', 'ja'] as const) {
    test(`Journal at ${w} × ${h} (${id}): Board whole above the tab bar, city unbroken`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h });
      await onboard(page, { packs: [{ id, role: 'study', level: 'beginner' }] });
      await expect(page.getByTestId('start')).toBeVisible();
      await page.evaluate(() => window.scrollTo(0, 0));
      await expect.poll(() => fits(page)).toEqual({ top: true, aboveTab: true, scrollY: 0 });
      expect(await wordsWhole(page)).toBe(true);
      await expect(page.getByTestId('ticket-where')).toHaveText(/^Stop 1 of \d+\s*·\s*Visit 1 of 3$/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }
}
