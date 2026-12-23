// TEST_PLAN §7 E-scenarios of the M2a acceptance list (ROADMAP M2a): E3, E4, E11, E16, E17, E20 (E2, E5, E19 elsewhere).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { closeStamp, correctAnswer, dump, ensureTyping, onboard, pickMinutes, pickPlace, runSession, startSession, switchLang, tab, typeAnswer, passOpener, answerListen, echoInput, openMeRows } from './helpers';

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}
const OWNER = { extraLangs: [{ name: 'French', level: 'B1' }], packs: [{ id: 'ja', role: 'study' as const, level: 'N2 (≈ B1–B2)' }, { id: 'fr', role: 'study' as const, level: 'B1' }] };
const NATIVE: Record<string, string> = { ja: '日本語', fr: 'français', es: 'español' };
/** OWNER studies two packs, so Home shows the language choice; wait for it (the profile can still be loading). */
async function pickLang(page: Page, lang: string) {
  await switchLang(page, lang);
}
type SessionRow = { completed: boolean; langs: string[]; floor?: { slots: Record<string, string>; voiceFirst: string } };

for (const lang of ['ja', 'fr']) {
  test(`E3 (${lang}): owner profile, 5 min × desk → voice-first opener, guess-first pretest + notice, complete floor, events in lang-${lang}`, async ({ page }) => {
    await onboard(page, OWNER);
    await pickLang(page, lang);
    await pickPlace(page, 'desk');
    await startSession(page, 5);
    const opener = page.getByTestId('floor-opener');
    await opener.waitFor();
    await expect(opener.getByTestId('floor-listen')).toBeVisible(); // first content: TL audio
    await axe(page);
    const r = await runSession(page, lang);
    expect(r.notices).toBeGreaterThanOrEqual(1);
    expect(r.floor).toEqual(expect.arrayContaining(['opener', 'natural', 'culture']));
    const events = (await dump(page, `lingua-worlds:lang-${lang}`, 'reviewLog')) as { kind: string; unitId: string; confidence?: string }[];
    // §26.1: the guess-first pretest is for grammar and chunk units only (PRETEST_KINDS; lexemes: off); a plan may introduce only words
    const units = (await dump(page, `lingua-worlds:lang-${lang}`, 'c_units')) as { id: string; kind: string }[];
    const kindOf = new Map(units.map((u) => [u.id, u.kind]));
    const newGrammar = [...new Set(events.filter((e) => e.kind === 'review' && ['grammar', 'chunk'].includes(kindOf.get(e.unitId) ?? '')).map((e) => e.unitId))];
    // §26.1 "always": every new grammar/chunk unit gets its guess-first pretest. The pretest needs a second practice
    // context in the unit's own register (§4 rotation); since the owner's decision of 7 Dec 2026 every shipped unit has
    // one (packages/packs/<pack>/test/pretest.test.ts keeps KNOWN_GAPS empty), so the check is strict again.
    const pretested = new Set(events.filter((e) => e.kind === 'pretest').map((e) => e.unitId));
    expect([...pretested].sort()).toEqual([...newGrammar].sort());
    expect(r.pretests >= 1).toBe(newGrammar.length > 0);
    // a new grammar/chunk card teaches: its example sentence (+ translation) is shown (seed units all carry one)
    if (newGrammar.length) expect(r.introExamples).toBeGreaterThanOrEqual(1);
    expect(events.some((e) => e.kind === 'review' && e.confidence === 'sure')).toBe(true);
    const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as SessionRow[];
    expect(sessions).toEqual([expect.objectContaining({ completed: true, langs: [lang] })]);
    expect(Object.keys(sessions[0]!.floor!.slots).sort()).toEqual(['culture', 'natural', 'output', 'scene', 'voiceFirst']);
    expect(sessions[0]!.floor!.voiceFirst).toBe('audio');
  });
}

test('E4 (ja): Enter during IME composition does not submit', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'N2 (≈ B1–B2)' }] });
  await startSession(page, 5);
  await passOpener(page);
  await ensureTyping(page);
  const input = page.getByLabel('Your answer');
  await input.waitFor();
  await input.fill('か');
  const before = await page.locator('[data-context]').first().getAttribute('data-context');
  await input.evaluate((el) => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', isComposing: true, keyCode: 229, bubbles: true })));
  await page.waitForTimeout(300);
  await expect(input).toBeVisible();
  await expect(input).toHaveValue('か');
  expect(await page.locator('[data-context]').first().getAttribute('data-context')).toBe(before);
  await expect(page.getByRole('group', { name: 'Accented letters' })).toHaveCount(0); // ja has no accent bar
});

