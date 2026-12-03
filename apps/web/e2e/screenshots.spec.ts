// ADR-0048 screenshots for docs/screenshots (iPhone 14 viewport, device scale 2, ES world). Not part of the normal run:
//   SHOTS=1 E2E_PORT=4191 pnpm exec playwright test screenshots --project=chromium
import { devices, test } from '@playwright/test';
import { onboard, runSession, tab, typeAnswer } from './helpers';

const { viewport, userAgent } = devices['iPhone 14'];
test.use({ viewport, userAgent, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
test.skip(!process.env.SHOTS, 'screenshots only on request (SHOTS=1)');

const out = (n: string) => `../../docs/screenshots/${n}.png`;

test('ES world: Today, path map, lesson feedback panel, finish', async ({ page }) => {
  test.setTimeout(150_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.getByTestId('goal-ring').waitFor();
  await page.getByText(/session is ready|A short one today/).waitFor();
  await page.screenshot({ path: out('es-today') });
  await tab(page, 'Path');
  await page.getByTestId('path-node').first().waitFor();
  await page.screenshot({ path: out('es-path') });
  await tab(page, 'Today');
  await page.getByRole('button', { name: /Start/ }).click();
  // walk to the first recall card, answer it wrongly → the amber "almost" panel
  for (let k = 0; k < 80 && !(await page.getByTestId('recall').isVisible()); k++) {
    for (const name of ['Continue', 'Got it', "I don't know"]) {
      const b = page.getByRole('button', { name, exact: true });
      if (await b.isVisible()) {
        await b.click();
        break;
      }
    }
    const notice = page.getByTestId('notice');
    if ((await notice.isVisible()) && !(await notice.getByText('✓ Right').isVisible())) {
      const [lo, hi] = ((await notice.getAttribute('data-span')) ?? '0,0').split(',').map(Number);
      const segs = notice.locator('button.seg');
      for (let i = 0; i < (await segs.count()); i++) {
        const st = Number(await segs.nth(i).getAttribute('data-start'));
        if (st >= lo! && st < hi!) {
          await segs.nth(i).click();
          break;
        }
      }
    }
    await page.waitForTimeout(150);
  }
  await typeAnswer(page, 'el'); // word pieces open first on new items (ADR-0047): switch to typing
  await page.getByRole('button', { name: 'Check · not sure' }).click();
  await page.getByTestId('feedback').waitFor();
  await page.screenshot({ path: out('es-lesson-feedback') });
  await page.getByRole('button', { name: 'Next' }).click();
  await runSession(page, 'es');
  await page.getByTestId('session-finish').waitFor();
  await page.screenshot({ path: out('es-finish') });
});
