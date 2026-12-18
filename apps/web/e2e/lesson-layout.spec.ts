// Learner check S5 (UI_SPEC §3.3): the main button of a lesson screen is always on screen — Next after a miss with a
// memory hook, Check under word pieces, and both question and Check with a short viewport (keyboard open). ES pack.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { correctAnswer, ensureTyping, onboard, pickMinutes, pickPlace, startSession, answerListen, echoInput } from './helpers';

const LANG = 'es';

/** Fully inside the viewport, without any scrolling by the test (Playwright's own click would scroll it in). */
async function onScreen(page: Page, el: Locator, what: string): Promise<void> {
  await expect(el, what).toBeVisible();
  await expect
    .poll(
      async () => {
        const b = await el.boundingBox();
        const v = page.viewportSize()!;
        return !!b && b.y >= 0 && b.y + b.height <= v.height + 0.5 && b.x >= 0 && b.x + b.width <= v.width + 0.5;
      },
      { message: `${what} is inside the viewport` },
    )
    .toBe(true);
}

/** Walks through floor cards, pretests, intros and notice items until a recall card shows. */
async function toRecall(page: Page): Promise<void> {
  for (let guard = 0; guard < 120; guard++) {
    if (await answerListen(page)) continue; // ADR-0072 listening cards
    if (await page.getByTestId('recall').isVisible()) return;
    if (await page.getByTestId('stamp-moment').isVisible()) throw new Error('lesson ended');
    if (await page.getByTestId('pretest').isVisible()) {
      await page.getByRole('button', { name: "I don't know" }).click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
      continue;
    }
    const notice = page.getByTestId('notice');
    if (await notice.isVisible()) {
      if (await notice.getByRole('button', { name: 'Next', exact: true }).isVisible()) await notice.getByRole('button', { name: 'Next', exact: true }).click();
      else if ((await notice.locator('button.seg').count()) > 0) await notice.locator('button.seg').first().click();
      await page.waitForTimeout(100);
      continue;
    }
    const echo = page.getByTestId('floor-echo');
    if (await echo.isVisible()) {
      await (await echoInput(page)).fill((await echo.getAttribute('data-text')) ?? '');
      await onScreen(page, page.getByRole('button', { name: 'Check', exact: true }), 'echo Check');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      continue;
    }
    for (const name of ['Got it', 'Continue', 'Next']) {
      const b = page.getByRole('button', { name, exact: true });
      if (await b.isVisible()) {
        // every big button of the lesson (new-item card, floor cards, notice) is reachable without scrolling
        await onScreen(page, b, name);
        await b.click();
        break;
      }
    }
    await page.waitForTimeout(100);
  }
  throw new Error('no recall card reached');
}

async function start(page: Page, minutes: `${number} min`) {
  await onboard(page, { packs: [{ id: LANG, role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  await pickMinutes(page, minutes);
  await startSession(page);
}

test('after Check on a miss with a memory hook, Next is on screen and the panel content scrolls', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 412, height: 700 });
  await start(page, '15 min');
  let withHook = 0;
  for (let k = 0; k < 14 && withHook === 0; k++) {
    await toRecall(page);
    await ensureTyping(page);
    await page.getByLabel('Your answer').fill('zzz');
    await page.getByRole('button', { name: "Check — I'm not sure" }).click();
    const fb = page.getByTestId('feedback');
    await fb.waitFor();
    if (await page.getByTestId('rescue').isVisible()) await page.getByRole('button', { name: 'Not now' }).click();
    const next = fb.getByRole('button', { name: 'Next', exact: true });
    // every miss: the verdict and Next are on screen, pinned to the bottom edge; nothing was scrolled by the test
    await onScreen(page, next, 'Next');
    await onScreen(page, fb.locator('.fb-head'), 'verdict');
    await expect.poll(async () => fb.evaluate((el) => Math.round(window.innerHeight - el.getBoundingClientRect().bottom))).toBe(0);
    if (await fb.getByTestId('hook-notes').count()) {
      withHook++;
      // the hook is reachable by scrolling the panel's content; Next does not move
      const before = (await next.boundingBox())!.y;
      await fb.getByTestId('hook-notes').scrollIntoViewIfNeeded();
      await onScreen(page, next, 'Next after scrolling the panel');
      expect(Math.abs((await next.boundingBox())!.y - before)).toBeLessThanOrEqual(1);
    }
    await next.click();
    await fb.waitFor({ state: 'detached' });
  }
  expect(withHook).toBeGreaterThan(0);
});

test('with word pieces, Check is on screen', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 412, height: 640 });
  await start(page, '15 min');
  for (let guard = 0; guard < 14; guard++) {
    if (await answerListen(page)) continue; // ADR-0072 listening cards
    await toRecall(page);
    await page.locator('#answer, [data-testid="type-instead"]').first().waitFor();
    if (await page.getByTestId('type-instead').isVisible()) {
      // ADR-0047 addendum 4: a card with pieces opens with them
      const check = page.getByTestId('pieces-check').getByRole('button', { name: 'Check', exact: true });
      await onScreen(page, check, 'Check with pieces');
      // also after a few pieces are placed
      await page.getByTestId('pieces-bank').getByRole('button').first().click();
      await onScreen(page, check, 'Check with a piece placed');
      await expect(check).toBeEnabled();
      // no letter fragments: only words or hyphen/apostrophe parts (ADR-0047 addendum 3); on the beginner on-ramp a
      // one-word answer is offered as a whole word among other words (ADR-0088)
      const answer = (await correctAnswer(page, LANG)).trim();
      if (!/[\s'’-]/.test(answer)) {
        const labels = (await page.getByTestId('pieces-bank').getByRole('button').allTextContents()).map((x) => x.trim());
        const placed = (await page.locator('.piece-placed').allTextContents()).map((x) => x.trim());
        expect([...labels, ...placed]).toContain(answer);
      }
      return;
    }
    await page.getByLabel('Your answer').fill(await correctAnswer(page, LANG));
    await page.getByRole('button', { name: 'Check', exact: true }).click();
    await page.getByTestId('feedback').waitFor();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
  throw new Error('no item with pieces');
});

