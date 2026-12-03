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

test('M2a §26.4 + §14: sure-but-wrong is re-asked; a second miss offers a hook; the re-test shows it', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.getByRole('button', { name: '5 min' }).click();
  await page.getByRole('button', { name: /Start/ }).click();
  let target: string | undefined;
  let rescued = false;
  let sawHook = false;
  for (let guard = 0; guard < 120 && !sawHook; guard++) {
    if (await page.getByRole('heading', { name: 'Nice work' }).isVisible()) break;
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
      await page.getByLabel('Type this line').fill((await echo.getAttribute('data-text')) ?? '');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      continue;
    }
    const recall = page.getByTestId('recall');
    if (await recall.isVisible()) {
      const unit = ((await recall.getAttribute('data-context')) ?? '').split('#')[0]!;
      if (rescued && unit === target) {
        await expect(page.getByTestId('hook')).toContainText('my own hook');
        sawHook = true;
        break;
      }
      target ??= unit;
      await page.getByLabel('Your answer').fill('zzz');
      await page.getByRole('button', { name: 'Check · sure' }).click();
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
});
