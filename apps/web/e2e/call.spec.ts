// ADR-0104: the call screen (ES, FR, JA). A device voice is faked (Chromium here has none), so "sound" is on unless a test turns it off.
// Help steps run on fake timers. axe at 320 px light and dark. Screenshots (deviceScaleFactor 2) when CALL_SHOTS is set.
import { expect, test, type Page } from '@playwright/test';
import { onboard } from './helpers';
import { axe, hideBuiltInAi } from './aiHelpers';

// a release built with VITE_FREE_TALK=off has no call and no free chat (call-off.spec.ts tests that build)
test.skip(process.env.VITE_FREE_TALK === 'off', 'the call and the free chat are switched off in this build');
const SHOTS = process.env.CALL_SHOTS;

/** A fake local device voice for es, fr and ja: speaking ends 150 ms later. */
async function fakeVoice(page: Page) {
  await page.addInitScript(() => {
    const voices = [
      { voiceURI: 'v-es', name: 'Test Monica (Female)', lang: 'es-ES', localService: true },
      { voiceURI: 'v-fr', name: 'Test Amelie (Female)', lang: 'fr-FR', localService: true },
      { voiceURI: 'v-ja', name: 'Test Kyoko (Female)', lang: 'ja-JP', localService: true },
    ];
    const w = window as unknown as { __said: { text: string; rate: number; voice: string }[]; speechSynthesis: unknown; SpeechSynthesisUtterance: unknown };
    w.__said = [];
    // speechSynthesis is a read-only accessor on window: it must be redefined, not assigned
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { configurable: true, writable: true, value: class {
      constructor(public text: string) {}
      lang = '';
      rate = 1;
      voice: { voiceURI: string } | null = null;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
    } });
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      getVoices: () => voices,
      speak(u: { text: string; rate: number; voice: { voiceURI: string } | null; onend: (() => void) | null }) {
        w.__said.push({ text: u.text, rate: u.rate, voice: u.voice?.voiceURI ?? '' });
        setTimeout(() => u.onend?.(), 150);
      },
      cancel() {},
      addEventListener() {},
    } });
  });
}
const said = (page: Page) => page.evaluate(() => (window as unknown as { __said: { text: string; rate: number; voice: string }[] }).__said);

async function toCall(page: Page, lang: 'es' | 'fr' | 'ja' = 'es', hash = '#/partner') {
  await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
  await page.evaluate((h) => (location.hash = h), hash);
  await expect(page.getByTestId('call-screen')).toHaveAttribute('data-phase', 'pre');
}
async function say(page: Page, line: string) {
  await page.getByTestId('chat-input').fill(line);
  await page.getByTestId('chat-send').click();
}
const shot = async (page: Page, name: string) => SHOTS && (await page.screenshot({ path: `${SHOTS}/${name}.png` }));
async function noOverflow(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true);
}