test('E4 (es): accent bar inserts at the cursor; lenient missing accent → "Right — mind the accents" + counted as right + ACC tag', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'A1' }] }); // A1: the ADR-0088 on-ramp's short first words rarely carry accents
  await startSession(page, 5);
  test.setTimeout(240_000);
  let checkedBar = false;
  let sawPartial = false;
  // which items a lesson draws is random: keep going with "One more mini-round?" until a recall with an accented
  // answer came up (CI flake 7 Dec 2026: a single 5-minute lesson sometimes had none)
  let rounds = 0;
  // (both parts are needed: a recall with an accent may come before the first pretest)
  for (let guard = 0; guard < 600 && !(sawPartial && checkedBar); guard++) {
    if (await answerListen(page)) continue; // ADR-0072 listening cards
    if (await page.getByTestId('stamp-moment').isVisible()) {
      if (++rounds >= 20) break; // short lessons: 8 rounds without one accented answer do happen (23 Dec 2026)
      await page.getByTestId('stamp-walk').click();
      await page.getByTestId('lesson').waitFor();
      continue;
    }
    for (const name of ['Got it', 'Continue', 'Next']) {
      const b = page.getByRole('button', { name, exact: true });
      if (await b.isVisible()) {
        await b.click();
        await page.waitForTimeout(100);
      }
    }
    const notice = page.getByTestId('notice');
    if ((await notice.isVisible()) && (await notice.locator('button.seg').count()) > 0) {
      await notice.locator('button.seg').first().click();
      continue;
    }
    if (await page.getByTestId('floor-echo').isVisible()) {
      await (await echoInput(page)).fill((await page.getByTestId('floor-echo').getAttribute('data-text')) ?? '');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      continue;
    }
    for (const id of ['pretest', 'recall']) {
      const card = page.getByTestId(id);
      if (!(await card.isVisible())) continue;
      if (id === 'pretest') {
        if (!checkedBar) {
          await ensureTyping(page); // ADR-0047 addendum 4: the accent bar belongs to the keyboard
          const bar = page.getByRole('group', { name: 'Accented letters' });
          await expect(bar).toBeVisible();
          await page.getByLabel('Your answer').fill('ano');
          await page.getByLabel('Your answer').evaluate((el: HTMLInputElement) => el.setSelectionRange(2, 2));
          await bar.getByRole('button', { name: 'ñ' }).click();
          await expect(page.getByLabel('Your answer')).toHaveValue('anño');
          checkedBar = true;
        }
        await page.getByRole('button', { name: "I don't know" }).click();
        await card.waitFor({ state: 'detached' });
        break;
      }
      const answer = await correctAnswer(page, 'es');
      const folded = answer.normalize('NFD').replace(/\p{M}/gu, '');
      await typeAnswer(page, folded === answer ? answer : folded);
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await page.getByRole('button', { name: 'Next', exact: true }).waitFor();
      if (folded !== answer) {
        await expect(page.getByTestId('feedback').getByText('Right — mind the accents', { exact: true })).toBeVisible();
        await expect(page.getByTestId('partial')).toHaveText(`You wrote “${folded}” — it is written “${answer}”.`);
        await axe(page);
        sawPartial = true;
      }
      break;
    }
  }
  expect(checkedBar).toBe(true);
  expect(sawPartial).toBe(true);
  const events = (await dump(page, 'lingua-worlds:lang-es', 'reviewLog')) as { correct?: boolean; errorTags?: string[]; partial?: string }[];
  expect(events.some((e) => e.correct === true && e.partial === 'accent' && e.errorTags?.includes('ACC'))).toBe(true);
});

test('E11: offline after install → a session still runs', async ({ page, context, browserName }) => {
  // Playwright's WebKit fails `page.reload()` while offline with a service worker ("internal error"); see
  // docs/known-pitfalls.md. Offline on iPhone is part of the on-device checklist instead.
  test.skip(browserName === 'webkit', 'Playwright WebKit cannot reload offline with a service worker');
  test.setTimeout(180_000);
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.getByTestId('journal').waitFor();
  // ADR-0097: the sentences are hosted; the first lesson is prepared quietly a few seconds after the start
  await expect.poll(async () => (await dump(page, 'lingua-worlds:lang-es', 'c_contexts')).length, { timeout: 60_000 }).toBeGreaterThan(100);
  await page.waitForTimeout(3000);
  await context.setOffline(true);
  await page.reload();
  await page.getByTestId('journal').waitFor();
  await startSession(page, 2);
  const r = await runSession(page, 'es');
  expect(r.items + r.pretests).toBeGreaterThan(0);
  await context.setOffline(false);
});

