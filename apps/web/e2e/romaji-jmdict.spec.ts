// ADR-0052 addendum 2 (owner decision 7 Dec 2026): Japanese word sheets show JMdict senses and KANJIDIC2 kanji notes
// with their EDRDG credit, and the profile setting "Show romaji" (offered only for packs with a romanisation) adds
// romaji to the sheet and (addendum 4, owner decision 7 Dec 2026) a small line under each TL line — reader, lesson
// lines, the Speak sheet; never as ruby over the text, never for an open answer. SHOTS=1 saves docs/screenshots/ja-word-sheet-jmdict.png.
import { expect, test, type Page } from '@playwright/test';
import { onboard, startSession, trackForeignRequests, answerListen, moreAboutWord } from './helpers';
import { axe } from './aiHelpers';

const CREDIT = 'JMdict / KANJIDIC2 (EDRDG, CC BY-SA 4.0)';
const setRomaji = async (page: Page, on: boolean) => {
  await page.goto('./#/settings');
  const sw = page.getByTestId('show-romanised');
  await expect(sw).toHaveCount(1);
  await expect(sw).toBeChecked({ checked: !on }); // the stored value has loaded
  await sw.click({ force: true });
  await expect(sw).toBeChecked({ checked: on });
};

test('ja: JMdict senses, kanji notes and the Show romaji setting (sheet and a line under the text)', async ({ page }) => {
  test.setTimeout(120_000);
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }] });
  // the setting sits with the study settings, off by default
  await page.goto('./#/settings');
  await expect(page.getByTestId('show-romanised')).not.toBeChecked();
  await expect(page.getByText('Show romaji', { exact: true })).toBeVisible();

  // off: JMdict sheet without romaji
  await page.goto(`./#/read/${encodeURIComponent('ja.pd.momotaro.n5')}?lang=ja`);
  const body = page.getByTestId('reader-body');
  await body.locator('button.seg[data-word="村"]').first().click();
  await moreAboutWord(page);
  const sheet = page.getByTestId('lookup');
  await expect(sheet.getByTestId('word-dict').first()).toContainText('village');
  await expect(sheet.getByTestId('word-dict-pos').first()).toContainText(/noun/i);
  await expect(sheet.getByTestId('lookup-source')).toContainText([CREDIT]);
  await expect(sheet.getByTestId('lookup-source')).not.toContainText([/Written by AI/]);
  await expect(sheet.getByTestId('word-chars')).toContainText('village');
  await expect(sheet.getByTestId('word-chars')).toContainText('7 strokes');
  await expect(sheet.getByTestId('word-chars')).toContainText('Kun reading (Japanese): むら');
  await expect(sheet.getByTestId('word-romanised')).toHaveCount(0);
  await sheet.getByTestId('sheet-close').click();
  // off: no romaji line anywhere
  await expect(page.getByTestId('roman-line')).toHaveCount(0);

  // on: romaji under the reading and for the tapped line, in the sheet only (no ruby romaji over the text)
  await setRomaji(page, true);
  await page.goto(`./#/read/${encodeURIComponent('ja.pd.momotaro.n5')}?lang=ja`);
  await expect(body.locator('button.seg[data-word="桃"]').first()).toBeVisible();
  expect(await body.locator('rt').allTextContents()).not.toContain('momo');
  // addendum 4: a romaji line under each sentence of the reader (lang from the pack, hidden from screen readers)
  const line = body.getByTestId('roman-line').filter({ hasText: 'obāsan wa momo o ie ni motte kaerimashita' });
  await expect(line).toHaveCount(1);
  await expect(line).toHaveAttribute('lang', 'ja-Latn');
  await expect(line).toHaveAttribute('aria-hidden', 'true');
  // おばあさんは桃を家に持って帰りました: は and を are particles → wa, o
  await body.locator('button.seg[data-word="桃"]').nth(1).click();
  await moreAboutWord(page);
  await expect(sheet.getByTestId('word-common')).toHaveText('Common word');
  await expect(sheet.getByTestId('word-dict').first()).toContainText('peach');
  await expect(sheet.getByTestId('word-romanised')).toContainText('momo');
  await expect(sheet.getByTestId('word-line-romanised')).toContainText('obāsan wa momo o ie ni motte kaerimashita');
  await axe(page);
  if (process.env.SHOTS) {
    await expect(page.getByText('Saved', { exact: true })).toHaveCount(0, { timeout: 10_000 });
    await page.screenshot({ path: '../../docs/screenshots/ja-word-sheet-jmdict.png' });
  }
  await sheet.getByTestId('sheet-close').click();

  // a particle on its own reads as it sounds
  await body.locator('button.seg[data-word="は"]').first().click();
  await moreAboutWord(page);
  await expect(sheet.getByTestId('word-romanised')).toContainText('wa');
  await sheet.getByTestId('sheet-close').click();

  // a lesson line: the opening scene shows its romaji under the text (once the text is shown); never on the open recall
  await page.goto('./#/');
  await startSession(page, 2);
  const opener = page.getByTestId('floor-opener');
  await opener.waitFor();
  if ((await opener.getAttribute('data-asks')) === '1') await answerListen(page, { stay: true }); // ADR-0072: the text comes after the answer
  const showText = opener.getByRole('button', { name: 'Show text' });
  if (await showText.isVisible()) await showText.click();
  await expect(opener.getByTestId('roman-line').first()).toBeVisible();
  await axe(page);
  await page.getByRole('button', { name: 'End session' }).click();
  await page.getByTestId('leave-sheet').getByRole('button', { name: 'End for now' }).click();
  await page.getByTestId('lesson').waitFor({ state: 'detached' });

  // off again: gone
  await setRomaji(page, false);
  await page.goto(`./#/read/${encodeURIComponent('ja.pd.momotaro.n5')}?lang=ja`);
  await body.locator('button.seg[data-word="桃"]').first().click();
  await moreAboutWord(page);
  await expect(sheet.getByTestId('word-dict').first()).toBeVisible();
  await expect(sheet.getByTestId('word-romanised')).toHaveCount(0);
  await expect(page.getByTestId('roman-line')).toHaveCount(0);
  expect(foreign).toEqual([]);
});

test('es: no romanisation capability, so no romaji setting (generic setting, ES proof)', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.goto('./#/settings');
  await expect(page.getByTestId('offer-pieces')).toHaveCount(1);
  await expect(page.getByTestId('show-romanised')).toHaveCount(0);
});