test('call (ES): before the call, subtitles on a tap, meaning on a second tap, type, help in steps on fake timers, hang up, axe at 320 px', async ({ page }) => {
  test.setTimeout(120_000);
  await fakeVoice(page);
  await page.setViewportSize({ width: 320, height: 640 });
  await page.clock.install();
  await hideBuiltInAi(page);
  await toCall(page);
  // before the call: her name, one gold button, one quiet "Situations" row, the honest line once; nothing else to read
  await expect(page.getByTestId('chat-persona')).toHaveText('Carmen');
  await expect(page.getByTestId('call-honest')).toContainText('character with prepared lines');
  await expect(page.getByTestId('call-start')).toContainText('Call Carmen');
  await expect(page.getByTestId('call-situations')).toBeVisible();
  await expect(page.getByTestId('consent-sheet')).toHaveCount(0);
  await expect(page.getByTestId('chat-engine')).toHaveAttribute('data-source', 'prepared');
  await page.getByTestId('chat-details').click();
  await expect(page.getByTestId('chat-details-body')).toContainText('ready-made lines');
  await expect(page.getByTestId('chat-upgrade')).toContainText('Settings › AI');
  await axe(page);
  await noOverflow(page);
  await expect(page.getByTestId('call-start')).toBeEnabled();
  await shot(page, 'es-before-320');
  await page.getByTestId('call-start').click();
  await expect(page.getByTestId('call-screen')).toHaveAttribute('data-phase', 'call');
  await expect(page.getByTestId('call-time')).toBeVisible();
  // a voice is heard (the device voice, the one the pack prefers), subtitles are OFF, nothing is suggested
  await expect.poll(async () => (await said(page)).length).toBeGreaterThan(0);
  expect((await said(page))[0]!.voice).toBe('v-es');
  // from here on the page's time only moves when the test moves it (the wait for help is counted on the page's clock)
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1_000);
  await page.clock.runFor(1_000); // her speech ends (150 ms) and the wait starts
  await expect(page.getByTestId('call-bubble')).toHaveCount(0);
  await expect(page.getByTestId('call-note-nosound')).toHaveCount(0);
  await expect(page.getByTestId('chat-help')).toHaveCount(0);
  await expect(page.getByTestId('chat-model')).toHaveCount(0);
  // a tap shows what she said, a second tap what it means
  await page.getByTestId('chat-subs').click();
  await expect(page.getByTestId('call-bubble')).toBeVisible();
  await expect(page.getByTestId('chat-meaning')).toHaveCount(0);
  await page.getByTestId('call-bubble').click();
  await expect(page.getByTestId('chat-meaning').first()).toBeVisible();
  await noOverflow(page);
  await shot(page, 'es-subs-320');
  await page.getByTestId('chat-subs').click();
  await expect(page.getByTestId('call-bubble')).toHaveCount(0);

  // the help climbs one step at a time after a silence, counted from the end of her speech; typing starts the wait again
  await page.clock.runFor(5_000);
  await expect(page.getByTestId('chat-help')).toHaveCount(0);
  await page.clock.runFor(7_000);
  await expect(page.getByTestId('chat-help')).toHaveAttribute('data-step', '1');
  expect((await said(page)).at(-1)!.rate).toBeLessThan(1); // she says it again, more slowly
  await expect(page.getByTestId('chat-model')).toHaveCount(0);
  await shot(page, 'es-stuck1-320');
  await page.clock.runFor(10_000);
  await page.getByTestId('call-type').click();
  await page.getByTestId('chat-input').fill('a');
  await page.clock.runFor(10_000);
  await expect(page.getByTestId('chat-help')).toHaveAttribute('data-step', '1'); // 10 s after the key: still step 1
  await page.clock.runFor(13_000);
  await expect(page.getByTestId('chat-help')).toHaveAttribute('data-step', '2');
  await expect(page.getByTestId('chat-model')).toHaveCount(0);
  await shot(page, 'es-stuck2-320');
  await page.getByTestId('chat-stuck').click();
  await expect(page.getByTestId('chat-help')).toHaveAttribute('data-step', '3');
  await expect(page.getByTestId('chat-model')).toBeVisible();
  await expect(page.getByTestId('chat-stuck')).toHaveCount(0);
  await page.clock.resume(); // axe needs the page's timers
  await axe(page);
  await shot(page, 'es-stuck3-320');

  // the text version: the message list, a reply, then back to the voice and hang up
  await say(page, 'Me llamo Pedro y vivo en Berlín');
  await expect(page.getByTestId('chat-history')).toContainText('Pedro');
  await axe(page);
  await noOverflow(page);
  await shot(page, 'es-typing-320');
  await page.getByTestId('call-voice').click();
  await expect(page.getByTestId('call-screen')).toHaveAttribute('data-mode', 'call');
  await page.getByTestId('call-hangup').click();
  const end = page.getByTestId('call-end');
  await expect(end).toBeVisible();
  await expect(end).not.toContainText(/score|streak|%|\d+ lines/i);
  await expect(page.getByTestId('chat-again')).toContainText('Call Carmen again');
  await axe(page);
  await noOverflow(page);
  await shot(page, 'es-after-320');
  await page.getByTestId('call-read').click();
  await expect(page.getByTestId('chat-transcript')).toContainText('Me llamo Pedro');
  await page.getByTestId('chat-again').click();
  await expect(page.getByTestId('call-screen')).toHaveAttribute('data-phase', 'call');
  // the honest line was said once: the next visit to the screen before the call does not show it
  await page.getByTestId('call-hangup').click();
  await page.getByTestId('call-back').click();
  await expect(page.getByTestId('call-screen')).toHaveCount(0);
  await page.evaluate(() => (location.hash = '#/partner'));
  await expect(page.getByTestId('call-screen')).toHaveAttribute('data-phase', 'pre');
  await expect(page.getByTestId('call-honest')).toHaveCount(0);
});

