// ADR-0107 (owner 23 Dec 2026: "the trip looks from design different than others"): the five tabs are one design. Every
// tab is opened DIRECTLY by its address in a fresh page load, never through another tab (the bug was a stylesheet that
// only another tab happened to load). Measured, not looked at: the same poster card (ink line, corners, surface, side
// margins) on Trip, Practice, Library and Me; the Journal's ticket and cards wear the same ink line and corners; every tab
// has exactly one framed 3D piece (the rail map, the Trip's islands, the deck, the shelf, the town); the same title; the Trip and Me pictures inside their cards; the Trip's Board the same button as the Journal's and above the
// tab bar on a small phone; no sideways scrolling at 320 px in German; axe on the Trip by day and by night. ES is the
// proof pack (golden rule 2). Soft checks: one run lists every difference.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers';
import { seedLearned } from './seedMet';

const PHONE = { width: 390, height: 844 };
test.use({ serviceWorkers: 'block', viewport: PHONE });

const TABS = ['journal', 'trip', 'practice', 'library', 'me'] as const;
type TabName = (typeof TABS)[number];
const CARD_TABS = ['trip', 'practice', 'library', 'me'] as const;
const MODES = ['light', 'dark'] as const;

const route = (tab: TabName, lang: string) => ({ journal: '#/', trip: `#/learn/${lang}`, practice: '#/practice', library: `#/library/${lang}`, me: '#/progress' })[tab];
/** What must be on screen before a tab is measured. */
const READY: Record<TabName, string[]> = {
  journal: ['[data-testid="ticket"]', '[data-testid="start"], [data-testid="resume"]', '[data-testid="rail"]'],
  trip: ['[data-testid="trip-card"]', '[data-testid="trip-stage"]', '[data-testid="path-continue"]'],
  practice: ['[data-testid="revise"]', '[data-testid="practice-more"]'],
  library: ['[data-testid="shelf"]', '[data-testid="shelf-say"]'],
  me: ['[data-testid="me-hero"]', '[data-testid="town"]'],
};

