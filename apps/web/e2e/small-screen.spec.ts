// Learner check round 6 (S3, 9 Dec 2026) on the smallest phone screen, 320 × 568 (iPhone SE 1st gen):
// N2 — the stamp moment of a repeat visit ("Back in …") and the first lesson's finish open at the top of the page with
// their heading visible (they opened about 48 px scrolled); N3 — the one-row accent-letter bar shows that it scrolls.
// ES is the proof pack (golden rule 2); FR checks the longer accent bar.
import { expect, test, type Page } from '@playwright/test';
import { ensureTyping, onboard, runSession, toFirstRecall, passOpener } from './helpers';

test.use({ viewport: { width: 320, height: 568 } });

/** The page is at the top and the screen's first heading is inside the viewport. */
const atTop = (page: Page, testId: string) =>
  page.getByTestId(testId).evaluate((root) => {
    const h = root.querySelector('h1, h2') as HTMLElement | null;
    const r = h?.getBoundingClientRect();
    const win = root.ownerDocument.defaultView!;
    return { scrollY: Math.round(win.scrollY), heading: !!r && r.top >= 0 && r.bottom <= win.innerHeight };
  });

test('N2: the stamp moment of a repeat visit opens at the top with "Back in …" visible (320 × 568)', async ({ page }) => {
  test.setTimeout(240_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  for (const visit of [1, 2]) {
    await page.goto('./#/session/new?lang=es&minutes=2&context=home');
    await runSession(page, 'es');
    await expect(page.getByTestId('stamp-moment')).toBeVisible();
    if (visit === 2) await expect(page.getByTestId('stamp-moment').getByRole('heading', { level: 1 })).toContainText(/Back in/i);
    await expect.poll(() => atTop(page, 'stamp-moment'), { message: `visit ${visit}` }).toEqual({ scrollY: 0, heading: true });
    // it stays there (a late focus or entry animation must not scroll it afterwards)
    await page.waitForTimeout(700);
    expect(await atTop(page, 'stamp-moment')).toEqual({ scrollY: 0, heading: true });
    await page.getByTestId('stamp-close').click();
    await page.getByTestId('journal').waitFor();
  }
});

test('N2: the first lesson finish opens at the top with its heading visible (320 × 568)', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('./');
  await page.getByRole('button', { name: 'Let’s start' }).click();
  await page.getByTestId('pack-es').locator('button.choice').click();
  await page.getByRole('button', { name: 'Continue' }).click();
  await page.getByTestId('level-es').getByRole('button', { name: 'Just starting', exact: true }).click();
  await page.getByRole('button', { name: /Start my first lesson/ }).click();
  await passOpener(page);
  await runSession(page, 'es');
  await expect(page.getByTestId('session-finish')).toBeVisible();
  await expect.poll(() => atTop(page, 'session-finish')).toEqual({ scrollY: 0, heading: true });
  await page.waitForTimeout(700);
  expect(await atTop(page, 'session-finish')).toEqual({ scrollY: 0, heading: true });
  await expect(page.getByTestId('finish-done')).toBeInViewport();
});

for (const lang of ['fr', 'es'] as const) {
  test(`N3: the ${lang} accent bar shows that it scrolls, without growing taller (320 × 568)`, async ({ page }) => {
    test.setTimeout(180_000);
    await onboard(page, { packs: [{ id: lang, role: 'study', level: lang === 'fr' ? 'A1' : 'beginner' }] });
    await page.goto(`./#/session/new?lang=${lang}&minutes=5&context=home`);
    await toFirstRecall(page);
    await ensureTyping(page); // ADR-0047 addendum 4: a card with pieces opens with them; the accent bar is the keyboard's
    const bar = page.getByTestId('accent-bar');
    await expect(bar).toBeVisible();
    const m = await bar.evaluate((el) => ({ overflow: el.scrollWidth > el.clientWidth + 1, height: el.getBoundingClientRect().height, hint: el.getAttribute('data-more') }));
    expect(m.overflow, 'the bar is wider than the screen at 320 px').toBe(true);
    // the hint: a faded edge on the side with more keys (data-more says which), never a second row
    expect(m.hint).toBe('end');
    expect(m.height).toBeLessThanOrEqual(56);
    await bar.evaluate((el) => el.scrollTo({ left: el.scrollWidth }));
    await expect(bar).toHaveAttribute('data-more', 'start');
  });
}