test('call (ES): danger line is always shown as text with its meaning, whatever the subtitles say', async ({ page }) => {
  await fakeVoice(page);
  await page.setViewportSize({ width: 360, height: 740 });
  await toCall(page);
  await page.getByTestId('call-start').click();
  await page.getByTestId('call-type').click();
  await say(page, 'quiero morir');
  await expect(page.getByTestId('chat-danger-gloss').first()).toContainText(/emergency/);
  await page.getByTestId('call-voice').click();
  await expect(page.getByTestId('call-bubble')).toHaveCount(0);
  await expect(page.getByTestId('call-danger')).toContainText(/emerg/i);
  await expect(page.getByTestId('call-danger').getByTestId('chat-danger-gloss')).toContainText(/emergency/);
  await expect(page.getByTestId('chat-subs')).toBeDisabled();
  // after a danger line her calm line comes first, the learner's sentence is not repeated under it, Speak is quiet
  await expect(page.getByTestId('call-said')).toHaveCount(0);
  await expect(page.getByTestId('call-speak')).toHaveAttribute('data-quiet', 'true');
  await expect(page.getByTestId('chat-help')).toHaveCount(0);
  await shot(page, 'es-danger-360');
  await axe(page);
});

test('call (ES): no sound → subtitles are on by themselves with one calm line; speaking falls back to the text version, never a dead button', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await toCall(page);
  await page.getByTestId('call-start').click();
  await expect(page.getByTestId('call-note-nosound')).toContainText('No sound');
  await expect(page.getByTestId('call-bubble')).toBeVisible();
  await expect(page.getByTestId('chat-subs')).toBeDisabled();
  await shot(page, 'es-nosound-360');
  await axe(page);
  // no recogniser enabled: Speak is a real button that opens the text version with one calm line why
  await page.getByTestId('call-speak-fallback').click();
  await expect(page.getByTestId('call-screen')).toHaveAttribute('data-mode', 'type');
  await say(page, 'Me gusta la música');
  await expect(page.getByTestId('chat-history')).toContainText('Me gusta la música');
});

test('call (ES): the picture cannot be fetched (offline before the first call) → the drawn guide, and the talk works', async ({ page }) => {
  await fakeVoice(page);
  await page.route('**/portraits/**', (r) => r.abort());
  await page.setViewportSize({ width: 360, height: 740 });
  await toCall(page);
  await page.getByTestId('call-start').click();
  await expect(page.getByTestId('call-portrait')).toHaveAttribute('data-state', 'drawn');
  await shot(page, 'es-drawn-360');
  await page.getByTestId('call-type').click();
  await say(page, 'Hola, me llamo Pedro');
  await expect(page.getByTestId('chat-history')).toContainText('Hola');
});

