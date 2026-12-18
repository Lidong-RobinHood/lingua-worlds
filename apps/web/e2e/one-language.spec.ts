// ADR-0048 addendum 2: ONE current language. Owner report: "when I did Japanese it also had Library in Spanish".
// Every tab, list and link shows only the language chosen in the top bar; switching changes the whole app; each
// language remembers its place. Plus the small comforts of the same addendum (toast, offline badge, resume, Back
// after "End for now", unknown address, formatted credits). ES is one of the two study languages (golden rule 2).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { correctAnswer, endLesson, onboard, openMore, startSession, switchLang, tab, typeAnswer, answerListen } from './helpers';

async function axeBoth(page: Page) {
  for (const mode of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme: mode });
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help} (${mode})`)).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });
}

const JA = '日本語';
const ES = 'español';
const TABS = ['Journal', 'Trip', 'Practice', 'Library', 'Me'] as const;

/** Nothing of the other language on any tab: not in the page text, not in a link. */
async function expectOnly(page: Page, lang: string, own: string, other: string) {
  for (const name of TABS) {
    await tab(page, name);
    await expect(page.getByTestId('lang-switch')).toHaveAttribute('data-lang', lang);
    await expect(page.getByTestId('lang-switch')).toContainText(own);
    await expect(page.getByRole('main')).not.toContainText(other);
    if (name === 'Library') await expect(page).toHaveURL(new RegExp(`#/library/${lang}$`));
    if (name === 'Trip') await expect(page).toHaveURL(new RegExp(`#/learn/${lang}$`));
  }
}

/** The scene lines of the opener on screen (asks for the text when the voice has not played yet). */
async function sceneText(page: Page): Promise<string[]> {
  const opener = page.getByTestId('floor-opener');
  await opener.waitFor();
  if ((await opener.getAttribute('data-asks')) === '1') await answerListen(page, { stay: true }); // ADR-0072: the text comes after the answer
  const show = opener.getByRole('button', { name: 'Show text' });
  if (await show.isVisible()) await show.click();
  await opener.locator('.tl').first().waitFor();
  // the scene's own lines (ADR-0088: a later lesson can open with another theme, whose title sits in the theme note)
  return opener.locator('.tl:not([data-testid="theme-note"] .tl)').allTextContents();
}

test('one current language (JA + ES study): the old bug path, every tab, a deep link, the place each language was left', async ({ page }) => {
  test.setTimeout(90_000);
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }, { id: 'es', role: 'study', level: 'beginner' }] });
  // the owner's path: Japanese on Today, another language looked at elsewhere, then the Library tab
  await switchLang(page, 'ja');
  await expect(page.getByTestId('journal').locator('h1 [lang]').first()).toHaveAttribute('lang', /^ja/);
  await tab(page, 'Trip');
  await switchLang(page, 'es');
  await expectOnly(page, 'es', ES, JA);
  await tab(page, 'Journal');
  await switchLang(page, 'ja');
  await tab(page, 'Library');
  await expect(page.getByRole('heading', { level: 1 })).not.toContainText(ES);
  await expectOnly(page, 'ja', JA, ES);
  // Today's extras (quests, culture, story, exam links) are Japanese only
  await tab(page, 'Journal');
  await openMore(page);
  await expect(page.getByTestId('home-fun')).not.toContainText(ES);
  // no language pills inside screens any more: the top bar is the only switcher
  await tab(page, 'Trip');
  await expect(page.getByRole('group', { name: 'Language' })).toHaveCount(0);
  await axeBoth(page);
  // the sheet: both study languages, the current one marked
  await page.getByTestId('lang-switch').click();
  const sheet = page.getByTestId('lang-sheet');
  await expect(sheet.getByTestId('lang-ja')).toHaveAttribute('aria-pressed', 'true');
  await expect(sheet.getByTestId('lang-es')).toHaveAttribute('aria-pressed', 'false');
  await axeBoth(page);
  await sheet.getByTestId('sheet-close').click();
  // an address of the other study language switches the whole app, not one screen
  await page.goto('./#/library/es');
  await expect(page.getByTestId('lang-switch')).toHaveAttribute('data-lang', 'es');
  await expectOnly(page, 'es', ES, JA);
  // an address of a tab with another language's argument follows the current language after a switch
  await tab(page, 'Practice');
  await switchLang(page, 'ja');
  // Japanese was left on the Trip tab: it opens there again
  await expect(page).toHaveURL(/#\/learn\/ja$/);
  await switchLang(page, 'es');
  await expect(page).toHaveURL(/#\/practice$/);
  // the choice survives a reload
  await page.reload();
  await expect(page.getByTestId('lang-switch')).toHaveAttribute('data-lang', 'es');
});

test('a language that is only tried (ES trial) never becomes the current language; its lesson leaves the app in Japanese', async ({ page }) => {
  test.setTimeout(60_000);
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }, { id: 'es', role: 'trial' }] });
  await expect(page.getByTestId('lang-switch')).toHaveAttribute('data-lang', 'ja');
  await page.getByTestId('lang-switch').click();
  const sheet = page.getByTestId('lang-sheet');
  await expect(sheet.getByTestId('lang-es')).toHaveCount(0);
  await sheet.getByTestId('trial-langs').getByRole('button', { name: 'Open' }).click();
  await page.getByTestId('lesson').waitFor();
  await endLesson(page);
  await expectOnly(page, 'ja', JA, ES);
  await page.goto('./#/library/es');
  await expect(page).toHaveURL(/#\/library\/ja$/);
});

