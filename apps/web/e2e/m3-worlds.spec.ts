// TEST_PLAN §7 for the M3 worlds: E13 world switch ja → fr → es (data-world changes, aria-live announcement, the
// language's reading type), root attributes before first paint (UI_SPEC §4.1), E12-style axe sweep of Home,
// Session, Progress and Settings in every world (light and dark), and the ES proof: Lola, an ES session end to end and
// the mosaic on Progress. The ADR-0048 colour themes are gone (owner decision 9 Dec 2026): no theme stylesheet loads.
import { expect, test, type Page } from '@playwright/test';
import { endLesson, onboard, pickPlace, runSession, startSession, switchLang, trackForeignRequests, openMeRows } from './helpers';
import { axe } from './aiHelpers';

/** Stylesheets of the removed ADR-0048 world themes (Vite named the CSS file after the theme). */
const themeSheets = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
      .map((l) => (l as HTMLLinkElement).href)
      .filter((h) => /(sakura|cafe|azulejo)/.test(h)),
  );
/** The reading type on the root (UI_SPEC §6; from the pack's journey data). */
const readingSize = (page: Page) => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--fs-reading').trim());

/** The world (mascot, album) and the reading type follow the language; since ADR-0056 the colours are the journey
 * palette and the mascot shows only where it stands alone (welcome, empty shelves, About). */
async function expectWorld(page: Page, world: string) {
  await expect(page.locator('html')).toHaveAttribute('data-world', world);
  await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);
  await expect(page.locator('html')).toHaveAttribute('data-shell', 'journey');
  await expect(page.locator('html')).not.toHaveAttribute('data-transition', /./);
}