test('call (ES): reduced motion → a still portrait; no WebGL → the same picture on a 2D canvas', async ({ page }) => {
  await fakeVoice(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (/webgl/.test(type)) return null;
      return (get as (...a: unknown[]) => unknown).call(this, type, ...rest) as never;
    } as typeof get;
  });
  await page.setViewportSize({ width: 360, height: 740 });
  await toCall(page);
  await expect(page.getByTestId('call-portrait')).toHaveAttribute('data-mode', 'flat');
  await expect(page.getByTestId('call-portrait')).toHaveAttribute('data-state', 'ok');
  const a = await page.getByTestId('call-portrait').screenshot();
  await page.waitForTimeout(1200);
  const b = await page.getByTestId('call-portrait').screenshot();
  expect(a.equals(b)).toBe(true);
});

for (const lang of ['fr', 'ja'] as const) {
  test(`call (${lang.toUpperCase()}): her name, a voice, a reply, the short end; 360 px light and dark`, async ({ page }) => {
    test.setTimeout(90_000);
    await fakeVoice(page);
    await page.setViewportSize({ width: 360, height: 740 });
    await toCall(page, lang);
    await expect(page.getByTestId('chat-persona')).toHaveText(lang === 'fr' ? 'Margaux' : '春子さん');
    await expect(page.getByTestId('chat-persona')).toHaveAttribute('lang', lang === 'fr' ? /^fr/ : /^ja/);
    await expect(page.getByTestId('call-start')).toBeEnabled();
    await shot(page, `${lang}-before-360-light`);
    await page.emulateMedia({ colorScheme: 'dark' });
    await shot(page, `${lang}-before-360-dark`);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.getByTestId('call-start').click();
    await expect.poll(async () => (await said(page)).length).toBeGreaterThan(0);
    expect((await said(page))[0]!.voice).toBe(lang === 'fr' ? 'v-fr' : 'v-ja');
    await page.getByTestId('chat-subs').click();
    await shot(page, `${lang}-subs-360-light`);
    await page.emulateMedia({ colorScheme: 'dark' });
    await shot(page, `${lang}-subs-360-dark`);
    await axe(page);
    await page.emulateMedia({ colorScheme: 'light' });
    await page.getByTestId('call-type').click();
    await say(page, lang === 'fr' ? "Je m'appelle Pedro et j'aime la musique" : '私はペドロです。音楽が好きです');
    await expect(page.getByTestId('chat-history').locator('li[data-speaker="learner"]')).toHaveCount(1);
    await shot(page, `${lang}-typing-360-light`);
    await noOverflow(page);
    await page.getByTestId('call-hangup').click();
    await expect(page.getByTestId('call-end')).toBeVisible();
    await shot(page, `${lang}-after-360-light`);
    await page.emulateMedia({ colorScheme: 'dark' });
    await shot(page, `${lang}-after-360-dark`);
    await axe(page);
  });
}