test('viewport height 500 (keyboard open): question, answer field and Check stay on screen', async ({ page }) => {
  test.setTimeout(240_000);
  await start(page, '5 min');
  await page.setViewportSize({ width: 412, height: 500 });
  await toRecall(page);
  await ensureTyping(page);
  const question = page.getByTestId('recall').locator('.prompt-card');
  const check = page.getByRole('button', { name: 'Check', exact: true });
  await page.getByLabel('Your answer').fill('zzz');
  await onScreen(page, question, 'question');
  await onScreen(page, page.locator('#answer'), 'answer field');
  await onScreen(page, check, 'Check');
  // scrolling the page does not take the question or the Check button away
  // mouse.wheel is not supported in mobile WebKit (CI iPhone profile): scroll every scrollable box directly instead
  await page.evaluate(() => {
    window.scrollBy(0, 600);
    for (const el of Array.from(document.querySelectorAll<HTMLElement>('*'))) if (el.scrollHeight > el.clientHeight + 1) el.scrollTop += 600;
  });
  await page.waitForTimeout(200);
  await onScreen(page, question, 'question after scrolling');
  await onScreen(page, check, 'Check after scrolling');
  expect((await question.boundingBox())!.y + (await question.boundingBox())!.height).toBeLessThanOrEqual((await page.locator('#answer').boundingBox())!.y);
  await check.click();
  const fb = page.getByTestId('feedback');
  await fb.waitFor();
  if (await page.getByTestId('rescue').isVisible()) await page.getByRole('button', { name: 'Not now' }).click();
  await onScreen(page, fb.getByRole('button', { name: 'Next', exact: true }), 'Next');
  await onScreen(page, fb.locator('.fb-head'), 'verdict');
});

// Learner check S3: "Keyboard: Enter = Check …" is noise on a phone. A touch-only device (no hover, coarse pointer —
// the Pixel/iPhone profiles) does not show it; a device with a mouse or keyboard does (the providers' input-kind adapter).
test('the keyboard hint is hidden on a touch-only device and shown with a mouse/keyboard', async ({ page, browser }) => {
  test.setTimeout(240_000);
  await start(page, '5 min');
  await toRecall(page);
  await ensureTyping(page);
  await expect(page.locator('html')).toHaveAttribute('data-input', 'touch');
  await expect(page.locator('.keys-tip[data-keys]')).toBeHidden();
  const desk = await browser.newContext({ viewport: { width: 1024, height: 800 }, hasTouch: false, isMobile: false, baseURL: test.info().project.use.baseURL });
  const p2 = await desk.newPage();
  await start(p2, '5 min');
  await toRecall(p2);
  await ensureTyping(p2);
  await expect(p2.locator('html')).toHaveAttribute('data-input', 'fine');
  await expect(p2.locator('.keys-tip[data-keys]')).toBeVisible();
  await desk.close();
});
