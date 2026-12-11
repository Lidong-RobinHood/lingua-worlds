// ADR-0076 (owner, 10 Dec 2026): every trip place has a food stop (the local dish, lines at the learner's level, four
// words) and a lesson at that place uses the dish's culture card as its culture touch. ES proof beside ja (readings).
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { axe } from './aiHelpers';
import { onboard, runSession, trackForeignRequests } from './helpers';

type Food = { placeId: string; dish: { text: string; reading?: string }; lines: { band: string; text: string }[]; culture: { text: string } };
const foodOf = (lang: string) => JSON.parse(readFileSync(new URL(`../../../packages/packs/${lang}/content/journey/food.json`, import.meta.url), 'utf8')) as Food[];

for (const lang of ['es', 'ja']) {
  test(`${lang}: the first place shows its food stop; beginner lines only, translation on tap`, async ({ page }) => {
    const foreign = trackForeignRequests(page);
    const f = foodOf(lang)[0]!;
    await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
    await page.goto(`./#/place/${lang}/${encodeURIComponent(f.placeId)}?minutes=5&context=home`);
    const card = page.getByTestId('food-stop');
    await expect(card).toBeVisible();
    await expect(card.getByTestId('food-dish')).toHaveText(f.dish.text);
    await expect(card.locator('[data-band]')).toHaveCount(f.lines.filter((l) => l.band === 'beginner').length);
    await expect(card.getByTestId('food-words').locator('li')).toHaveCount(4);
    if (f.dish.reading && f.dish.reading !== f.dish.text) await expect(card).toContainText(f.dish.reading);
    await expect(card.getByTestId('food-gloss')).toHaveCount(0);
    await card.getByTestId('food-translate').first().click();
    await expect(card.getByTestId('food-gloss')).toHaveCount(1);
    await axe(page);
    expect(foreign).toEqual([]);
  });
}

test('es: a lesson at a place uses its food card as the culture touch', async ({ page }) => {
  test.setTimeout(180_000);
  const f = foodOf('es')[0]!;
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.goto(`./#/place/es/${encodeURIComponent(f.placeId)}?minutes=5&context=home`);
  await page.getByTestId('place-go').click();
  let culture = '';
  await runSession(page, 'es', {
    onFloor: async (k) => {
      if (k === 'culture') culture = (await page.getByTestId('floor-culture').textContent()) ?? '';
    },
  });
  expect(culture).toContain(f.culture.text.slice(0, 20));
});
