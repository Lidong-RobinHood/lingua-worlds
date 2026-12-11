// ADR-0077 (owner, 10 Dec 2026): a short, optional kana course before the first Japanese lessons — chart groups with a
// memory picture, sound and example word, then "hear/see it → pick it" and "see it → type its sound". Offered on the
// start screen below the pack's level, dismissable for good, always reachable from the Library. ES proof: a pack
// without a script course shows neither the offer nor the Library link.
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { axe } from './aiHelpers';
import { onboard, tab, trackForeignRequests } from './helpers';

type Course = { groups: { id: string; chars: { char: string; sound: string }[] }[] };
const course = JSON.parse(readFileSync(new URL('../../../packages/packs/ja/content/script/course.json', import.meta.url), 'utf8')) as Course;
const soundOf = new Map(course.groups.flatMap((g) => g.chars.map((c) => [c.char, c.sound] as const)));

async function answerAll(page: Page, wrongFirst = false): Promise<void> {
  let first = true;
  while (await page.getByTestId('script-question').isVisible()) {
    const q = page.getByTestId('script-question');
    const target = (await q.getAttribute('data-target')) ?? '';
    const wrong = wrongFirst && first;
    first = false;
    if ((await q.getAttribute('data-mode')) === 'pick') {
      const opts = q.getByTestId('script-option');
      if (wrong) await opts.filter({ hasNotText: target }).first().click();
      else await opts.filter({ hasText: target }).click();
    } else {
      await q.getByTestId('script-input').fill(wrong ? 'zzz' : soundOf.get(target)!);
      await q.getByRole('button', { name: 'Check' }).click();
    }
    await expect(page.getByTestId('script-feedback')).toHaveAttribute('data-ok', wrong ? '0' : '1');
    await page.getByTestId('script-continue').click();
  }
}

test('ja beginner: offer → first group → learn → practise → passed and remembered', async ({ page }) => {
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }] });
  const offer = page.getByTestId('script-offer');
  await expect(offer).toBeVisible();
  await offer.getByTestId('script-offer-start').click();
  await expect(page.getByTestId('script-group')).toHaveCount(course.groups.length);
  await axe(page);
  await page.getByTestId('script-group').first().click();
  await expect(page.getByTestId('script-card')).toHaveCount(course.groups[0]!.chars.length);
  await axe(page);
  await page.getByTestId('script-practise').click();
  await expect(page.getByTestId('script-question')).toBeVisible();
  await axe(page);
  await answerAll(page, true);
  await expect(page.getByTestId('script-result')).toHaveAttribute('data-passed', '1');
  await page.getByTestId('script-next').click();
  await expect(page.getByTestId('script-card')).toHaveCount(course.groups[1]!.chars.length);
  await page.goto('./#/script/ja');
  await expect(page.getByTestId('script-group').first()).toHaveAttribute('data-done', '1');
  await expect(page.getByTestId('script-group').nth(1)).not.toHaveAttribute('data-done', '1');
  // the start screen now says "keep going"
  await page.goto('./#/');
  await expect(page.getByTestId('script-offer-start')).toHaveText('Continue');
  expect(foreign).toEqual([]);
});

test('ja: "I can already read them" hides the offer for good; the Library still has the guide', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }] });
  await page.getByTestId('script-offer-skip').click();
  await expect(page.getByTestId('script-offer')).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId('j-journal').or(page.locator('main')).first()).toBeVisible();
  await expect(page.getByTestId('script-offer')).toHaveCount(0);
  await tab(page, 'Library');
  await page.getByTestId('lib-script-link').click();
  await expect(page.getByTestId('script-group').first()).toBeVisible();
});

test('ja N2: no offer on the start screen', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'N2 (≈ B1–B2)' }] });
  await expect(page.getByTestId('j-journal').or(page.locator('main')).first()).toBeVisible();
  await page.waitForTimeout(500);
  await expect(page.getByTestId('script-offer')).toHaveCount(0);
});

test('es: no script course — no offer, no Library link', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.waitForTimeout(500);
  await expect(page.getByTestId('script-offer')).toHaveCount(0);
  await tab(page, 'Library');
  await expect(page.getByTestId('lib-corner-link')).toBeVisible();
  await expect(page.getByTestId('lib-script-link')).toHaveCount(0);
});
