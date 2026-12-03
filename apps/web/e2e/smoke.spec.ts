import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('app shell loads with no serious accessibility violations', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Lingua Worlds' })).toBeVisible();
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
});