test('E16: owner + ES trial → ES never in Home plans (50 checks) or Progress; opening ES runs a single-language session', async ({ page }) => {
  test.setTimeout(300_000); // 50 plan checks (each opens the place sheet) take most of the default 30 s on WebKit
  await onboard(page, { ...OWNER, packs: [...OWNER.packs, { id: 'es', role: 'trial' }] });
  const ctxs = ['transit', 'home', 'desk'];
  const mins = ['2 min', '5 min', '15 min'] as const;
  // the language sheet offers the two study languages; the trial language is listed apart
  await page.getByTestId('lang-switch').click();
  await expect(page.getByTestId('lang-sheet').locator('button.choice')).toHaveCount(2);
  await expect(page.getByTestId('lang-es')).toHaveCount(0);
  await page.getByTestId('sheet-close').click();
  for (let k = 0; k < 50; k++) {
    await pickPlace(page, ctxs[k % 3]!);
    await pickMinutes(page, mins[Math.floor(k / 3) % 3]!);
    await switchLang(page, k % 2 ? 'fr' : 'ja');
    const card = page.getByTestId('plan-card');
    // the Journal names the place in the language of today's plan; the trial language never shows up
    await expect(page.getByTestId('journal').locator('h1 [lang]').first()).toHaveAttribute('lang', new RegExp(`^${k % 2 ? 'fr' : 'ja'}`));
    await expect(card.getByTestId('ticket-ride')).toContainText(/step|Nothing/, { timeout: 30_000 });
    await expect(card.locator('[lang^="es"]')).toHaveCount(0);
    await expect(page.getByTestId('journal')).not.toContainText(NATIVE.es!);
  }
  await switchLang(page, 'ja');
  await tab(page, 'Me');
  await openMeRows(page);
  await page.getByTestId('progress-ja').getByTestId('mastery').waitFor();
  await expect(page.getByTestId('progress-es')).toHaveCount(0);
  await tab(page, 'Journal');
  await page.getByTestId('lang-switch').click();
  await page.getByTestId('trial-langs').getByRole('button', { name: 'Open', exact: true }).click();
  await runSession(page, 'es');
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as SessionRow[];
  expect(sessions.map((x) => x.langs)).toEqual([['es']]);
});

test('E17: sound off → 2 min transit-screen starts with TL text (text-fallback); a second session the same day has an opener ≤ 5 s', async ({ page }) => {
  test.setTimeout(120_000); // several full sessions in one test (like the other multi-session specs)
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'N2 (≈ B1–B2)' }] });
  await pickPlace(page, 'transit', 'Sound off');
  await startSession(page, 2);
  const opener = page.getByTestId('floor-opener');
  await opener.waitFor();
  await expect(opener).toHaveAttribute('data-text-first', '1');
  await expect(opener.locator('[lang="ja-JP"]').first()).toBeVisible();
  await runSession(page, 'ja');
  await closeStamp(page);
  await pickPlace(page, 'transit', 'Sound on');
  await startSession(page);
  await opener.waitFor();
  expect(Number(await opener.getAttribute('data-seconds'))).toBeLessThanOrEqual(5);
  await runSession(page, 'ja');
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as SessionRow[];
  expect(sessions).toHaveLength(2);
  for (const x of sessions) expect(Object.keys(x.floor!.slots).sort()).toEqual(['culture', 'natural', 'output', 'scene', 'voiceFirst']);
  expect(sessions.map((x) => x.floor!.voiceFirst).sort()).toEqual(['audio', 'text-fallback']);
});

test('E20: ja + fr seed only, sound on and off, 2/5 min → complete floor reports; every floor screen shows "Written by AI · not yet checked"', async ({ page }) => {
  test.setTimeout(120_000); // several full sessions in one test (like the other multi-session specs)
  await onboard(page, OWNER);
  const combos = [['ja', '2 min', 'off'], ['fr', '2 min', 'on'], ['fr', '5 min', 'off']] as const;
  for (const [lang, minutes, sound] of combos) {
    await pickLang(page, lang);
    await pickMinutes(page, minutes);
    await pickPlace(page, 'home', sound === 'off' ? 'Sound off' : 'Sound on');
    await startSession(page);
    let floorScreens = 0;
    const r = await runSession(page, lang, {
      onFloor: async () => {
        floorScreens++;
        // the folded chapter opening at a place (ADR-0089) carries its own label too: check the visible one
        await expect(page.getByText('Written by AI · not yet checked').locator('visible=true').first()).toBeVisible();
      },
    });
    expect(r.floor).toEqual(expect.arrayContaining(['opener', 'natural', 'culture']));
    expect(floorScreens).toBeGreaterThanOrEqual(3);
    await closeStamp(page);
  }
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as SessionRow[];
  expect(sessions).toHaveLength(combos.length);
  for (const x of sessions) expect(Object.keys(x.floor!.slots).sort()).toEqual(['culture', 'natural', 'output', 'scene', 'voiceFirst']);
  expect(sessions.filter((x) => x.floor!.voiceFirst === 'text-fallback')).toHaveLength(2);
});