// no service worker here, so blocking the app bundle below really keeps the app code from running
test.describe(() => {
  test.use({ serviceWorkers: 'block' });
  test('E13: world switch ja → fr → es — data-world, aria-live, reading type, no theme CSS; pre-paint attributes', async ({ page }) => {
    const foreign = trackForeignRequests(page);
    await onboard(page, {
      packs: [
        { id: 'ja', role: 'study', level: 'N5 (≈ A1)' },
        { id: 'fr', role: 'study', level: 'A1' },
        { id: 'es', role: 'study', level: 'beginner' },
      ],
    });
    await expectWorld(page, 'ja');
    // the first world after onboarding arrives silently; only a switch is announced (ADR-0048 addendum 2)
    await expect(page.getByTestId('world-live')).toHaveText('');
    await expect.poll(() => readingSize(page)).toBe('1.2rem');
    await expect(page.getByTestId('guide')).toBeVisible();

    await switchLang(page, 'fr');
    await expectWorld(page, 'fr');
    await expect(page.getByTestId('world-live')).toHaveText('français – world loaded');
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--font-text'))).toContain('serif');

    await switchLang(page, 'es');
    await expectWorld(page, 'es');
    await expect(page.getByTestId('world-live')).toHaveText('español – world loaded');
    await expect.poll(() => readingSize(page)).toBe('1.15rem');
    expect(await themeSheets(page)).toEqual([]);
    // ADR-0056: the browser chrome takes the page colour of the language's day train
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#faeedb');

    // one coherent look (ADR-0048 addendum): Settings keeps the language's world
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByTestId('appearance').waitFor();
    await expect(page.locator('html')).toHaveAttribute('data-world', 'es');
    // learner check round 6 (N7): an app-language switch empties the status line (no earlier world, no earlier language)
    await page.getByRole('group', { name: 'App language' }).getByRole('button', { name: 'Deutsch', exact: true }).click();
    await expect(page.getByRole('group', { name: 'Sprache der App' })).toBeVisible();
    await expect(page.getByTestId('world-live')).toHaveText('');
    await page.getByRole('group', { name: 'Sprache der App' }).getByRole('button', { name: 'English', exact: true }).click();
    await expect(page.getByRole('group', { name: 'App language' })).toBeVisible();
    await expect(page.getByTestId('world-live')).toHaveText('');
    await page.getByRole('button', { name: 'Back', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-world', 'es');

    // UI_SPEC §4.1: after a restart the attributes are set before the app code runs (app bundle blocked here)
    // the last world is stored after the switch settles; wait for it before the restart (seen under full-suite load)
    await expect.poll(() => page.evaluate(() => (JSON.parse(localStorage.getItem('lingua-worlds:world') ?? '{}') as { world?: string }).world)).toBe('es');
    await page.route(/\/assets\/index-[^/]+\.js$/, (r) => r.abort());
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-world', 'es');
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', /./);
    // the reading type comes back before the first paint with the stored journey skin
    expect(await page.evaluate(() => document.documentElement.style.getPropertyValue('--fs-reading'))).toBe('1.15rem');
    await expect(page.locator('html')).toHaveAttribute('data-mode', /^(light|dark)$/);
    await expect(page.locator('html')).toHaveAttribute('data-motion', /^(full|reduced)$/);
    await expect(page.locator('html')).toHaveAttribute('data-contrast', /^(normal|high)$/);
    await expect(page.locator('html')).toHaveAttribute('data-shell', 'journey');
    expect(await page.evaluate(() => document.documentElement.style.backgroundColor)).toBe('rgb(250, 238, 219)');
    await page.unroute(/\/assets\/index-[^/]+\.js$/);
    expect(foreign).toEqual([]);
  });
});

test('E13 (reduced motion): the switch is instant and still announced; Settings offers only sounds; old stored looks are ignored', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await onboard(page, {
    packs: [
      { id: 'fr', role: 'study', level: 'A1' },
      { id: 'es', role: 'study', level: 'beginner' },
    ],
  });
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await expectWorld(page, 'fr');
  const t0 = Date.now();
  await page.getByTestId('lang-switch').click();
  await page.getByTestId('lang-es').click();
  await expectWorld(page, 'es');
  expect(Date.now() - t0).toBeLessThan(1500);
  await expect(page.getByTestId('world-live')).toHaveText('español – world loaded');

  // ADR-0048 addendum: no world pin, light/dark, contrast, motion or mascot choices — only sound effects, and (ADR-0085)
  // day / night / auto
  await page.getByRole('button', { name: 'Settings' }).click();
  const ap = page.getByTestId('appearance');
  await expect(ap.getByRole('group')).toHaveCount(2);
  await expect(ap.getByRole('group', { name: 'Day or night' })).toBeVisible();
  await expect(ap.getByRole('group', { name: 'Sound effects' })).toBeVisible();
  for (const gone of ['World', 'Light or dark', 'Contrast', 'Motion', 'Mascot']) await expect(page.getByRole('group', { name: gone, exact: true })).toHaveCount(0);
  // preferences stored by an older version (pinned world, forced dark, mascot off) are ignored; sounds are kept
  await page.evaluate(() => localStorage.setItem('lingua-worlds:appearance', JSON.stringify({ world: 'ja-sakura', mode: 'dark', contrast: 'high', motion: 'full', mascot: 'off', sfx: 'on' })));
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto('./#/');
  await page.reload();
  await expectWorld(page, 'es');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'normal');
  await page.goto('./#/settings');
  await expect(page.getByTestId('appearance').getByRole('button', { name: 'On', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

// the world follows the language (ADR-0048 addendum: no pinned or plain world)
const WORLDS = [
  { name: '日本語', world: 'ja', lang: 'ja' },
  { name: 'français', world: 'fr', lang: 'fr' },
  { name: 'español', world: 'es', lang: 'es' },
] as const;

async function sweep(page: Page, w: (typeof WORLDS)[number], mode: string) {
  const where = `${w.world} ${mode}`;
  const routes: [string, () => Promise<void>][] = [
    ['#/', () => page.getByTestId('journal').waitFor()],
    [`#/session/new?lang=${w.lang}&minutes=2&context=home`, () => page.locator('main button').first().waitFor()],
    ['#/progress', async () => { await openMeRows(page); await page.getByTestId(`progress-${w.lang}`).getByTestId('mastery').waitFor(); }],
    ['#/settings', () => page.getByTestId('appearance').waitFor()],
  ];
  for (const [r, ready] of routes) {
    await page.goto(`./${r}`);
    await ready();
    await expect(page.locator('html'), where).toHaveAttribute('data-world', w.world);
    await expect(page.locator('html'), where).toHaveAttribute('data-mode', mode);
    await expect(page.locator('html')).not.toHaveAttribute('data-transition', /./);
    await axe(page);
    await page.keyboard.press('Tab');
    // a lesson card puts the focus on its main button (the last control): one more Tab wraps to the first control
    if (await page.evaluate(() => document.activeElement === document.body)) await page.keyboard.press('Tab');
    const outline = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      return el ? getComputedStyle(el).outlineStyle : 'none';
    });
    expect(outline, `${r} ${where}`).not.toBe('none');
    if (r.includes('/session/')) await endLesson(page);
  }
}

test('E12 per world: axe on Home, Session, Progress and Settings in every world, light and dark; focus visible', async ({ page }) => {
  test.setTimeout(240_000);
  await onboard(page, {
    packs: [
      { id: 'ja', role: 'study', level: 'N5 (≈ A1)' },
      { id: 'fr', role: 'study', level: 'A1' },
      { id: 'es', role: 'study', level: 'beginner' },
    ],
  });
  for (const w of WORLDS) {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('./#/');
    await switchLang(page, w.lang);
    await expect(page.locator('html')).toHaveAttribute('data-world', w.world);
    for (const mode of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: mode });
      await sweep(page, w, mode);
    }
  }
  // high contrast (OS preference) in one pack world: AAA tokens from modes.css
  await page.emulateMedia({ colorScheme: 'dark', contrast: 'more' });
  await page.goto('./#/progress');
  await openMeRows(page);
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high');
  await axe(page);
});

test('ES proof: Lola, an ES session end to end, the mosaic on Progress', async ({ page }) => {
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await expectWorld(page, 'es');
  await expect(page.getByTestId('guide')).toContainText('Carmen');
  await axe(page);

  await pickPlace(page, 'desk');
  await startSession(page);
  await expect(page.locator('html')).toHaveAttribute('data-world', 'es');
  const r = await runSession(page, 'es');
  expect(r.items).toBeGreaterThan(0);
  // ADR-0056: the session ends on the stamp moment (no mascot in the lesson or at its end)
  await expect(page.getByTestId('stamp-moment')).toBeVisible();
  await expect(page.getByTestId('mascot')).toHaveCount(0);
  await expect(page.locator('html')).toHaveAttribute('data-world', 'es');
  await axe(page);

  await page.goto('./#/progress');

  await openMeRows(page);
  const album = page.getByTestId('progress-es').getByTestId('metaphor');
  await expect(album).toHaveAttribute('data-metaphor', 'mosaic');
  await expect(album.locator('.metaphor-slot svg')).toHaveCount(12);
  await expect(album.getByTestId('metaphor-count')).toHaveText('0 of 12 collected');
  await expect(page.locator('main')).toHaveAttribute('data-skin', 'progress');
  await axe(page);
  expect(foreign).toEqual([]);
});

test('one coherent look: same shapes, outlines, shadows and heading type in every language; illustrated empty state', async ({ page }) => {
  await onboard(page, {
    packs: [
      { id: 'ja', role: 'study', level: 'N5 (≈ A1)' },
      { id: 'fr', role: 'study', level: 'A1' },
      { id: 'es', role: 'study', level: 'beginner' },
    ],
  });
  const look = () =>
    page.evaluate(() => {
      const card = document.querySelector('main .j-ticket') as HTMLElement;
      const btn = document.querySelector('main .j-cta') as HTMLElement;
      const h1 = document.querySelector('main h1') as HTMLElement;
      const c = getComputedStyle(card);
      const b = getComputedStyle(btn);
      // shadow geometry only (colours follow the world)
      const geo = (s: string) => s.replace(/rgba?\([^)]*\)|#[0-9a-f]+|color\([^)]*\)/gi, '').trim();
      return { radius: c.borderRadius, border: c.borderWidth, shadow: geo(c.boxShadow), btnRadius: b.borderRadius, btnShadow: geo(b.boxShadow), heading: getComputedStyle(h1).fontFamily };
    });
  const seen = [];
  for (const world of ['ja', 'fr', 'es'] as const) {
    await switchLang(page, world);
    await expect(page.locator('html')).toHaveAttribute('data-world', world);
    await expect(page.locator('html')).not.toHaveAttribute('data-transition', /./);
    await page.getByTestId('ticket').waitFor();
    seen.push(await look());
  }
  expect(seen[1]).toEqual(seen[0]);
  expect(seen[2]).toEqual(seen[0]);
  // an empty shelf shows the world's mascot on its island with the message in a bubble
  await page.goto('./#/culture/es');
  await expect(page.getByTestId('shelf-empty')).toBeVisible();
  await expect(page.locator('.empty-state').getByTestId('mascot')).toHaveAttribute('data-expr', 'thinking');
  await axe(page);
});
