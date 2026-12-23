// Screenshots for docs/screenshots (iPhone 14 viewport, device scale 2) of the Night-train app (ADR-0056, the flip of
// 7 Dec 2026): Journal, place screen, Trip (the trip map), Library, the lesson in the frame, the feedback sheet, the stamp
// moment and Settings for ja, fr and es, plus the shared parts (language sheet, Practice, Me, About, AI settings).
// Light mode; the day/night pairs of the journey screens are in docs/screenshots/journey (journey.spec.ts).
// Not part of the normal run:
//   SHOTS=1 E2E_PORT=4191 pnpm exec playwright test screenshots --project=chromium
import { devices, test } from '@playwright/test';
import { closeStamp, onboard, pickMinutes, runSession, tab, toFirstRecall, typeAnswer, openMeRows } from './helpers';

const { viewport, userAgent } = devices['iPhone 14'];
test.use({ viewport, userAgent, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
test.skip(!process.env.SHOTS, 'screenshots only on request (SHOTS=1)');

const out = (n: string) => `${process.env.SHOT_DIR ?? '../../docs/screenshots'}/${n}.png`;

const WORLDS = [
  { id: 'es', level: 'beginner', wrong: 'el' },
  { id: 'fr', level: 'A1', wrong: 'le' },
  { id: 'ja', level: 'N5 (≈ A1)', wrong: 'あ' },
] as const;

for (const w of WORLDS) {
  test(`${w.id}: Journal, place, Trip, Library, lesson, feedback sheet, stamp moment, Settings`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await onboard(page, { packs: [{ id: w.id, role: 'study', level: w.level }] });
    await pickMinutes(page, 2);
    await page.getByTestId('ticket-ride').getByText(/step/).waitFor();
    await page.waitForTimeout(300);
    await page.screenshot({ path: out(`${w.id}-journal`) });
    await tab(page, 'Trip');
    await page.getByTestId('trip-stage').waitFor();
    await page.screenshot({ path: out(`${w.id}-trip`) });
    await tab(page, 'Library');
    await page.getByTestId('library').waitFor();
    await page.screenshot({ path: out(`${w.id}-library`) });
    await tab(page, 'Journal');
    await page.getByTestId('ticket-city').click();
    await page.getByTestId('place-ride').getByText(/step/).waitFor();
    await page.waitForTimeout(300);
    await page.screenshot({ path: out(`${w.id}-place`) });
    await page.getByTestId('place-go').click();
    await page.getByTestId('lesson').waitFor();
    await toFirstRecall(page);
    await page.screenshot({ path: out(`${w.id}-lesson`) });
    // a wrong answer → the amber "not quite" sheet
    await typeAnswer(page, w.wrong); // typed input (ADR-0059: cards start blank)
    await page.getByRole('button', { name: "Not sure — check" }).click();
    await page.getByTestId('feedback').waitFor();
    await page.screenshot({ path: out(`${w.id}-lesson-feedback`) });
    await page.getByRole('button', { name: 'Next' }).click();
    await runSession(page, w.id);
    await page.getByTestId('stamp').waitFor();
    await page.waitForTimeout(700);
    await page.screenshot({ path: out(`${w.id}-stamp`) });
    await closeStamp(page);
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
  await openMeRows(page);
  await page.waitForTimeout(300);
  await page.screenshot({ path: out('me'), fullPage: true });
  await page.goto('./#/about');
  await page.getByTestId('credits').waitFor();
  await page.screenshot({ path: out('about') });
  await page.goto('./#/settings/ai');
  await page.waitForTimeout(300);
  await page.screenshot({ path: out('ai-settings'), fullPage: true });
});
