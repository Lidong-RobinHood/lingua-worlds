// TEST_PLAN §7 for the M3 worlds: E13 world switch ja → fr → es (data-world changes, aria-live announcement, only the
// active world's CSS loaded), root attributes before first paint (UI_SPEC §4.1), E12-style axe sweep of Home,
// Session, Progress and Settings in every world (light and dark), and the ES proof: es-azulejo with Lola, an ES
// session end to end and the mosaic on Progress.
import { expect, test, type Page } from '@playwright/test';
import { endLesson, onboard, runSession, trackForeignRequests, pickPlace } from './helpers';
import { axe } from './aiHelpers';

/** Theme stylesheets attached to the page (Vite names the CSS file after the theme). */
const themeSheets = (page: Page) =>
  page.evaluate(() =>
    Array.from(document.querySelectorAll('link[rel="stylesheet"]'))
      .map((l) => (l as HTMLLinkElement).href)
      .flatMap((h) => /(ja-sakura|fr-cafe|es-azulejo)/.exec(h)?.[1] ?? [])
      .sort(),
  );

async function expectWorld(page: Page, world: string, theme: string, mascot: string) {
  await expect(page.locator('html')).toHaveAttribute('data-world', world);
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
  await expect(page.locator('html')).not.toHaveAttribute('data-transition', /./);
  await expect(page.getByTestId('mascot').first()).toHaveAttribute('data-mascot', mascot);
}

