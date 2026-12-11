// ADR-0074 (owner, 10 Dec 2026): the reader shows a text sentence by sentence; each sentence's translation sits right
// under it and appears on a tap; a tapped word opens a small card under its sentence with Word and Grammar tabs, and
// the full word sheet one tap away. ES proof (golden rule 2) beside ja.
import { expect, test } from '@playwright/test';
import { axe } from './aiHelpers';
import { onboard, trackForeignRequests } from './helpers';

const CASES = [
  { lang: 'ja', level: 'beginner', id: 'ja.pd.momotaro.n5', word: '住んでいました' },
  { lang: 'es', level: 'A2', id: 'es.pd.lechera.a2', word: 'mercado' },
];

for (const c of CASES) {
  test(`${c.lang}: sentence translation under its sentence on tap, and the word card with Word / Grammar tabs`, async ({ page }) => {
    test.setTimeout(90_000);
    const foreign = trackForeignRequests(page);
    await onboard(page, { packs: [{ id: c.lang, role: 'study', level: c.level }] });
    await page.goto(`./#/read/${encodeURIComponent(c.id)}?lang=${c.lang}`);
    const body = page.getByTestId('reader-body');
    const first = body.locator('.reader-sent').first();
    await expect(page.getByTestId('reader-gloss')).toHaveCount(0);
    // one sentence: its translation right under it, the others stay hidden
    await first.getByTestId('reader-translate').click();
    await expect(first.getByTestId('reader-gloss')).toBeVisible();
    await expect(first.getByTestId('reader-gloss')).toHaveAttribute('lang', 'en');
    await expect(page.getByTestId('reader-gloss')).toHaveCount(1);
    await expect(first.getByTestId('reader-translate')).toHaveAttribute('aria-expanded', 'true');
    await first.getByTestId('reader-translate').click();
    await expect(page.getByTestId('reader-gloss')).toHaveCount(0);
    // all at once, each under its own sentence
    await page.getByRole('button', { name: 'Show translation', exact: true }).click();
    const all = await body.locator('.reader-sent').count();
    expect(await page.getByTestId('reader-gloss').count()).toBe(all);
    // with all shown, the globe still hides (and re-shows) its own sentence
    await first.getByTestId('reader-translate').click();
    await expect(first.getByTestId('reader-gloss')).toHaveCount(0);
    await expect(first.getByTestId('reader-translate')).toHaveAttribute('aria-expanded', 'false');
    await expect(page.getByTestId('reader-gloss')).toHaveCount(all - 1);
    await first.getByTestId('reader-translate').click();
    await expect(page.getByTestId('reader-gloss')).toHaveCount(all);
    await page.getByRole('button', { name: 'Hide translation', exact: true }).click();
    await expect(page.getByTestId('reader-gloss')).toHaveCount(0);

    // the word card opens under the tapped word's sentence
    const tapWord = `button.seg[data-word="${c.word}"]`;
    const sent = body.locator('.reader-sent').filter({ has: page.locator(tapWord) }).first();
    await sent.locator(tapWord).first().click();
    const card = sent.getByTestId('word-card');
    await expect(card).toBeVisible();
    await expect(card).toBeFocused();
    await expect(page.getByTestId('lookup')).toHaveCount(0);
    await expect(card.getByRole('tab', { name: 'Word' })).toHaveAttribute('aria-selected', 'true');
    await expect(card.getByTestId('word-card-meaning')).not.toBeEmpty();
    await card.getByRole('tab', { name: 'Grammar' }).click();
    await expect(card.getByTestId('word-card-grammar')).toBeVisible();
    await axe(page);
    // the full sheet is one tap away; Escape closes the card
    await card.getByTestId('word-card-more').click();
    await expect(page.getByTestId('lookup')).toBeVisible();
    await page.getByTestId('lookup').getByTestId('sheet-close').click();
    await expect(page.getByTestId('lookup')).toHaveCount(0);
    await sent.locator(tapWord).first().click();
    await expect(card).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('word-card')).toHaveCount(0);
    expect(foreign).toEqual([]);
  });
}
