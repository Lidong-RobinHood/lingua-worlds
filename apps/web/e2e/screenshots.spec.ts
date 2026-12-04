// ADR-0048 screenshots for docs/screenshots (iPhone 14 viewport, device scale 2), one coherent look in every world
// (ADR-0048 addendum, 3 Dec 2026; addendum 2, 4 Dec 2026): Today, Path, Library, lesson, feedback panel, finish and
// Settings for ja, fr and es, plus the shared parts (language sheet, Practice, Me, About, AI settings).
// Not part of the normal run:
//   SHOTS=1 E2E_PORT=4191 pnpm exec playwright test screenshots --project=chromium
import { devices, test, type Page } from '@playwright/test';
import { onboard, runSession, tab, typeAnswer } from './helpers';

const { viewport, userAgent } = devices['iPhone 14'];
test.use({ viewport, userAgent, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
test.skip(!process.env.SHOTS, 'screenshots only on request (SHOTS=1)');

const out = (n: string) => `${process.env.SHOT_DIR ?? '../../docs/screenshots'}/${n}.png`;

/** Walks to the first recall card (floor, intros, notices, pretests). */
async function toFirstRecall(page: Page) {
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
}

const WORLDS = [
  { id: 'es', level: 'beginner', wrong: 'el' },
  { id: 'fr', level: 'A1', wrong: 'le' },
  { id: 'ja', level: 'N5 (≈ A1)', wrong: 'あ' },
] as const;

for (const w of WORLDS) {
  test(`${w.id} world: Today, Path, Library, lesson, feedback panel, finish, Settings`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { packs: [{ id: w.id, role: 'study', level: w.level }] });
    await page.getByTestId('goal-ring').waitFor();
    await page.getByText(/session is ready|A short one today/).waitFor();
    await page.screenshot({ path: out(`${w.id}-today`) });
    await tab(page, 'Path');
    await page.getByTestId('path-node').first().waitFor();
    await page.screenshot({ path: out(`${w.id}-path`) });
    await tab(page, 'Library');
    await page.getByTestId('library').waitFor();
    await page.screenshot({ path: out(`${w.id}-library`) });
    await tab(page, 'Today');
    await page.getByTestId('start').click();
    await toFirstRecall(page);
    await page.screenshot({ path: out(`${w.id}-lesson`) });
    // a wrong answer → the amber "almost" panel with the mascot's gentle pose
    await typeAnswer(page, w.wrong); // word pieces open first on new items (ADR-0047): switch to typing
    await page.getByRole('button', { name: 'Check · not sure' }).click();
    await page.getByTestId('feedback').waitFor();
    await page.screenshot({ path: out(`${w.id}-lesson-feedback`) });
    await page.getByRole('button', { name: 'Next' }).click();
    await runSession(page, w.id);
    await page.getByTestId('session-finish').waitFor();
    await page.screenshot({ path: out(`${w.id}-finish`) });
    await page.getByRole('button', { name: 'Done' }).click();
    await page.goto('./#/settings/profile');
    await page.getByRole('heading', { name: 'Settings' }).waitFor();
    await page.screenshot({ path: out(`${w.id}-settings`) });
  });
}

test('shared parts: the language sheet, Practice, Me, About', async ({ page }) => {
  test.setTimeout(120_000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'N5 (≈ A1)' }, { id: 'fr', role: 'study', level: 'A1' }, { id: 'es', role: 'trial' }] });
  await page.getByTestId('lang-switch').click();
  await page.getByTestId('lang-sheet').waitFor();
  await page.waitForTimeout(300);
  await page.screenshot({ path: out('lang-sheet') });
  await page.getByTestId('sheet-close').click();
  await tab(page, 'Practice');
  await page.waitForTimeout(300);
  await page.screenshot({ path: out('practice'), fullPage: true });
  await tab(page, 'Me');
  await page.waitForTimeout(300);
  await page.screenshot({ path: out('me'), fullPage: true });
  await page.goto('./#/about');
  await page.getByTestId('credits').waitFor();
  await page.screenshot({ path: out('about') });
  await page.goto('./#/settings/ai');
  await page.waitForTimeout(300);
  await page.screenshot({ path: out('ai-settings'), fullPage: true });
});