// no service worker here, so blocking the app bundle below really keeps the app code from running
test.describe(() => {
  test.use({ serviceWorkers: 'block' });
  test('E13: world switch ja → fr → es — data-world, aria-live, only the active world CSS; pre-paint attributes', async ({ page }) => {
    const foreign = trackForeignRequests(page);
    await onboard(page, {
      packs: [
        { id: 'ja', role: 'study', level: 'N5 (≈ A1)' },
        { id: 'fr', role: 'study', level: 'A1' },
        { id: 'es', role: 'study', level: 'beginner' },
      ],
    });
    const langs = page.getByRole('group', { name: 'Language' });
    await expectWorld(page, 'ja', 'ja-sakura', 'kitsu-tan');
    await expect(page.getByTestId('world-live')).toHaveText('日本語 – world loaded');
    expect(await themeSheets(page)).toEqual(['ja-sakura']);
    await expect(page.getByTestId('mascot-line')).toBeVisible();

    await langs.getByRole('button', { name: 'français' }).click();
    await expectWorld(page, 'fr', 'fr-cafe', 'pigeon');
    await expect(page.getByTestId('world-live')).toHaveText('français – world loaded');
    expect(await themeSheets(page)).toEqual(['fr-cafe', 'ja-sakura']);

    await langs.getByRole('button', { name: 'español' }).click();
    await expectWorld(page, 'es', 'es-azulejo', 'lola');
    await expect(page.getByTestId('world-live')).toHaveText('español – world loaded');
    expect(await themeSheets(page)).toEqual(['es-azulejo', 'fr-cafe', 'ja-sakura']);
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#1d4e9e');

    // one coherent look (ADR-0048 addendum): Settings keeps the language's world
    await page.getByRole('button', { name: 'Settings' }).click();
    await page.getByTestId('appearance').waitFor();
    await expect(page.locator('html')).toHaveAttribute('data-world', 'es');
    await page.getByRole('button', { name: /Back/ }).click();
    await expect(page.locator('html')).toHaveAttribute('data-world', 'es');

    // UI_SPEC §4.1: after a restart the attributes are set before the app code runs (app bundle blocked here)
    // the last world is stored after the switch settles; wait for it before the restart (seen under full-suite load)
    await expect.poll(() => page.evaluate(() => (JSON.parse(localStorage.getItem('lingua-worlds:world') ?? '{}') as { world?: string }).world)).toBe('es');
    await page.route(/\/assets\/index-[^/]+\.js$/, (r) => r.abort());
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-world', 'es');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'es-azulejo');
    await expect(page.locator('html')).toHaveAttribute('data-mode', /^(light|dark)$/);
    await expect(page.locator('html')).toHaveAttribute('data-motion', /^(full|reduced)$/);
    await expect(page.locator('html')).toHaveAttribute('data-contrast', /^(normal|high)$/);
    expect(await page.evaluate(() => document.documentElement.style.backgroundColor)).toBe('rgb(245, 248, 252)');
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
  await expectWorld(page, 'fr', 'fr-cafe', 'pigeon');
  const t0 = Date.now();
  await page.getByRole('group', { name: 'Language' }).getByRole('button', { name: 'español' }).click();
  await expectWorld(page, 'es', 'es-azulejo', 'lola');
  expect(Date.now() - t0).toBeLessThan(1500);
  await expect(page.getByTestId('world-live')).toHaveText('español – world loaded');

  // ADR-0048 addendum: no world pin, light/dark, contrast, motion or mascot choices — only sound effects
  await page.getByRole('button', { name: 'Settings' }).click();
  const ap = page.getByTestId('appearance');
  await expect(ap.getByRole('group')).toHaveCount(1);
  await expect(ap.getByRole('group', { name: 'Sounds' })).toBeVisible();
  for (const gone of ['World', 'Light or dark', 'Contrast', 'Motion', 'Mascot']) await expect(page.getByRole('group', { name: gone, exact: true })).toHaveCount(0);
  // preferences stored by an older version (pinned world, forced dark, mascot off) are ignored; sounds are kept
  await page.evaluate(() => localStorage.setItem('lingua-worlds:appearance', JSON.stringify({ world: 'ja-sakura', mode: 'dark', contrast: 'high', motion: 'full', mascot: 'off', sfx: 'on' })));
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' });
  await page.goto('./#/');
  await page.reload();
  await expectWorld(page, 'es', 'es-azulejo', 'lola');
  await expect(page.locator('html')).toHaveAttribute('data-mode', 'light');
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced');
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'normal');
  await page.goto('./#/settings');
  await expect(page.getByTestId('appearance').getByRole('button', { name: 'On', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

// the world follows the language (ADR-0048 addendum: no pinned or plain world)
const WORLDS = [
  { name: '日本語', world: 'ja', theme: 'ja-sakura', lang: 'ja' },
  { name: 'français', world: 'fr', theme: 'fr-cafe', lang: 'fr' },
  { name: 'español', world: 'es', theme: 'es-azulejo', lang: 'es' },
] as const;

async function sweep(page: Page, w: (typeof WORLDS)[number], mode: string) {
  const where = `${w.world} ${mode}`;
  const routes: [string, () => Promise<void>][] = [
    ['#/', () => page.getByRole('heading', { name: 'Hello!' }).waitFor()],
    [`#/session/new?lang=${w.lang}&minutes=2&context=home`, () => page.locator('main button').first().waitFor()],
    ['#/progress', () => page.getByTestId(`progress-${w.lang}`).getByTestId('mastery').waitFor()],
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
    await page.getByRole('group', { name: 'Language' }).getByRole('button', { name: w.name, exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-world', w.world);
    for (const mode of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: mode });
      await sweep(page, w, mode);
    }
  }
  // high contrast (OS preference) in one pack world: AAA tokens from modes.css
  await page.emulateMedia({ colorScheme: 'dark', contrast: 'more' });
  await page.goto('./#/progress');
  await expect(page.locator('html')).toHaveAttribute('data-contrast', 'high');
  await axe(page);
});

test('ES proof: es-azulejo with Lola, an ES session end to end, the mosaic on Progress', async ({ page }) => {
  const foreign = trackForeignRequests(page);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await expectWorld(page, 'es', 'es-azulejo', 'lola');
  await expect(page.getByTestId('mascot-line')).toHaveAttribute('data-event', 'greet');
  await expect(page.locator('main')).toHaveAttribute('data-skin', 'home');
  await axe(page);

  await pickPlace(page, 'desk');
  await page.getByRole('button', { name: /Start/ }).click();
  await expect(page.locator('html')).toHaveAttribute('data-world', 'es');
  const r = await runSession(page, 'es');
  expect(r.items).toBeGreaterThan(0);
  // ADR-0048 addendum: Lola celebrates the first win and gives a gentle pose on "almost" (never a shake)
  expect(r.reactions[0]).toBe('celebrate');
  expect(r.reactions).toContain('react-retry');
  await expect(page.getByRole('heading', { name: 'Nice work' })).toBeVisible();
  await expect(page.getByTestId('mascot-line')).toHaveAttribute('data-event', 'sessionEnd');
  await expect(page.locator('html')).toHaveAttribute('data-world', 'es');
  await axe(page);

  await page.goto('./#/progress');
  const album = page.getByTestId('progress-es').getByTestId('metaphor');
  await expect(album).toHaveAttribute('data-metaphor', 'mosaic');
  await expect(album.locator('.metaphor-slot svg')).toHaveCount(12);
  await expect(album.getByTestId('metaphor-count')).toHaveText('0 of 12 collected');
  await expect(page.locator('main')).toHaveAttribute('data-skin', 'progress');
  await axe(page);
  expect(foreign).toEqual([]);
});

test('one coherent cartoon look: same shapes, outlines, shadows and heading type in every world; illustrated empty state', async ({ page }) => {
  await onboard(page, {
    packs: [
      { id: 'ja', role: 'study', level: 'N5 (≈ A1)' },
      { id: 'fr', role: 'study', level: 'A1' },
      { id: 'es', role: 'study', level: 'beginner' },
    ],
  });
  const langs = page.getByRole('group', { name: 'Language' });
  const look = () =>
    page.evaluate(() => {
      const card = document.querySelector('main .card') as HTMLElement;
      const btn = document.querySelector('main .btn-primary') as HTMLElement;
      const h1 = document.querySelector('main h1') as HTMLElement;
      const c = getComputedStyle(card);
      const b = getComputedStyle(btn);
      // shadow geometry only (colours follow the world)
      const geo = (s: string) => s.replace(/rgba?\([^)]*\)|#[0-9a-f]+|color\([^)]*\)/gi, '').trim();
      return { radius: c.borderRadius, border: c.borderWidth, shadow: geo(c.boxShadow), btnRadius: b.borderRadius, btnShadow: geo(b.boxShadow), heading: getComputedStyle(h1).fontFamily };
    });
  const seen = [];
  for (const [name, world] of [['日本語', 'ja'], ['français', 'fr'], ['español', 'es']] as const) {
    await langs.getByRole('button', { name, exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-world', world);
    await expect(page.locator('html')).not.toHaveAttribute('data-transition', /./);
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
