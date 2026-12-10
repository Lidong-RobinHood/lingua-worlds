// UI_SPEC §3.17b Library corner (ADR-0058 Proposed), ES proof (golden rule 2): Library → Corner, open a shipped article
// in the reader (paragraphs, tap a word → word sheet, notes, open questions with a possible answer), open a media card
// tab and its card; no request leaves the app until "Open" is tapped (and then only the browser opens the link, with
// noopener); "Fetch new articles" without an AI key explains how to set one up and sends nothing. Axe clean light and dark.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard, tab, trackForeignRequests, moreAboutWord } from './helpers';
import { hideBuiltInAi } from './aiHelpers';

const LANG = 'es';

async function axe(page: Page, where: string) {
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity));
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'), where).toEqual([]);
}
async function axeBoth(page: Page, where: string) {
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode });
    await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
    await axe(page, `${where} ${mode}`);
  }
  await page.emulateMedia({ colorScheme: 'light' });
}

test('Library corner (ES): article reader, media card, Open only on tap, fetch without a key; axe light and dark', async ({ page }) => {
  test.setTimeout(120_000);
  await hideBuiltInAi(page); // ADR-0066: the "no AI at all" device
  // record window.open instead of opening a real page (test-only)
  await page.addInitScript(() => {
    const w = window as unknown as { __opened: string[][] };
    w.__opened = [];
    window.open = ((...a: string[]) => {
      w.__opened.push(a);
      return null;
    }) as typeof window.open;
  });
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });

  await tab(page, 'Library');
  await page.getByTestId('lib-corner-link').click();
  const corner = page.getByTestId('corner');
  await expect(corner).toBeVisible();
  // News first; the tabs the ES pack fills (no anime cards → no Anime tab)
  await expect(page.getByTestId('corner-tab-news')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('corner-tab-youtube')).toBeVisible();
  await expect(page.getByTestId('corner-tab-film')).toBeVisible();
  await expect(page.getByTestId('corner-tab-anime')).toHaveCount(0);
  await expect(page.getByTestId('corner-article')).toHaveCount(6);
  await expect(page.getByTestId('corner-article').first().locator('[lang="es-ES"]')).toBeVisible();
  await axeBoth(page, 'corner news');

  // "Fetch new articles" without a provider: a kind explanation with a way to AI settings, and nothing is sent
  await page.getByTestId('corner-fetch-topic').fill('fútbol');
  await page.getByTestId('corner-fetch-go').click();
  await expect(page.getByTestId('corner-no-provider')).toBeVisible();
  await expect(page.getByTestId('corner-ai-settings')).toBeVisible();
  await expect(page.getByTestId('corner-own')).toHaveCount(0);
  expect(foreign).toEqual([]);

  // an article in the reader: paragraphs, labels, tap a word → word sheet, notes, open questions
  await page.getByTestId('corner-article').first().click();
  const body = page.getByTestId('reader-body');
  await expect(body).toBeVisible();
  await expect(body).toHaveClass(/reader-text--paras/);
  await expect(page.getByTestId('reader-title')).toHaveAttribute('lang', 'es-ES');
  await expect(page.getByText(/^Written by AI · not yet checked/).first()).toBeVisible();
  expect(await page.getByTestId('reader-sentence').count()).toBeGreaterThan(4);
  await body.locator('button.seg').first().click();
  await moreAboutWord(page);
  await expect(page.getByTestId('word-sheet')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('word-sheet')).toHaveCount(0);
  const qs = page.getByTestId('corner-questions');
  await expect(qs).toBeVisible();
  await qs.getByText('Show a possible answer').first().click();
  await expect(qs.locator('details[open] p[lang="es-ES"]').first()).toBeVisible();
  await axeBoth(page, 'corner article');

  // back to the corner, the YouTube tab and a media card
  await page.getByRole('button', { name: 'Corner', exact: true }).first().click();
  await page.getByTestId('corner-tab-youtube').click();
  const card = page.getByTestId('corner-media').first();
  await expect(card).toBeVisible();
  await expect(card.getByTestId('corner-media-open')).toBeVisible();
  // the button says what the link opens (ADR-0058 decision 1): a YouTube card opens the channel
  await expect(card.getByTestId('corner-media-open')).toContainText('Open the channel');
  await card.getByText('Phrases for this one').click();
  expect(await card.locator('.corner-phrase-list li').count()).toBeGreaterThanOrEqual(3);
  await axeBoth(page, 'corner youtube');
  // nothing left the app so far: no thumbnails, embeds or prefetch
  expect(foreign).toEqual([]);
  expect(await page.evaluate(() => (window as unknown as { __opened: string[][] }).__opened)).toEqual([]);

  // "Open" hands the https link to the browser (new context, noopener, no referrer)
  await card.getByTestId('corner-media-open').click();
  const opened = await page.evaluate(() => (window as unknown as { __opened: string[][] }).__opened);
  expect(opened).toHaveLength(1);
  expect(opened[0]![0]).toMatch(/^https:\/\/www\.youtube\.com\//);
  expect(opened[0]![2]).toContain('noopener');
  expect(foreign).toEqual([]);

  // the film & series tab
  await page.getByTestId('corner-tab-film').click();
  await expect(page.getByTestId('corner-media').first()).toBeVisible();
  // films and series link to the official trailer or site where one was verified, else "Read more" (Wikipedia)
  const kinds = await page.getByTestId('corner-media-open').evaluateAll((els) => els.map((e) => [e.getAttribute('data-link-kind') ?? '', e.textContent?.replace('↗', '').trim() ?? '']));
  const label: Record<string, string> = { trailer: 'Watch the trailer', official: 'Official site', wikipedia: 'Read more' };
  expect(kinds.length).toBeGreaterThan(0);
  for (const [k, text] of kinds) expect(text).toBe(label[k!]);
  expect(kinds.some(([k]) => k === 'trailer')).toBe(true);
  expect(foreign).toEqual([]);
});
