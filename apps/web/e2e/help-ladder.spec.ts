// Learner check S2-1 (UI_SPEC §3.3, ADR-0059 help ladder): on "Complete the sentence" the tip toggle, the opened tip
// and every word piece are visible without scrolling at 412 × 839 and stay reachable at 412 × 500 (keyboard open) —
// never under the sticky answer dock. "Not covered" = elementFromPoint at the element's centre returns it (or a child).
// ja, fr (accent row) and the ES proof. SHOTS=1 saves the three ladder steps to docs/screenshots/journey/.
import { expect, test, type Locator, type Page } from '@playwright/test';
import { onboard, pickPlace } from './helpers';
import { board, walkUntil } from './walk';

const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/journey'}/${name}.png` });
};

/** Inside the viewport and not covered by anything (the dock, the top bar): the hit test at its centre finds it. */
async function clear(el: Locator): Promise<{ inView: boolean; hit: boolean }> {
  return el.evaluate((node) => {
    const r = node.getBoundingClientRect();
    const h = node.ownerDocument.defaultView!.innerHeight;
    const w = node.ownerDocument.defaultView!.innerWidth;
    const hitEl = node.ownerDocument.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return { inView: r.top >= 0 && r.bottom <= h + 0.5 && r.left >= 0 && r.right <= w + 0.5, hit: !!hitEl && (hitEl === node || node.contains(hitEl)) };
  });
}

async function expectClear(el: Locator, what: string) {
  await expect(el, what).toBeVisible();
  await expect.poll(() => clear(el), { message: `${what}: on screen and not covered` }).toEqual({ inView: true, hit: true });
}

/** At 500 px the element may need a scroll (inside the card or the bank), but once scrolled to it is not covered. */
async function expectReachable(el: Locator, what: string) {
  await el.scrollIntoViewIfNeeded();
  await expectClear(el, what);
}

// ja starts as N2: the card these layout checks need has a tip and word pieces, and a lesson's picks are random. A
// beginner's ja lesson has one grammar point, and at N4 or N3 about 1 first lesson in 15 has no such card; at N2 all of
// 195 sampled first lessons had one (fr/es beginners: all sampled).
for (const lang of ['ja', 'fr', 'es']) {
  test(`help ladder is never hidden behind the answer dock (${lang})`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.setViewportSize({ width: 412, height: 839 });
    await onboard(page, { packs: [{ id: lang, role: 'study', level: lang === 'ja' ? 'N2 (≈ B1–B2)' : 'beginner' }] });
    await pickPlace(page, 'desk');
    await board(page, '15 min');
    const pre = page.getByTestId('pretest');
    await walkUntil(page, lang, 'en', async () => (await pre.isVisible()) && (await pre.getByTestId('show-pattern').isVisible()) && (await pre.getByTestId('type-instead').isVisible()));
    await page.waitForTimeout(300); // the help buttons settle (pieces need the tokens)
    // ADR-0047 addendum 4: the card opens with the pieces; go to the keyboard to walk the ladder from blank
    await pre.getByTestId('type-instead').click();

    // 1) blank: the tip toggle itself is on screen (fr/es: the accent row no longer makes the dock taller)
    await expectClear(pre.getByTestId('show-pattern'), 'tip toggle');
    await expectClear(pre.locator('.prompt-card .tl'), 'sentence');
    await shot(page, `ladder-${lang}-1-blank`);

    // 2) the tip opens above the dock
    await pre.getByTestId('show-pattern').click();
    const line = pre.getByTestId('pattern-line');
    await line.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await expectClear(line, 'tip text');
    await shot(page, `ladder-${lang}-2-tip`);

    // 3) pieces: the dock holds the bank and Check; every piece and the sentence are on screen and not covered
    await pre.getByTestId('use-pieces').click();
    await expect(pre.locator('#answer')).toHaveCount(0);
    const pieces = pre.getByTestId('pieces-bank').getByRole('button');
    const n = await pieces.count();
    expect(n).toBeGreaterThan(1);
    for (let k = 0; k < n; k++) await expectClear(pieces.nth(k), `piece ${k + 1}/${n}`);
    await expectClear(pre.getByTestId('pieces-check').getByRole('button', { name: 'Check', exact: true }), 'Check');
    await expectClear(pre.getByTestId('dont-know'), "I don't know");
    await shot(page, `ladder-${lang}-3-pieces`);
    // placing a piece keeps the rest reachable
    await pieces.first().click();
    await expectClear(pre.getByTestId('pieces-line').getByRole('button').first(), 'placed piece');

    // 4) a short screen (keyboard open): each piece, Check and the tip can still be reached and are not covered
    await page.setViewportSize({ width: 412, height: 500 });
    const left = pre.getByTestId('pieces-bank').getByRole('button');
    for (let k = 0; k < (await left.count()); k++) await expectReachable(left.nth(k), `piece ${k + 1} at 500 px`);
    await expectClear(pre.getByTestId('pieces-check').getByRole('button', { name: 'Check', exact: true }), 'Check at 500 px');
    // back to typing at 500 px: the tip and the toggle stay reachable above the dock
    await pre.getByTestId('type-instead').click();
    await expectReachable(pre.getByTestId('show-pattern'), 'tip toggle at 500 px');
    await expectReachable(line, 'tip text at 500 px');
    await expectClear(pre.locator('#answer'), 'answer field at 500 px');
  });
}

// Learner check round 6 N1: on a short screen (375 × 553, an iPhone SE in a Safari tab) the height-limited prompt card
// opens with the sentence and its gap in sight — the closed tip toggle never scrolls the card past it, also after "pieces".
test('short screen: the sentence is in sight when the card opens and after choosing pieces (es)', async ({ page }) => {
  test.setTimeout(300_000);
  await page.setViewportSize({ width: 375, height: 553 });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  await board(page, '15 min');
  const pre = page.getByTestId('pretest');
  await walkUntil(page, 'es', 'en', async () => (await pre.isVisible()) && (await pre.getByTestId('show-pattern').isVisible()) && (await pre.getByTestId('type-instead').isVisible()));
  await page.waitForTimeout(300);
  await pre.getByTestId('type-instead').click(); // ADR-0047 addendum 4: back to blank, then choose pieces again
  const sentenceInCard = () =>
    pre.locator('.prompt-card').evaluate((card) => {
      const tl = card.querySelector('.tl');
      if (!tl) return false;
      const c = card.getBoundingClientRect();
      const r = tl.getBoundingClientRect();
      return r.top >= c.top - 0.5 && r.top < c.bottom - 8;
    });
  await expect.poll(sentenceInCard, { message: 'sentence in sight when the card opens' }).toBe(true);
  await pre.getByTestId('use-pieces').click();
  await page.waitForTimeout(100);
  await expect.poll(sentenceInCard, { message: 'sentence in sight after choosing pieces' }).toBe(true);
});