test('small comforts (ES): toast, offline badge, unknown address, resume, Back after "End for now", credits as text', async ({ page, context }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  // an unknown address is Today, with the tab bar
  await page.goto('./#/no-such-place');
  await expect(page).toHaveURL(/#\/$/);
  await expect(page.getByTestId('tabbar')).toBeVisible();
  await expect(page.getByTestId('plan-card')).toBeVisible();
  // offline badge only while offline
  await expect(page.getByTestId('offline-badge')).toHaveCount(0);
  await context.setOffline(true);
  await expect(page.getByTestId('offline-badge')).toBeVisible();
  await axeBoth(page);
  await context.setOffline(false);
  await expect(page.getByTestId('offline-badge')).toHaveCount(0);
  // a saved choice is confirmed by a toast
  await page.getByTestId('journal').getByRole('button', { name: /Daily goal/ }).click();
  await page.getByTestId('goal-sheet').getByRole('button', { name: '15 min', exact: true }).click();
  await expect(page.getByTestId('toast')).toContainText('Daily goal: 15 min');
  // the message never covers the sheet's own Done button (it shows at the top while a sheet is open)
  const toastBox = (await page.locator('.toast').boundingBox())!;
  const doneBox = (await page.getByTestId('goal-sheet').getByRole('button', { name: 'Done', exact: true }).boundingBox())!;
  expect(toastBox.y + toastBox.height <= doneBox.y || toastBox.y >= doneBox.y + doneBox.height).toBe(true);
  await axeBoth(page);
  await page.getByTestId('goal-sheet').getByRole('button', { name: 'Done', exact: true }).click();
  // a lesson that is ended early can be picked up again; Back never returns into it
  await startSession(page);
  await page.getByTestId('lesson').waitFor();
  const firstScene = await sceneText(page);
  let answered = 0;
  for (let guard = 0; guard < 40 && answered < 1; guard++) {
    if (await answerListen(page)) continue; // ADR-0072 listening cards
    const go = page.getByRole('button', { name: /^(Continue|Got it|Next)$/ });
    if (await page.getByTestId('recall').isVisible()) {
      await typeAnswer(page, await correctAnswer(page, 'es'));
      // Enter checks ("sure"), the feedback keeps the keyboard flow: Enter again goes on
      await page.keyboard.press('Enter');
      await page.getByTestId('feedback').waitFor();
      // tap a word of the sentence to see what it means
      const word = page.getByTestId('feedback').locator('.seg-word').first();
      if (await word.count()) {
        await word.click();
        await expect(page.getByTestId('lookup')).toBeVisible();
        await page.getByTestId('lookup').getByRole('button', { name: 'Close' }).click();
        await expect(page.getByTestId('lookup')).toHaveCount(0);
      }
      await page.getByRole('button', { name: 'Next' }).click();
      answered++;
    } else if (await page.getByTestId('pretest').isVisible()) {
      await page.getByRole('button', { name: "I don't know" }).click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
    } else if (await go.first().isVisible()) await go.first().click();
    else await page.waitForTimeout(100);
  }
  await endLesson(page);
  await expect(page.getByTestId('plan-card')).toBeVisible();
  await expect(page.getByTestId('resume')).toBeVisible();
  await axeBoth(page);
  await page.goBack();
  await expect(page.getByTestId('lesson')).toHaveCount(0);
  await page.goto('./#/');
  await page.getByTestId('resume').click();
  await page.getByTestId('lesson').waitFor();
  // the resumed lesson still opens with a scene (voice first), but a short one and not the scene already met
  const again = page.getByTestId('floor-opener');
  await again.waitFor();
  expect(Number(await again.getAttribute('data-seconds'))).toBeLessThanOrEqual(5);
  const resumedScene = await sceneText(page);
  expect(resumedScene).toHaveLength(1);
  expect(firstScene).not.toContain(resumedScene[0]);
  await endLesson(page);
  await page.getByTestId('plan-card').waitFor();
  // "Start a new session instead" clears the offer (a resumed lesson that was ended at once offers nothing)
  const fresh = page.getByTestId('resume-dismiss');
  if (await fresh.isVisible()) await fresh.click();
  await expect(page.getByTestId('resume')).toHaveCount(0);
  await expect(page.getByTestId('start')).toBeVisible();
  // About: credits are formatted text that fits the screen (no raw Markdown, no sideways scroll)
  await page.goto('./#/about');
  const credits = page.getByTestId('credits');
  await credits.waitFor();
  await expect(credits).not.toContainText('**');
  await expect(credits).not.toContainText('##');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  await axeBoth(page);
});

test('controls are at least 44 px high on Settings and AI settings (no browser-default boxes)', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  for (const path of ['./#/settings/profile', './#/settings/ai']) {
    await page.goto(path);
    await page.getByRole('heading', { level: 1 }).waitFor();
    const small = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('main button, main select, main input:not([type=checkbox]):not([type=file]), main label:has(input[type=checkbox]), main summary'))
        .filter((el) => el.offsetParent !== null && !el.closest('.sr-only'))
        .map((el) => ({ h: Math.round(el.getBoundingClientRect().height), what: `${el.tagName} ${el.className} ${(el.textContent ?? '').trim().slice(0, 30)}` }))
        .filter((x) => x.h < 44),
    );
    expect(small, path).toEqual([]);
    await axeBoth(page);
  }
});
