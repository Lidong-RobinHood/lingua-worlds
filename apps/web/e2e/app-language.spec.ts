// Learner check S2-2 (ADR-0059 one app language, UI_SPEC §10 lazy catalogs): switching the app language in Settings
// applies everywhere at once — tab bar, Settings, Trip, Practice, Me and a session card — without a reload, even
// though the German catalog parts were never loaded before. Also S3: switching the study language on Me stays on Me.
import { expect, test, type Page } from '@playwright/test';
import { onboard, pickPlace, switchLang, tab, openMeRows } from './helpers';
import { board, walkUntil } from './walk';

/** In-app navigation only (no reload): the hash router follows. */
const go = (page: Page, hash: string) => page.evaluate((h) => (window.location.hash = h), hash);

test('switching to Deutsch applies to every screen without a reload', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  let loads = 0;
  page.on('load', () => loads++);
  const tabbar = page.getByTestId('tabbar');
  await expect(tabbar.getByRole('button', { name: 'Practice', exact: true })).toBeVisible();

  await go(page, '#/settings');
  await page.getByRole('heading', { name: 'Settings' }).waitFor();
  await page.getByRole('group', { name: 'App language' }).getByRole('button', { name: 'Deutsch', exact: true }).click();

  // Settings itself
  await expect(page.getByRole('heading', { name: 'Einstellungen' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Sprache der App' })).toBeVisible();
  // every tab label (main catalog + journey strings)
  for (const name of ['Tagebuch', 'Reise', 'Üben', 'Bibliothek', 'Ich']) await expect(tabbar.getByRole('button', { name, exact: true })).toBeVisible();
  // Trip, Practice, Me
  await tabbar.getByRole('button', { name: 'Reise', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Deine Reise' })).toBeVisible();
  await tabbar.getByRole('button', { name: 'Üben', exact: true }).click();
  // the Practice tab opens on the Revise deck (ADR-0101): its title is the heading
  await expect(page.getByRole('heading', { name: 'Wiederholen' })).toBeVisible();
  // the lead sits behind the ⓘ (owner decision 11 Dec 2026, declutter)
  await page.getByTestId('practice-info').click();
  await expect(page.getByTestId('practice-info-sheet').getByText('Zusätzliches Üben, wann immer du magst.')).toBeVisible();
  await page.getByTestId('practice-info-sheet').getByTestId('sheet-close').click();
  await tabbar.getByRole('button', { name: 'Ich', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Dein Fortschritt' })).toBeVisible();
  // a session card
  await tabbar.getByRole('button', { name: 'Tagebuch', exact: true }).click();
  await page.getByTestId('start').click();
  await page.getByTestId('lesson').waitFor(); // Board goes straight into the lesson (ADR-0089)
  await expect(page.getByTestId('floor-opener').locator('.card-kicker')).toHaveText('Hör dir eine Szene an');
  expect(loads).toBe(0);
});

test('switching the study language while on Me stays on Me', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }, { id: 'fr', role: 'study', level: 'beginner' }] });
  // French was last seen on the Journal…
  await switchLang(page, 'fr');
  await page.getByTestId('journal').waitFor();
  await switchLang(page, 'es');
  // …but switching to it on Me keeps Me
  await tab(page, 'Me');
  await openMeRows(page);
  await page.getByRole('heading', { name: 'Your progress' }).waitFor();
  await switchLang(page, 'fr');
  await expect(page).toHaveURL(/#\/progress$/);
  await expect(page.getByRole('heading', { name: 'Your progress' })).toBeVisible();
});

/** Text a German learner reads as chrome (closest `lang` is the app language, not the target language). */
async function chromeText(page: Page, selector: string): Promise<{ text: string; english: number }> {
  return page.locator(selector).first().evaluate((root) => {
    const out: string[] = [];
    let english = 0;
    const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const s = n.textContent?.trim();
      if (!s || !n.parentElement?.checkVisibility()) continue;
      const tagged = n.parentElement.closest('[lang]');
      const l = tagged?.getAttribute('lang') ?? '';
      // English data without a translation is allowed only with its label ("Nur auf Englisch:") in front of it
      if (l.startsWith('en') && !/^(Nur auf|Only in)/.test(tagged?.parentElement?.textContent?.trim() ?? '')) english++;
      if (l.startsWith('de')) out.push(s);
    }
    return { text: out.join(' | '), english };
  });
}
// common English chrome words that never occur in German UI text
const ENGLISH = /\b(the|and|of|for|with|others|items|beginners|written|pronouns|copula|existence|particles|meaning)\b/i;

for (const lang of ['ja', 'es']) {
  test(`German app language: no English chrome in the Library grammar list or a culture note (${lang})`, async ({ page }) => {
    test.setTimeout(240_000);
    await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
    await pickPlace(page, 'desk');
    await go(page, '#/settings');
    await page.getByRole('group', { name: 'App language' }).getByRole('button', { name: 'Deutsch', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Einstellungen' })).toBeVisible();

    // Library → grammar: section headings and entry titles are German (no silent English fallback)
    await page.getByTestId('tabbar').getByRole('button', { name: 'Bibliothek', exact: true }).click();
    // the shelf first (ADR-0101): its chrome and the topic names are German too; then the list one row away
    await expect(page.getByTestId('shelf-book').first()).toBeVisible();
    const shelf = await chromeText(page, '[data-testid="shelf"]');
    expect(shelf.english, 'English-tagged text on the German shelf').toBe(0);
    expect(shelf.text).not.toMatch(ENGLISH);
    await page.getByTestId('shelf-levels').click();
    await expect(page.getByTestId('lib-grammar-card').first()).toBeVisible();
    await expect(page.getByTestId('lib-cluster').first()).toBeVisible();
    const lib = await chromeText(page, '[data-testid="library"]');
    expect(lib.english, 'English-tagged text in the German Library').toBe(0);
    expect(lib.text).not.toMatch(ENGLISH);
    // an example whose translation exists only in English says so
    const card = page.getByTestId('lib-grammar-card').filter({ has: page.locator('button[aria-expanded]') }).first();
    await card.locator('button[aria-expanded]').click();
    await expect(card.getByTestId('lib-only-in')).toHaveText(/^Nur auf Englisch:/);
    expect((await chromeText(page, '[data-testid="library"]')).english).toBe(0);

    // a session up to its culture note: the note under "Bedeutung" is German
    await page.getByTestId('tabbar').getByRole('button', { name: 'Tagebuch', exact: true }).click();
    await board(page);
    const culture = page.getByTestId('floor-culture');
    await walkUntil(page, lang, 'de', async () => culture.isVisible());
    await expect(culture.getByTestId('culture-note')).toHaveAttribute('lang', 'de');
    const note = await chromeText(page, '[data-testid="floor-culture"]');
    expect(note.english).toBe(0);
    expect(note.text).not.toMatch(ENGLISH);
  });
}
