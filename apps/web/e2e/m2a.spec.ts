// TEST_PLAN §7 for M2a: the §9 immersion floor in the app (voice-first opener with bundled clips) + axe.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { correctAnswer, dump, onboard, startSession, switchLang, tab, typeAnswer, answerListen, echoInput, openMeRows } from './helpers';

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}

test('M2a floor: a JA session opens voice-first (Listen, text hidden until answered or asked)', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'N2 (≈ B1–B2)' }] });
  await startSession(page, 5);
  const opener = page.getByTestId('floor-opener');
  await opener.waitFor();
  await expect(opener.getByTestId('floor-listen')).toBeVisible();
  await expect(opener.locator('[lang="ja-JP"]')).toHaveCount(0);
  await axe(page);
  // ADR-0072: with question data the opener is "listen, then answer" — the text comes with the result
  if ((await opener.getAttribute('data-asks')) === '1') await answerListen(page, { stay: true });
  else await opener.getByRole('button', { name: 'Show text' }).click();
  await expect(opener.locator('[lang="ja-JP"]').first()).toBeVisible();
  await axe(page);
});

test('E5 + §26.4: sure-but-wrong is re-asked; a second miss offers a hook; own hook stored; re-test 3–5 items later shows it', async ({ page }) => {
  test.setTimeout(120_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  // 15 min: a short lesson may have no room for a re-ask 3 items later and drops it (§9.4, REASK_MAX_PER_SESSION)
  await startSession(page, 15);
  let target: string | undefined;
  let rescued = false;
  let sawHook = false;
  let between = 0;
  let clipped = false;
  for (let guard = 0; guard < 120 && !sawHook; guard++) {
    if (await answerListen(page)) continue; // ADR-0072 listening cards
    if (await page.getByTestId('stamp-moment').isVisible()) break;
    if (await page.getByTestId('pretest').isVisible()) {
      await page.getByRole('button', { name: "I don't know" }).click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
      continue;
    }
    if ((await page.getByTestId('rescue').isVisible()) && rescued) {
      await page.getByRole('button', { name: 'Not now' }).click();
      continue;
    }
    let clicked = false;
    for (const name of ['Got it', 'Continue', 'Next']) {
      const b = page.getByRole('button', { name, exact: true });
      if ((await b.isVisible()) && !(await page.getByTestId('rescue').isVisible())) {
        await b.click();
        clicked = true;
        break;
      }
    }
    if (clicked) {
      await page.waitForTimeout(150);
      continue;
    }
    const notice = page.getByTestId('notice');
    if ((await notice.isVisible()) && (await notice.locator('button.seg').count()) > 0) {
      await notice.locator('button.seg').first().click();
      continue;
    }
    const echo = page.getByTestId('floor-echo');
    if (await echo.isVisible()) {
      await (await echoInput(page)).fill((await echo.getAttribute('data-text')) ?? '');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      if (rescued) between++;
      continue;
    }
    const recall = page.getByTestId('recall');
    if (await recall.isVisible()) {
      const unit = ((await recall.getAttribute('data-context')) ?? '').split('#')[0]!;
      if (rescued && unit === target) {
        await expect(page.getByTestId('hook')).toContainText('my own hook');
        sawHook = true;
        if (between < 3) {
          // the re-test never goes past the natural/culture tail (§9.4): then the natural moment comes next
          await typeAnswer(page, await correctAnswer(page, 'es'));
          await page.getByRole('button', { name: 'Check', exact: true }).click();
          await page.getByRole('button', { name: 'Next', exact: true }).click();
          await page.getByTestId('floor-natural').waitFor({ timeout: 5000 });
          clipped = true;
        }
        break;
      }
      if (rescued) {
        // items between the save and the re-test: answered right so no new re-asks are inserted
        between++;
        await typeAnswer(page, await correctAnswer(page, 'es'));
        await page.getByRole('button', { name: 'Check', exact: true }).click();
        await page.getByRole('button', { name: 'Next', exact: true }).waitFor();
        continue;
      }
      target ??= unit;
      await typeAnswer(page, 'zzz');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await page.getByRole('button', { name: 'Next', exact: true }).waitFor();
      if (!rescued && (await page.getByTestId('rescue').isVisible())) {
        target = unit;
        await axe(page);
        await page.getByRole('button', { name: 'My own hook' }).click();
        await page.getByLabel('Anything that helps you remember it').fill('my own hook');
        await page.getByRole('button', { name: 'Save hook' }).click();
        await expect(page.getByText('Hook saved.', { exact: false })).toBeVisible();
        rescued = true;
      }
      continue;
    }
    await page.waitForTimeout(100);
  }
  expect(rescued).toBe(true);
  expect(sawHook).toBe(true);
  expect(between).toBeGreaterThanOrEqual(clipped ? 0 : 3);
  expect(between).toBeLessThanOrEqual(5);
  const hooks = (await dump(page, 'lingua-worlds:lang-es', 'mnemonics')) as { unitId: string; text: string; status: string }[];
  expect(hooks).toEqual([expect.objectContaining({ unitId: target, text: 'my own hook', status: 'mine' })]);
});

test('E19 (M2a): owner profile → "Check my level" → JA answered correctly and sure → θ_written above the seed, no cards, new JA grammar next', async ({ page }) => {
  await onboard(page, {
    extraLangs: [{ name: 'French', level: 'B1' }],
    packs: [
      { id: 'ja', role: 'study', level: 'N2 (≈ B1–B2)' },
      { id: 'fr', role: 'study', level: 'B1' },
    ],
    placement: true,
  });
  await page.getByTestId('placement').waitFor();
  await axe(page);
  for (let k = 0; k < 14; k++) {
    await page.locator('[data-testid="placement"], [data-testid="placement-result"]').first().waitFor();
    if (await page.getByTestId('placement-result').isVisible()) break;
    const card = page.getByTestId('placement');
    const ctx = await card.getAttribute('data-context');
    await page.getByLabel('Your answer').fill(await correctAnswer(page, 'ja', 'placement'));
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await page.waitForFunction((c) => document.querySelector('[data-testid="placement"]')?.getAttribute('data-context') !== c || !!document.querySelector('[data-testid="placement-result"]'), ctx);
  }
  await page.getByTestId('placement-result').waitFor();
  await axe(page);
  await expect(page.getByTestId('placement-result')).toContainText('was ');
  const events = (await dump(page, 'lingua-worlds:lang-ja', 'reviewLog')) as { kind: string }[];
  expect(events.length).toBeGreaterThan(0);
  expect(events.every((e) => e.kind === 'probe')).toBe(true);
  expect(await dump(page, 'lingua-worlds:lang-ja', 'cards')).toEqual([]);
  // FR placement follows; skip it
  await page.getByRole('button', { name: 'Next language' }).click();
  await page.getByRole('button', { name: 'Skip' }).click();
  await page.getByTestId('journal').waitFor();
});

test('Progress v1 (M2a): owner profile ja + fr → rulers with level ticks, "≈ N2 (B1–B2)" for JA reading, counters at 0, axe clean', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'N2 (≈ B1–B2)' }, { id: 'fr', role: 'study', level: 'B1' }, { id: 'es', role: 'trial' }] });
  await tab(page, 'Me');
  await openMeRows(page);
  const ja = page.getByTestId('progress-ja');
  await ja.getByTestId('mastery').waitFor();
  await expect(ja.getByRole('img', { name: 'Reading: ≈ N2 (B1–B2)' })).toBeVisible();
  await expect(ja.getByTestId('ruler')).toHaveCount(5);
  await expect(ja.getByText('Mastered: 0')).toBeVisible();
  // Me shows the current language only (ADR-0048 addendum 2); the other study language after a switch
  await expect(page.getByTestId('progress-fr')).toHaveCount(0);
  await switchLang(page, 'fr');
  await openMeRows(page);
  await expect(page.getByTestId('progress-fr').getByTestId('mastery')).toBeVisible();
  await expect(page.getByTestId('progress-ja')).toHaveCount(0);
  await expect(page.getByTestId('progress-es')).toHaveCount(0); // trial packs stay out (ADR-0029)
  await axe(page);
});