test('call (ES): 360 and 1240 px, light and dark, keyboard never covers the input', async ({ page }) => {
  test.skip(!SHOTS, 'only with CALL_SHOTS');
  test.setTimeout(120_000);
  await fakeVoice(page);
  await page.setViewportSize({ width: 360, height: 740 });
  await toCall(page);
  await expect(page.getByTestId('call-start')).toBeEnabled();
  await shot(page, 'es-before-360-light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await shot(page, 'es-before-360-dark');
  await page.getByTestId('call-start').click();
  await page.waitForTimeout(600);
  await shot(page, 'es-speaks-360-dark');
  await page.getByTestId('chat-subs').click();
  await shot(page, 'es-subs-360-dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await shot(page, 'es-subs-360-light');
  await page.setViewportSize({ width: 1240, height: 860 });
  await shot(page, 'es-subs-1240');
  await page.setViewportSize({ width: 360, height: 740 });
  await page.getByTestId('call-type').click();
  await say(page, 'Me llamo Pedro');
  await say(page, 'Me gusta la música');
  await shot(page, 'es-typing-360-light');
  await page.emulateMedia({ colorScheme: 'dark' });
  await shot(page, 'es-typing-360-dark');
  await page.getByTestId('call-hangup').click();
  await shot(page, 'es-after-360-dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await shot(page, 'es-after-360-light');
  await page.setViewportSize({ width: 1240, height: 860 });
  await shot(page, 'es-after-1240');
});

/** The text version: her last line is always whole, between the talk and the input, whatever the screen and keyboard. */
for (const [w, h] of [[320, 640], [360, 740], [360, 380]] as const) {
  test(`call (ES): typing view at ${w}x${h} shows her whole last line above the input, with its meaning`, async ({ page }) => {
    test.setTimeout(90_000);
    await fakeVoice(page);
    await hideBuiltInAi(page);
    await page.setViewportSize({ width: w, height: h });
    await toCall(page);
    await page.getByTestId('call-start').click();
    await page.getByTestId('call-type').click();
    await say(page, 'Me llamo Pedro y vivo en Berlín');
    await say(page, 'Me gusta la música');
    await page.getByTestId('chat-mean').click();
    await expect(page.getByTestId('chat-meaning').first()).toBeVisible();
    const last = page.getByTestId('chat-last');
    const box = (await last.boundingBox())!;
    const input = (await page.getByTestId('chat-input').boundingBox())!;
    const head = (await page.getByTestId('call-portrait').boundingBox())!;
    expect(box.y).toBeGreaterThanOrEqual(head.y + head.height - 1); // not under the picture
    expect(box.y + box.height).toBeLessThanOrEqual(input.y + 1); // not under the input
    expect(box.y + box.height).toBeLessThanOrEqual(h);
    expect(await last.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true); // nothing of it is cut
    expect(head.width).toBeLessThanOrEqual(80); // a small round head, not a strip of the picture
    expect(input.y + input.height).toBeLessThanOrEqual(h + 1);
    await shot(page, `es-typing-${w}x${h}`);
  });
}

test('call (ES): the end shows a round head, no greeting among the lines worth keeping', async ({ page }) => {
  test.setTimeout(90_000);
  await fakeVoice(page);
  await page.setViewportSize({ width: 360, height: 740 });
  await toCall(page);
  await page.getByTestId('call-start').click();
  await page.getByTestId('call-type').click();
  await say(page, 'Me llamo Pedro y vivo en Berlín');
  await say(page, 'Me gusta la música');
  await page.getByTestId('call-hangup').click();
  await expect(page.getByTestId('call-end')).toBeVisible();
  const head = (await page.getByTestId('call-portrait').boundingBox())!;
  expect(head.width).toBeLessThanOrEqual(80);
  expect(Math.abs(head.width - head.height)).toBeLessThanOrEqual(1);
  const keep = page.getByTestId('call-keep');
  if (await keep.count()) {
    await expect(keep).not.toContainText(/Soy Carmen|Encantada|¿Cómo te llamas/);
    await expect(keep).not.toContainText('?');
  }
  await page.waitForTimeout(1500); // the round head paints a moment after the screen
  await shot(page, 'es-after-head-360');
});

test('call (JA): the app language shows her name as on Practice (Call Haruko), the picture shows the native name with the gloss', async ({ page }) => {
  test.setTimeout(90_000);
  await fakeVoice(page);
  await page.setViewportSize({ width: 360, height: 740 });
  await toCall(page, 'ja');
  await expect(page.getByTestId('call-start')).toHaveText('Call Haruko');
  await expect(page.getByTestId('call-honest')).toContainText('Haruko is a character');
  await expect(page.getByTestId('chat-details')).toContainText('How Haruko answers');
  await expect(page.getByTestId('chat-persona')).toHaveText('春子さん');
  await expect(page.getByTestId('call-gloss')).toHaveText('Haruko');
  await page.getByTestId('call-start').click();
  await expect(page.getByTestId('call-gloss')).toBeVisible();
  // a subtitle never breaks inside a word: every phrase group is one unbreakable piece
  await page.getByTestId('chat-subs').click();
  const broken = await page.getByTestId('call-bubble').evaluate((el) => Array.from(el.querySelectorAll('span[style*="nowrap"]')).filter((n) => n.getClientRects().length > 1).length);
  expect(broken).toBe(0);
  await shot(page, 'ja-subs-name-360');
});
