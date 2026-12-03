// TEST_PLAN §7 E-scenarios of the M2a acceptance list (ROADMAP M2a): E3, E4, E11, E16, E17, E20 (E2, E5, E19 elsewhere).
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { correctAnswer, dump, ensureTyping, onboard, runSession, typeAnswer } from './helpers';

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.help}`)).toEqual([]);
}
const OWNER = { extraLangs: [{ name: 'French', level: 'B1' }], packs: [{ id: 'ja', role: 'study' as const, level: 'N2 (≈ B1–B2)' }, { id: 'fr', role: 'study' as const, level: 'B1' }] };
const NATIVE: Record<string, string> = { ja: '日本語', fr: 'français', es: 'español' };
/** OWNER studies two packs, so Home shows the language choice; wait for it (the profile can still be loading). */
async function pickLang(page: Page, lang: string) {
  const b = page.getByRole('group', { name: 'Language' }).getByRole('button', { name: NATIVE[lang]!, exact: true });
  await b.click();
  await expect(b).toHaveAttribute('aria-pressed', 'true');
}
type SessionRow = { completed: boolean; langs: string[]; floor?: { slots: Record<string, string>; voiceFirst: string } };

for (const lang of ['ja', 'fr']) {
  test(`E3 (${lang}): owner profile, 5 min × desk → voice-first opener, guess-first pretest + notice, complete floor, events in lang-${lang}`, async ({ page }) => {
    await onboard(page, OWNER);
    await pickLang(page, lang);
    await page.getByRole('button', { name: 'desk' }).click();
    await page.getByRole('button', { name: '5 min', exact: true }).click();
    await page.getByRole('button', { name: /Start/ }).click();
    const opener = page.getByTestId('floor-opener');
    await opener.waitFor();
    await expect(opener.getByTestId('floor-listen')).toBeVisible(); // first content: TL audio
    await axe(page);
    const r = await runSession(page, lang);
    expect(r.notices).toBeGreaterThanOrEqual(1);
    expect(r.floor).toEqual(expect.arrayContaining(['opener', 'natural', 'culture']));
    const events = (await dump(page, `lingua-worlds:lang-${lang}`, 'reviewLog')) as { kind: string; unitId: string; confidence?: string }[];
    // §26.1: the guess-first pretest is for grammar and chunk units only (PRETEST_KINDS; lexemes: off); a plan may introduce only words
    const kindOf = new Map(((await dump(page, `lingua-worlds:lang-${lang}`, 'c_units')) as { id: string; kind: string }[]).map((u) => [u.id, u.kind]));
    const newGrammar = events.some((e) => e.kind === 'review' && ['grammar', 'chunk'].includes(kindOf.get(e.unitId) ?? ''));
    expect(r.pretests >= 1).toBe(newGrammar);
    expect(events.some((e) => e.kind === 'pretest')).toBe(newGrammar);
    expect(events.some((e) => e.kind === 'review' && e.confidence === 'sure')).toBe(true);
    const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as SessionRow[];
    expect(sessions).toEqual([expect.objectContaining({ completed: true, langs: [lang] })]);
    expect(Object.keys(sessions[0]!.floor!.slots).sort()).toEqual(['culture', 'natural', 'output', 'scene', 'voiceFirst']);
    expect(sessions[0]!.floor!.voiceFirst).toBe('audio');
  });
}

test('E4 (ja): Enter during IME composition does not submit', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'N2 (≈ B1–B2)' }] });
  await page.getByRole('button', { name: '5 min', exact: true }).click();
  await page.getByRole('button', { name: /Start/ }).click();
  await page.getByTestId('floor-opener').waitFor();
  await page.getByRole('button', { name: 'Continue' }).click();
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

test('E4 (es): accent bar inserts at the cursor; lenient missing accent → "Casi" + counted as right + ACC tag', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.getByRole('button', { name: '5 min', exact: true }).click();
  await page.getByRole('button', { name: /Start/ }).click();
  let checkedBar = false;
  let sawPartial = false;
  for (let guard = 0; guard < 120 && !sawPartial; guard++) {
    if (await page.getByRole('heading', { name: 'Nice work' }).isVisible()) break;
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
      await page.getByLabel('Type this line').fill((await page.getByTestId('floor-echo').getAttribute('data-text')) ?? '');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      continue;
    }
    for (const id of ['pretest', 'recall']) {
      const card = page.getByTestId(id);
      if (!(await card.isVisible())) continue;
      if (id === 'pretest') {
        if (!checkedBar) {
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
      await page.getByRole('button', { name: 'Check · sure' }).click();
      await page.getByRole('button', { name: 'Next', exact: true }).waitFor();
      if (folded !== answer) {
        await expect(page.getByText('Casi', { exact: true })).toBeVisible();
        await expect(page.getByTestId('partial')).toHaveText('Counted as right. Mind the accents.');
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
  await onboard(page, { packs: [{ id: 'es', role: 'study', level: 'beginner' }] });
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await page.getByRole('heading', { name: 'Hello!' }).waitFor();
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('heading', { name: 'Hello!' }).waitFor();
  await page.getByRole('button', { name: '2 min', exact: true }).click();
  await page.getByRole('button', { name: /Start/ }).click();
  const r = await runSession(page, 'es');
  expect(r.items + r.pretests).toBeGreaterThan(0);
  await context.setOffline(false);
});

test('E16: owner + ES trial → ES never in Home plans (50 checks) or Progress; opening ES runs a single-language session', async ({ page }) => {
  test.setTimeout(90_000); // 50 plan checks take most of the default 30 s on WebKit
  await onboard(page, { ...OWNER, packs: [...OWNER.packs, { id: 'es', role: 'trial' }] });
  const ctxs = ['transit', 'home', 'desk'];
  const mins = ['2 min', '5 min', '15 min'];
  const group = page.getByRole('group', { name: 'Language' });
  await expect(group.getByRole('button')).toHaveCount(2);
  await expect(group.getByRole('button', { name: NATIVE.es!, exact: true })).toHaveCount(0);
  for (let k = 0; k < 50; k++) {
    await page.getByRole('button', { name: ctxs[k % 3]!, exact: true }).click();
    await page.getByRole('button', { name: mins[Math.floor(k / 3) % 3]!, exact: true }).click();
    await group.getByRole('button', { name: NATIVE[k % 2 ? 'fr' : 'ja']!, exact: true }).click();
    const card = page.locator('.card[aria-live="polite"]');
    await expect(card).toContainText(NATIVE[k % 2 ? 'fr' : 'ja']!);
    await expect(card).not.toContainText(NATIVE.es!);
  }
  await page.getByRole('button', { name: 'Progress' }).click();
  await page.getByTestId('progress-ja').getByTestId('mastery').waitFor();
  await expect(page.getByTestId('progress-es')).toHaveCount(0);
  await page.getByRole('button', { name: 'Back' }).click();
  await page.getByRole('button', { name: 'Open', exact: true }).click();
  await runSession(page, 'es');
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as SessionRow[];
  expect(sessions.map((x) => x.langs)).toEqual([['es']]);
});

test('E17: sound off → 2 min transit-screen starts with TL text (text-fallback); a second session the same day has an opener ≤ 5 s', async ({ page }) => {
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'N2 (≈ B1–B2)' }] });
  await page.getByRole('button', { name: 'transit', exact: true }).click();
  await page.getByRole('button', { name: '2 min', exact: true }).click();
  await page.getByRole('button', { name: '🔇 Sound off' }).click();
  await page.getByRole('button', { name: /Start/ }).click();
  const opener = page.getByTestId('floor-opener');
  await opener.waitFor();
  await expect(opener).toHaveAttribute('data-text-first', '1');
  await expect(opener.locator('[lang="ja-JP"]').first()).toBeVisible();
  await runSession(page, 'ja');
  await page.getByRole('button', { name: 'Done' }).click();
  await page.getByRole('button', { name: '🔈 Sound on' }).click();
  await page.getByRole('button', { name: /Start/ }).click();
  await opener.waitFor();
  expect(Number(await opener.getAttribute('data-seconds'))).toBeLessThanOrEqual(5);
  await runSession(page, 'ja');
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as SessionRow[];
  expect(sessions).toHaveLength(2);
  for (const x of sessions) expect(Object.keys(x.floor!.slots).sort()).toEqual(['culture', 'natural', 'output', 'scene', 'voiceFirst']);
  expect(sessions.map((x) => x.floor!.voiceFirst).sort()).toEqual(['audio', 'text-fallback']);
});

test('E20: ja + fr seed only, sound on and off, 2/5 min → complete floor reports; every floor screen shows "AI-drafted, unreviewed"', async ({ page }) => {
  await onboard(page, OWNER);
  const combos = [['ja', '2 min', 'off'], ['fr', '2 min', 'on'], ['fr', '5 min', 'off']] as const;
  for (const [lang, minutes, sound] of combos) {
    await pickLang(page, lang);
    await page.getByRole('button', { name: minutes, exact: true }).click();
    await page.getByRole('button', { name: sound === 'off' ? '🔇 Sound off' : '🔈 Sound on' }).click();
    await page.getByRole('button', { name: /Start/ }).click();
    let floorScreens = 0;
    const r = await runSession(page, lang, {
      onFloor: async () => {
        floorScreens++;
        await expect(page.getByText('AI-drafted, unreviewed')).toBeVisible();
      },
    });
    expect(r.floor).toEqual(expect.arrayContaining(['opener', 'natural', 'culture']));
    expect(floorScreens).toBeGreaterThanOrEqual(3);
    await page.getByRole('button', { name: 'Done' }).click();
    await page.getByRole('heading', { name: 'Hello!' }).waitFor();
  }
  const sessions = (await dump(page, 'lingua-worlds:core', 'sessions')) as SessionRow[];
  expect(sessions).toHaveLength(combos.length);
  for (const x of sessions) expect(Object.keys(x.floor!.slots).sort()).toEqual(['culture', 'natural', 'output', 'scene', 'voiceFirst']);
  expect(sessions.filter((x) => x.floor!.voiceFirst === 'text-fallback')).toHaveLength(2);
});
