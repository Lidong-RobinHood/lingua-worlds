// Learner check round 6 (S3, 9 Dec 2026) on the smallest phone screen, 320 × 568 (iPhone SE 1st gen):
// N2 — the stamp moment of a repeat visit ("Back in …") and the first lesson's finish open at the top of the page with
// their heading visible (they opened about 48 px scrolled); N3 — the accent-letter bar fits in even rows without scrolling (ADR-0090).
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

test('N2: the first lesson end (the stamp moment, ADR-0089) opens at the top with its heading visible (320 × 568)', async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto('./');
  await page.getByTestId('start-board').click();
  await page.getByTestId('pack-es').click();
  await page.getByTestId('start-level-new').click();
  await page.getByTestId('start-go').click();
  await passOpener(page);
  await runSession(page, 'es');
  await expect(page.getByTestId('stamp-moment')).toBeVisible();
  await expect.poll(() => atTop(page, 'stamp-moment')).toEqual({ scrollY: 0, heading: true });
  await page.waitForTimeout(700);
  expect(await atTop(page, 'stamp-moment')).toEqual({ scrollY: 0, heading: true });
  await expect(page.getByTestId('stamp-next')).toBeInViewport();
});

/** The accent bar's rows: keys per row (by their top edge), widths and heights, and whether it scrolls sideways. */
const accentRows = (page: Page) =>
  page.getByTestId('accent-bar').evaluate((el) => {
    const keys = Array.from(el.querySelectorAll<HTMLElement>('.accent-key')).map((k) => k.getBoundingClientRect());
    const rows = new Map<number, number>();
    for (const r of keys) rows.set(Math.round(r.top), (rows.get(Math.round(r.top)) ?? 0) + 1);
    return { overflow: el.scrollWidth > el.clientWidth + 1, perRow: [...rows.values()], minH: Math.min(...keys.map((r) => r.height)), widths: new Set(keys.map((r) => Math.round(r.width))).size };
  });

// ADR-0090 (item 17): the accent letters never scroll sideways; rows are even (no lone key) and every key is 44 px tall.
for (const lang of ['fr', 'es'] as const) {
  test(`N3: the ${lang} accent bar fits without scrolling, in even rows (320 × 568)`, async ({ page }) => {
    test.setTimeout(180_000);
    await onboard(page, { packs: [{ id: lang, role: 'study', level: lang === 'fr' ? 'A1' : 'B2' }] }); // ES B2: grammar first; "New to it" starts on the ADR-0088 word on-ramp (meanings, no accent bar)
    await page.goto(`./#/session/new?lang=${lang}&minutes=5&context=home`);
    await toFirstRecall(page);
    await ensureTyping(page); // ADR-0047 addendum 4: a card with pieces opens with them; the accent bar is the keyboard's
    await expect(page.getByTestId('accent-bar')).toBeVisible();
    const m = await accentRows(page);
    expect(m.overflow).toBe(false);
    expect(Math.max(...m.perRow) - Math.min(...m.perRow), `rows ${m.perRow.join('+')}`).toBeLessThanOrEqual(1);
    expect(m.minH).toBeGreaterThanOrEqual(44);
    expect(m.widths).toBe(1);
  });
}

test.describe('360 px', () => {
  test.use({ viewport: { width: 360, height: 740 } });
  test('the es accent bar is one row of equal keys at 360 px', async ({ page }) => {
    test.setTimeout(180_000);
    // ES B2: grammar first — a beginner starts on the ADR-0088 word on-ramp (meanings in the app language, no accent bar)
    await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'B2' }] });
    await page.goto('./#/session/new?lang=es&minutes=5&context=home');
    await toFirstRecall(page);
    await ensureTyping(page);
    await expect(page.getByTestId('accent-bar')).toBeVisible();
    const m = await accentRows(page);
    expect(m).toMatchObject({ overflow: false, perRow: [9], widths: 1 });
    expect(m.minH).toBeGreaterThanOrEqual(44);
  });
});
