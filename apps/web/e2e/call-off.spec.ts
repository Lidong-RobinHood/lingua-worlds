// ADR-0104/0105: a release built with VITE_FREE_TALK=off has no call and no free chat: `#/partner` is the situations list as before.
// Run this file against a build made with VITE_FREE_TALK=off (it skips itself otherwise).
import { expect, test } from '@playwright/test';
import { onboard, tab } from './helpers';

test('free talk off: /partner is the situations list, no call, no chat; Practice still leads there', async ({ page }) => {
  test.skip(process.env.VITE_FREE_TALK !== 'off', 'needs a build made with VITE_FREE_TALK=off');
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await tab(page, 'Practice');
  await page.getByTestId('practice-call').click();
  await expect.poll(() => new URL(page.url()).hash).toMatch(/^#\/partner/);
  await expect(page.locator('[data-testid^="partner-card-"]').first()).toBeVisible();
  await expect(page.getByTestId('partner-card-chat')).toHaveCount(0);
  await expect(page.getByTestId('call-screen')).toHaveCount(0);
  await page.evaluate(() => (location.hash = '#/partner/chat'));
  await expect(page.getByTestId('call-screen')).toHaveCount(0);
  await expect(page.locator('[data-testid^="partner-card-"]').first()).toBeVisible();
});
