// The five tabs side by side (Journal · Trip · Practice · Library · Me), day and night, for a look at the shared design.
// Only on request: SHOTS=1 SHOT_DIR=<dir> [SHOT_LANGS=es,fr,ja]
import { devices, test } from '@playwright/test';
import { onboard, tab } from './helpers';
import { seedLearned } from './seedMet';

const { viewport, userAgent } = devices['iPhone 14'];
test.use({ viewport, userAgent, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
test.skip(!process.env.SHOTS, 'screenshots only on request (SHOTS=1)');

const LEVEL: Record<string, string> = { es: 'beginner', fr: 'A1', ja: 'N5 (≈ A1)' };
for (const id of (process.env.SHOT_LANGS ?? 'es,fr,ja').split(',')) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`${id} ${scheme}: the five tabs`, async ({ page }) => {
      test.setTimeout(240_000);
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: scheme });
      await onboard(page, { packs: [{ id, role: 'study', level: LEVEL[id] ?? 'A1' }] });
      await seedLearned(page, id, 12);
      await page.reload();
      for (const name of ['Journal', 'Trip', 'Practice', 'Library', 'Me'] as const) {
        await tab(page, name);
        await page.waitForTimeout(1200);
        await page.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/tabs'}/${id}-${scheme}-${name}.png` });
        await page.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/tabs'}/${id}-${scheme}-${name}-full.png`, fullPage: true });
      }
    });
  }
}
