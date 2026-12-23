// Learner check round 6 (N4): the "New" card names a grammar unit in the app language. The ES proof (golden rule 2):
// its grammar names are English (`grammarFormLang`), so in German the card shows the unit's German short title, and in
// Chinese (no short title there) the English name stays, marked "in English only" — never silently in another language.
import { expect, test, type Page } from '@playwright/test';
import { dump, onboard, pickPlace } from './helpers';
import { board, walkUntil } from './walk';

async function setAppLanguage(page: Page, label: string, name: string, code: string) {
  // a fresh load: an in-app route change mid-session would ask to take a break first
  await page.goto('about:blank');
  await page.goto('./#/settings');
  await page.getByRole('group', { name: label }).getByRole('button', { name, exact: true }).click();
  await expect.poll(async () => ((await dump(page, 'lingua-worlds:core', 'profiles')) as { uiLang?: string }[])[0]?.uiLang).toBe(code);
}

/** The intro card's headline when it is a grammar name (it carries the language it is written in). */
const named = (page: Page) => page.getByTestId('intro-headline').and(page.locator('[lang="de"], [lang="en"]'));

test('es: a grammar unit\'s "New" card speaks German in de and says "in English only" in zh', async ({ page }) => {
  test.setTimeout(300_000);
  // A1: a "New to it" learner meets one-word greetings first (ADR-0088 addendum), grammar cards only lessons later
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'A1' }] });
  await pickPlace(page, 'desk');

  await setAppLanguage(page, 'App language', 'Deutsch', 'de');
  await page.goto('./');
  await board(page);
  await walkUntil(page, 'es', 'de', () => named(page).isVisible());
  const de = named(page);
  await expect(de).toHaveAttribute('lang', 'de');
  // a German short title, not the long English description of the curriculum
  expect((await de.textContent())!.trim()).not.toMatch(/\b(and|the|of|nouns?|articles?|agreement)\b/i);
  await expect(page.getByTestId('intro-only-in')).toHaveCount(0);

  await setAppLanguage(page, 'Sprache der App', '中文', 'zh');
  await page.goto('./');
  await board(page);
  await walkUntil(page, 'es', 'zh', () => named(page).isVisible());
  await expect(named(page)).toHaveAttribute('lang', 'en');
  await expect(page.getByTestId('intro-only-in')).toHaveText('仅有英语');
});