/** A fresh load of the tab's own address: nothing another tab loaded is left over. */
async function openDirect(page: Page, tab: TabName, lang: string) {
  await page.goto('about:blank');
  await page.goto(`./${route(tab, lang)}`);
  for (const sel of READY[tab]) await expect(page.locator(sel).first()).toBeVisible({ timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  await page.waitForTimeout(300);
}

async function setMode(page: Page, mode: (typeof MODES)[number]) {
  await page.emulateMedia({ colorScheme: mode, reducedMotion: 'reduce' });
  await expect(page.locator('html')).toHaveAttribute('data-mode', mode);
  await page.waitForTimeout(250);
}

/** The first visible poster card of the screen; null when the tab has none. Practice's card is the Revise deck's top card
 *  (revise.css draws it in the poster look under its own class, so the answer can turn over in 3D); its side edges are those
 *  of the whole stack, top card plus the cards under it. */
const card = (page: Page) =>
  page.evaluate(() => {
    const el = Array.from(document.querySelectorAll<HTMLElement>('main .poster-card, main .rv-deck > .ask-card')).find((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden');
    if (!el) return null;
    const c = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    const sides = ['Top', 'Right', 'Bottom', 'Left'] as const;
    return {
      border: sides.map((s) => `${c[`border${s}Width`]} ${c[`border${s}Style`]}`).join(', '),
      radius: [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].join(' '),
      surface: c.backgroundColor,
      // the deck: the outer box of the top card and the cards under it
      ...((boxes) => ({ left: Math.min(...boxes.map((b) => b.left)), right: document.documentElement.clientWidth - Math.max(...boxes.map((b) => b.right)) }))([r, ...Array.from(el.parentElement!.querySelectorAll(':scope > .rv-under'), (u) => u.getBoundingClientRect())]),
    };
  });

/** The one 3D piece of each tab (ADR-0107 addendum). */
const PIECE: Record<TabName, string> = {
  journal: '[data-testid="rail"]',
  trip: '[data-testid="trip-stage"]',
  practice: '[data-testid="revise"] [data-depth="3d"], [data-testid="revise"][data-depth="3d"]',
  library: '[data-testid="shelf"][data-depth="3d"]',
  me: '[data-testid="town"]',
};

/** The frame around an element: the element itself, the deck's top card, or the card holding it. */
const frames = (page: Page, selector: string) =>
  page.evaluate((sel) => {
    const shown = (e: Element) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';
    const sides = ['Top', 'Right', 'Bottom', 'Left'] as const;
    const read = (el: Element) => {
      const c = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return {
        border: sides.map((s) => `${c[`border${s}Width`]} ${c[`border${s}Style`]}`).join(', '),
        colour: Array.from(new Set(sides.map((s) => c[`border${s}Color`]))).join(' '),
        radius: [c.borderTopLeftRadius, c.borderTopRightRadius, c.borderBottomRightRadius, c.borderBottomLeftRadius].join(' '),
        left: r.left,
        right: document.documentElement.clientWidth - r.right,
      };
    };
    const framed = (e: Element) => sides.every((s) => parseFloat(getComputedStyle(e)[`border${s}Width`]) > 0 && getComputedStyle(e)[`border${s}Style`] !== 'none');
    return Array.from(document.querySelectorAll(sel))
      .filter(shown)
      .map((el) => {
        let f: Element | null = framed(el) ? el : el.querySelector(':scope > .ask-card');
        for (let p = el.parentElement; !f && p && p.tagName !== 'MAIN'; p = p.parentElement) if (framed(p)) f = p;
        const out = read(f ?? el);
        // the deck: the outer box of the top card and the cards under it
        for (const u of Array.from(el.querySelectorAll(':scope > .rv-under'), (x) => x.getBoundingClientRect())) {
          out.left = Math.min(out.left, u.left);
          out.right = Math.min(out.right, document.documentElement.clientWidth - u.right);
        }
        return out;
      });
  }, selector);
type Frame = Awaited<ReturnType<typeof frames>>[number];

/** Every 3D piece on screen, whichever tab it belongs to (a piece inside another counts once). */
const pieceCount = (page: Page) =>
  page.evaluate((sel) => {
    const all = Array.from(document.querySelectorAll(sel)).filter((e) => e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden');
    return all.filter((e) => !all.some((o) => o !== e && o.contains(e))).length;
  }, [...Object.values(PIECE), '[data-depth="3d"]'].join(', '));

/** The title and whatever draws a line under it. */
const title = (page: Page) =>
  page.evaluate(() => {
    const h = document.querySelector<HTMLElement>('main h1')!;
    const head = h.closest<HTMLElement>('[data-testid="hub-head"]') ?? h;
    const lines: string[] = [];
    for (let el: HTMLElement = h; ; el = el.parentElement!) {
      for (const pseudo of [null, '::after']) {
        const c = getComputedStyle(el, pseudo);
        if (pseudo && c.content === 'none') continue;
        if (parseFloat(c.borderBottomWidth) > 0 && c.borderBottomStyle !== 'none') lines.push(`${el.className || el.tagName}${pseudo ?? ''} border-bottom ${c.borderBottomWidth}`);
      }
      if (el === head) break;
    }
    const r = h.getBoundingClientRect();
    return { size: getComputedStyle(h).fontSize, left: r.left, top: r.top + window.scrollY, lines };
  });

/** Where a picture sits against its card and the screen; `card` is null when it is in none. */
const picture = (page: Page, id: string) =>
  page.getByTestId(id).evaluate((el) => {
    const box = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { left: Math.round(r.left), top: Math.round(r.top), right: Math.round(r.right), bottom: Math.round(r.bottom) };
    };
    const c = el.closest('.poster-card');
    return { pic: box(el), card: c ? box(c) : null, screen: document.documentElement.clientWidth };
  });

const button = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const c = getComputedStyle(el);
    return { height: Math.round(el.getBoundingClientRect().height), radius: c.borderTopLeftRadius, colour: c.backgroundColor, text: c.color, shadow: c.boxShadow };
  });

const BOARD = '[data-testid="start"], [data-testid="resume"]';

for (const lang of ['es', 'fr', 'ja']) {
  test(`${lang}: the five tabs, each opened by its own address, are one design (day and night)`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
    await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
    await seedLearned(page, lang, 12);

    const cards: Record<string, NonNullable<Awaited<ReturnType<typeof card>>>> = {};
    const titles: Record<string, Awaited<ReturnType<typeof title>>> = {};
    const boards: Record<string, Awaited<ReturnType<typeof button>>> = {};
    const pieces: Record<string, Frame> = {};
    const journal: Record<string, Frame[]> = {};
    for (const tab of TABS) {
      await setMode(page, 'light');
      await openDirect(page, tab, lang);
      for (const mode of MODES) {
        await setMode(page, mode);
        const key = `${tab} ${mode}`;
        const own = await frames(page, PIECE[tab]);
        expect.soft(own.length, `${key}: its 3D piece is on screen`).toBe(1);
        expect.soft(await pieceCount(page), `${key}: exactly one 3D piece`).toBe(1);
        if (own[0]) pieces[key] = own[0];
        if (tab === 'journal') {
          // the ticket first, then every other card of the Journal
          journal[mode] = [...(await frames(page, '[data-testid="ticket"]')), ...(await frames(page, '.j-journal :is(.card, .j-card, .j-guide, .j-chapter-card, .j-page, .j-kiosk.corner-kiosk)'))];
          boards[key] = await button(page, BOARD);
          continue;
        }
        const c = await card(page);
        expect.soft(c, `${key}: a visible .poster-card`).not.toBeNull();
        if (c) cards[key] = c;
        if (tab === 'trip') boards[key] = await button(page, '[data-testid="path-continue"]');
      }
      await setMode(page, 'light');
      if (tab !== 'journal') titles[tab] = await title(page);
      if (tab === 'trip' || tab === 'me') {
        const id = tab === 'trip' ? 'trip-stage' : 'town';
        const p = await picture(page, id);
        const at = `${tab}: picture ${JSON.stringify(p.pic)} in card ${JSON.stringify(p.card)}, screen ${p.screen}`;
        expect.soft(p.card, `${at}: it has a card`).not.toBeNull();
        if (p.card) {
          expect.soft(p.pic.left >= p.card.left && p.pic.right <= p.card.right && p.pic.top >= p.card.top && p.pic.bottom <= p.card.bottom, `${at}: fully inside`).toBe(true);
        }
        expect.soft(p.pic.left > 0 && p.pic.right < p.screen, `${at}: clear of the screen edges`).toBe(true);
      }
    }

    // a. one card: ink line, corners, surface, side margins
    for (const mode of MODES) {
      const base = cards[`practice ${mode}`] ?? cards[`me ${mode}`];
      for (const tab of CARD_TABS) {
        const c = cards[`${tab} ${mode}`];
        if (!c || !base) continue;
        expect.soft(c.border, `${tab} ${mode}: card border`).toBe(Array(4).fill('2px solid').join(', '));
        expect.soft(c.radius, `${tab} ${mode}: card corners`).toBe(base.radius);
        expect.soft(c.surface, `${tab} ${mode}: card surface`).toBe(base.surface);
        expect.soft(Math.abs(c.left - base.left), `${tab} ${mode}: left margin ${c.left} against ${base.left}`).toBeLessThanOrEqual(1);
        expect.soft(Math.abs(c.right - base.right), `${tab} ${mode}: right margin ${c.right} against ${base.right}`).toBeLessThanOrEqual(1);
      }
      // the 3D pieces: one frame on all five tabs
      const first = pieces[`me ${mode}`];
      for (const tab of TABS) {
        const f = pieces[`${tab} ${mode}`];
        if (!f || !first || !base) continue;
        const at = `${tab} ${mode} 3D piece`;
        expect.soft(f.border, `${at}: outline`).toBe(Array(4).fill('2px solid').join(', '));
        expect.soft(f.colour, `${at}: outline colour`).toBe(first.colour);
        expect.soft(f.radius, `${at}: corners`).toBe(first.radius);
        expect.soft(Math.abs(f.left - base.left), `${at}: left margin ${f.left} against ${base.left}`).toBeLessThanOrEqual(1);
        expect.soft(Math.abs(f.right - base.right), `${at}: right margin ${f.right} against ${base.right}`).toBeLessThanOrEqual(1);
        expect.soft(Math.abs(f.left - 16), `${at}: 16 px from the left, is ${f.left}`).toBeLessThanOrEqual(1);
      }
      // the Journal's ticket and cards: the same outline, corners and side edges
      for (const [i, f] of (journal[mode] ?? []).entries()) {
        const at = `journal ${mode} ${i === 0 ? 'ticket' : `card ${i}`}`;
        if (!first || !base) continue;
        expect.soft(f.border, `${at}: outline`).toBe(Array(4).fill('2px solid').join(', '));
        expect.soft(f.colour, `${at}: outline colour`).toBe(first.colour);
        expect.soft(f.radius, `${at}: corners`).toBe(first.radius);
        expect.soft(Math.abs(f.left - base.left), `${at}: left ${f.left} against ${base.left}`).toBeLessThanOrEqual(1);
        expect.soft(Math.abs(f.right - base.right), `${at}: right ${f.right} against ${base.right}`).toBeLessThanOrEqual(1);
      }
    }

    // b. one title, no rule under it
    for (const tab of CARD_TABS) {
      const t = titles[tab]!;
      const base = titles.practice!;
      expect.soft(t.size, `${tab}: title size`).toBe(base.size);
      expect.soft(Math.abs(t.left - base.left), `${tab}: title left ${t.left} against ${base.left}`).toBeLessThanOrEqual(2);
      expect.soft(Math.abs(t.top - base.top), `${tab}: title top ${t.top} against ${base.top}`).toBeLessThanOrEqual(2);
      expect.soft(t.lines, `${tab}: no line under the title`).toEqual([]);
    }

    // d. one Board button
    for (const mode of MODES) expect.soft(boards[`trip ${mode}`], `trip ${mode}: Board is the Journal's Board`).toEqual(boards[`journal ${mode}`]);
    for (const size of [{ width: 390, height: 664 }, { width: 360, height: 640 }]) {
      await page.setViewportSize(size);
      await openDirect(page, 'trip', lang);
      const fit = await page.getByTestId('path-continue').evaluate((el) => {
        const r = el.getBoundingClientRect();
        return { top: Math.round(r.top), bottom: Math.round(r.bottom), tabbar: Math.round(document.querySelector('[data-testid="tabbar"]')!.getBoundingClientRect().top), scrolled: window.scrollY };
      });
      const at = `Board at ${size.width}x${size.height}: ${JSON.stringify(fit)}`;
      expect.soft(fit.scrolled, at).toBe(0);
      expect.soft(fit.top, at).toBeGreaterThanOrEqual(0);
      expect.soft(fit.bottom, at).toBeLessThanOrEqual(fit.tabbar);
    }
  });
}

test('es: axe finds nothing serious on the Trip, by day and by night', async ({ page }) => {
  test.setTimeout(90_000);
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await seedLearned(page, 'es', 12);
  await openDirect(page, 'trip', 'es');
  for (const mode of MODES) {
    await setMode(page, mode);
    const r = await new AxeBuilder({ page }).analyze();
    expect.soft(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${mode} ${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  }
});

test.describe('German phone, 320 px', () => {
  test.use({ locale: 'de-DE', viewport: { width: 320, height: 640 } });

  test('es: no tab scrolls sideways', async ({ page }) => {
    test.setTimeout(120_000);
    await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
    await seedLearned(page, 'es', 12);
    for (const tab of TABS) {
      await openDirect(page, tab, 'es');
      await expect(page.locator('html')).toHaveAttribute('lang', /^de/);
      const wide = await page.evaluate(() => Math.max(document.documentElement.scrollWidth, document.body.scrollWidth, document.querySelector('main')!.scrollWidth));
      expect.soft(wide, `${tab}: page width at 320 px`).toBeLessThanOrEqual(320);
    }
  });
});
