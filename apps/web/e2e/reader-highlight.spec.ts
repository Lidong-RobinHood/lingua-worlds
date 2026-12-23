// UI_SPEC §8 "text never fades": while a story is read aloud the highlight moves from sentence to sentence; at the very moment
// it arrives, the letters already have their final colour (found 23 Dec 2026: they lagged behind the ground for a blink).
import { expect, test } from '@playwright/test';
import { onboard } from './helpers';

for (const colorScheme of ['light', 'dark'] as const) {
  test(`es: the read-aloud highlight is readable from its first moment (${colorScheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
    await page.goto('./#/read/es.pd.lechera.a2?lang=es');
    await page.getByTestId('reader-sentence').first().waitFor();
    await page.route(/\.m4a$/, () => undefined); // the recording never arrives: the highlight stays on the first sentence
    // the colours are read in the same frame in which the highlight appears
    const seen = page.evaluate(
      () =>
        new Promise<string[]>((done) => {
          const look = () => {
            const m = document.querySelector('[data-testid="reader-sentence"][aria-current="true"]');
            const w = m?.querySelector('.seg-word');
            if (m && w) done([getComputedStyle(m).color, getComputedStyle(w).color]);
            else requestAnimationFrame(look);
          };
          look();
        }),
    );
    await page.getByTestId('reader-play-all').click();
    const [line, word] = await seen;
    expect(word).toBe(line);
  });
}
