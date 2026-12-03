// TEST_PLAN §7 for M2a: the §9 immersion floor in the app (voice-first opener with bundled clips) + axe.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers';

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

test('M2a floor: a JA session opens voice-first (Listen, text hidden until asked)', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'N2 (≈ B1–B2)' }] });
  await page.getByRole('button', { name: '5 min' }).click();
  await page.getByRole('button', { name: /Start/ }).click();
  const opener = page.getByTestId('floor-opener');
  await opener.waitFor();
  await expect(opener.getByTestId('floor-listen')).toBeVisible();
  await expect(opener.locator('[lang="ja-JP"]')).toHaveCount(0);
  await axe(page);
  await opener.getByRole('button', { name: 'Show text' }).click();
  await expect(opener.locator('[lang="ja-JP"]').first()).toBeVisible();
  await axe(page);
});
