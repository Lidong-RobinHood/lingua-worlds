// ADR-0059 clear task cards: one app language for everything that is not the target language (de, then en), the
// "Complete the sentence" help ladder (blank → "Show the pattern" (a hint) → "Choose from pieces" (ADR-0047, Hard at
// weight 0.5)) with "I don't know" kept, and the notice card tapping whole tokens with a plain-meaning instruction.
// Evidence is read back from the event log. ja (build-time tokens) and the ES proof (golden rule 2). axe light + dark.
// SHOTS=1 also saves the reworked cards to docs/screenshots/tasks/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { correctAnswer, dump, onboard, pickPlace } from './helpers';

type Ev = { kind: string; unitId: string; ts: number; taskFormat?: string; rating?: number; evidenceWeight: number; masteryEligible: boolean; hintsUsed?: number };

const shot = async (page: Page, name: string) => {
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOT_DIR ?? '../../docs/screenshots/tasks'}/${name}.png` });
};

async function axe(page: Page) {
  await page.mouse.move(0, 0); // no hover state left on the button that slid under the last tap
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    // let colour transitions settle (a half-faded button reads as a contrast miss)
    // (endless ones — the slow drift behind the train window — never finish and are left alone)
    await page.evaluate(() => Promise.all(document.getAnimations().filter((x) => Number.isFinite(x.effect?.getComputedTiming().endTime as number)).map((x) => x.finished.catch(() => undefined))));
    await page.waitForTimeout(400);
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${colorScheme} ${v.id}: ${v.help} ${v.nodes.map((n) => n.html + ' ' + n.failureSummary).join(' / ').slice(0, 600)}`)).toEqual([]);
  }
  await page.emulateMedia({ colorScheme: 'light' });
}

const lastEvent = async (page: Page, lang: string, kind: string) => {
  const ev = (await dump(page, `lingua-worlds:lang-${lang}`, 'reviewLog')) as Ev[];
  return ev.filter((e) => e.kind === kind).sort((a, b) => b.ts - a.ts)[0];
};

/** UI words of the current app language that these walks press. */
const WORDS = {
  en: { cont: ['Continue', 'Got it', 'Next'], check: 'Check', dontKnow: "I don't know" },
  de: { cont: ['Weiter', 'Verstanden', 'Alles klar'], check: 'Prüfen', dontKnow: 'Weiß ich nicht' },
} as const;

async function tapNotice(page: Page) {
  const notice = page.getByTestId('notice');
  const [a, b] = ((await notice.getAttribute('data-span')) ?? '0,0').split(',').map(Number);
  const segs = notice.locator('button.seg');
  const n = await segs.count();
  for (let k = 0; k < n; k++) {
    const st = Number(await segs.nth(k).getAttribute('data-start'));
    if (st >= a! && st < b!) {
      await segs.nth(k).click();
      return;
    }
  }
  if (n) await segs.first().click();
}

/** Walks the session until `want` holds: floor cards continue, intros are read, other pretests are "I don't know",
 * notices are tapped, other recalls answered right and sure. */
async function walkUntil(page: Page, lang: string, ui: keyof typeof WORDS, want: () => Promise<boolean>): Promise<void> {
  const w = WORDS[ui];
  let more = 0;
  for (let guard = 0; guard < 250; guard++) {
    if (await want()) return;
    if (await page.getByRole('heading', { name: /Nice work|Gut gemacht/ }).isVisible()) {
      // which card types a session draws is random: take up to three more mini-rounds before giving up
      const oneMore = page.getByRole('button', { name: /One more mini-round\?|Noch eine Mini-Runde\?/ });
      if (more < 3 && (await oneMore.isVisible())) {
        more++;
        await oneMore.click();
        continue;
      }
      throw new Error('session ended first');
    }
    if (await page.getByTestId('stamp-moment').isVisible()) {
      // the same on the stamp moment (ADR-0056): "Take a short walk" is the extra mini-round
      const walk = page.getByTestId('stamp-walk');
      if (more < 3 && (await walk.isVisible())) {
        more++;
        await walk.click();
        continue;
      }
      throw new Error('session ended first');
    }
    if (await page.getByTestId('pretest').isVisible()) {
      // the card's help buttons arrive a moment after the card (pieces need the tokens): give `want` time to hold
      let held = false;
      for (let k = 0; k < 10 && !held; k++) {
        await page.waitForTimeout(100);
        held = await want();
      }
      if (held) return;
      await page.getByTestId('pretest').getByTestId('dont-know').click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
      continue;
    }
    const notice = page.getByTestId('notice');
    if ((await notice.isVisible()) && (await notice.locator('button.seg').count()) > 0) {
      await tapNotice(page);
      continue;
    }
    const echo = page.getByTestId('floor-echo');
    if ((await echo.isVisible()) && (await echo.getByRole('button', { name: w.check, exact: true }).isVisible())) {
      await echo.locator('input').fill((await echo.getAttribute('data-text')) ?? '');
      await echo.getByRole('button', { name: w.check, exact: true }).click();
      continue;
    }
    for (const id of ['recall', 'cleanrun']) {
      const card = page.getByTestId(id);
      if ((await card.isVisible()) && (await card.locator('#answer').isVisible())) {
        await card.locator('#answer').fill(await correctAnswer(page, lang, id));
        await card.getByRole('button', { name: w.check, exact: true }).click();
        await page.getByTestId('feedback').waitFor();
      }
    }
    let clicked = false;
    for (const name of w.cont) {
      const b = page.getByRole('button', { name, exact: true }).last();
      if (await b.isVisible()) {
        await b.click();
        clicked = true;
        break;
      }
    }
    if (!clicked) await page.waitForTimeout(100);
  }
  throw new Error('card not reached');
}

/** walkUntil in English; when the (resumed) lesson ends first, one more mini-round brings the next new grammar point. */
async function walkOrMore(page: Page, want: () => Promise<boolean>): Promise<void> {
  for (let round = 0; ; round++) {
    try {
      return await walkUntil(page, 'ja', 'en', want);
    } catch (e) {
      if (round >= 2 || !String(e).includes('session ended first')) throw e;
      await page.getByRole('button', { name: 'One more mini-round?' }).or(page.getByTestId('stamp-walk')).first().click();
    }
  }
}

/** Taps the bank's pieces in an order that spells `answer` (spaces ignored). */
async function buildWithPieces(page: Page, card: string, answer: string): Promise<void> {
  const bank = page.getByTestId(card).getByTestId('pieces-bank');
  const labels = await bank.getByRole('button').allTextContents();
  const strip = (s: string) => s.replace(/\s+/g, '');
  const solve = (rest: string, used: number[]): number[] | undefined => {
    if (!rest) return used;
    for (let k = 0; k < labels.length; k++) {
      if (used.includes(k)) continue;
      const p = strip(labels[k]!);
      if (p && rest.startsWith(p)) {
        const r = solve(rest.slice(p.length), [...used, k]);
        if (r) return r;
      }
    }
    return undefined;
  };
  const order = solve(strip(answer), []);
  if (!order) throw new Error(`cannot build "${answer}" from ${JSON.stringify(labels)}`);
  for (const k of order) await bank.getByRole('button', { name: labels[k]!, exact: true }).first().click();
}

/** Journal → the time chip's sheet (label in the current app language) → Board → the place screen → the lesson. */
async function board(page: Page, minutes?: string) {
  await page.getByTestId('journal').waitFor();
  if (minutes) {
    await page.getByTestId('time-chip').click();
    const sheet = page.getByTestId('time-sheet');
    await sheet.getByRole('button', { name: minutes, exact: true }).click();
    await sheet.getByTestId('sheet-close').click();
    await sheet.waitFor({ state: 'detached' });
  }
  await page.locator('[data-testid="resume"], [data-testid="start"]').first().click();
  await page.locator('[data-testid="place-go"], [data-testid="lesson"]').first().waitFor();
  const go = page.getByTestId('place-go');
  if (await go.isVisible()) await go.click();
  await page.getByTestId('lesson').waitFor();
}

async function start(page: Page, lang: string, minutes = '15 min') {
  await onboard(page, { packs: [{ id: lang, role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  await board(page, minutes);
}

async function setAppLanguage(page: Page, label: string, name: string) {
  // a fresh load: an in-app route change mid-session would ask to take a break first
  await page.goto('about:blank');
  await page.goto('./#/settings');
  await page.getByRole('group', { name: label }).getByRole('button', { name, exact: true }).click();
  // wait until the profile row is written before navigating away (the UI strings switch before the async DB write)
  const code = ({ Deutsch: 'de', English: 'en', '中文': 'zh' } as Record<string, string>)[name];
  if (code) await expect.poll(async () => ((await dump(page, 'lingua-worlds:core', 'profiles')) as { uiLang?: string }[])[0]?.uiLang).toBe(code);
}

test('ja, app language de → en: every non-target string follows the app language; notice taps whole tokens; the pattern line', async ({ page }) => {
  test.setTimeout(240_000);
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'beginner' }] });
  await pickPlace(page, 'desk');
  await setAppLanguage(page, 'App language', 'Deutsch');
  await expect(page.getByTestId('ui-lang-help')).toBeVisible();
  const [profile] = (await dump(page, 'lingua-worlds:core', 'profiles')) as { uiLang: string; supportLangs?: string[] }[];
  expect(profile!.uiLang).toBe('de');
  expect(profile!.supportLangs).toBeUndefined();
  await page.goto('./');
  await board(page, '15 Min.');

  // the opening scene: German title and help line
  await page.getByTestId('floor-opener').waitFor();
  await expect(page.getByTestId('floor-opener').locator('.badge')).toHaveText('Hör dir eine Szene an');
  await expect(page.getByTestId('floor-opener').locator('.task-help')).toHaveText(/^Erst hören, dann mitlesen/);

  // guess first: blank, German instruction, "Prüfen", "Prüfen – ich bin unsicher", "Muster zeigen", "Weiß ich nicht"
  const pre = page.getByTestId('pretest');
  await walkUntil(page, 'ja', 'de', async () => (await pre.isVisible()) && (await pre.getByTestId('show-pattern').isVisible()));
  await expect(pre.getByTestId('task-title')).toHaveText('Ergänze den Satz');
  await expect(pre.getByTestId('task-help')).toHaveText(/^Tippe den fehlenden Teil ein/);
  await expect(pre.locator('#answer')).toBeVisible();
  await expect(pre.getByRole('button', { name: 'Prüfen', exact: true })).toBeVisible();
  await expect(pre.getByRole('button', { name: 'Prüfen – ich bin unsicher', exact: true })).toBeVisible();
  await expect(pre.getByRole('button', { name: 'Weiß ich nicht', exact: true })).toBeVisible();
  await expect(pre.getByTestId('pattern-line')).toHaveCount(0);
  await pre.getByRole('button', { name: 'Muster zeigen' }).click();
  const line = pre.getByTestId('pattern-line');
  await expect(line).toContainText('Nutze das Muster');
  await expect(line.locator('[lang="ja-JP"], [lang="ja"]').first()).toBeVisible();
  await expect(line.locator('[lang="de"]')).toBeVisible();
  // no English left on the card (target-language parts carry their own lang)
  const ownText = await pre.evaluate((el) => {
    const out: string[] = [];
    const walk = (n: Node, tl: boolean) => {
      if (n.nodeType === 3) {
        if (!tl && n.textContent!.trim()) out.push(n.textContent!.trim());
        return;
      }
      const e = n as HTMLElement;
      if (e.classList?.contains('sr-only') || e.classList?.contains('keys-tip')) return;
      const l = e.getAttribute?.('lang');
      n.childNodes.forEach((c) => walk(c, tl || (!!l && !l.startsWith('de'))));
    };
    walk(el, false);
    return out.join(' | ');
  });
  expect(ownText).not.toMatch(/\b(Check|Show|Complete|Type|pattern|sure|know)\b/);
  await axe(page);
  await shot(page, 'ja-fill-gap-de');
  await pre.getByTestId('dont-know').click();
  await pre.waitFor({ state: 'detached' });

  // notice: German instruction, whole tokens (never one character of a longer word)
  const notice = page.getByTestId('notice');
  await walkUntil(page, 'ja', 'de', () => notice.isVisible());
  await expect(notice.getByTestId('task-title')).toHaveText('Finde es im Satz');
  await expect(notice.getByTestId('notice-prompt')).toContainText('Tippe auf die Wörter');
  const segs = await notice.locator('button.seg').allTextContents();
  const sentence = (await notice.getByTestId('notice-sentence').textContent())!.replace(/\s+/g, '');
  expect(segs.length).toBeGreaterThan(1);
  expect(segs.some((x) => [...x].length > 1)).toBe(true);
  expect(segs.length).toBeLessThan([...sentence].length);
  await axe(page);
  await shot(page, 'ja-notice-de');

  // switch the app language to English: the same cards speak English
  await setAppLanguage(page, 'Sprache der App', 'English');
  await page.goto('./');
  await board(page);
  // a guess-first or a practice card with a pattern: the language check is the same (which one a resumed session
  // draws next is random)
  const rec = page.getByTestId('recall');
  const withPattern = async (c: typeof pre) => (await c.isVisible()) && (await c.getByTestId('show-pattern').isVisible()) && (await c.getByTestId('task-title').textContent()) === 'Complete the sentence';
  await walkOrMore(page, async () => (await withPattern(pre)) || (await withPattern(rec)));
  const card = (await pre.isVisible()) ? pre : rec;
  await expect(card.getByTestId('task-title')).toHaveText('Complete the sentence');
  await expect(card.getByRole('button', { name: 'Check', exact: true })).toBeVisible();
  await expect(card.getByRole('button', { name: "Check — I'm not sure", exact: true })).toBeVisible();
  await card.getByRole('button', { name: 'Show the pattern' }).click();
  await expect(card.getByTestId('pattern-line')).toContainText('Use the pattern');
  await expect(card.getByTestId('pattern-line').locator('[lang="en"]')).toBeVisible();
  await shot(page, 'ja-fill-gap-en');
  if (card === pre) {
    await pre.getByTestId('dont-know').click();
    await pre.waitFor({ state: 'detached' });
  } else {
    await rec.locator('#answer').fill('x');
    await rec.getByRole('button', { name: 'Check', exact: true }).click();
    await page.getByTestId('feedback').waitFor();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
  const hasNotice = async () => (await notice.isVisible()) && (await notice.locator('button.seg').count()) > 0;
  await walkOrMore(page, hasNotice);
  await expect(notice.getByTestId('task-title')).toHaveText('Find it in the sentence');
  await expect(notice.getByTestId('notice-prompt')).toContainText('Tap the words that');
  await shot(page, 'ja-notice-en');
});

for (const lang of ['ja', 'es'] as const) {
  test(`${lang}: the help ladder blank → pattern → pieces; evidence weights from the event log`, async ({ page }) => {
    test.setTimeout(300_000);
    await start(page, lang);

    // 1) guess first: the ladder on the pretest card; a hinted / pieces guess is recorded as such (weight 0.3)
    const pre = page.getByTestId('pretest');
    await walkUntil(page, lang, 'en', async () => (await pre.isVisible()) && (await pre.getByTestId('show-pattern').isVisible()) && (await pre.getByTestId('use-pieces').isVisible()));
    await expect(pre.locator('#answer')).toBeVisible();
    await pre.getByTestId('show-pattern').click();
    await expect(pre.getByTestId('pattern-line')).toBeVisible();
    // the pattern is a tip: the toggle stays and can close it again; closing and reopening is still one hint
    await expect(pre.getByTestId('show-pattern')).toHaveAttribute('aria-expanded', 'true');
    await pre.getByTestId('show-pattern').click();
    await expect(pre.getByTestId('pattern-line')).toHaveCount(0);
    await pre.getByTestId('show-pattern').click();
    await expect(pre.getByTestId('pattern-line')).toBeVisible();
    await expect(pre.getByTestId('dont-know')).toBeVisible();
    await pre.getByTestId('use-pieces').click();
    await expect(pre.getByTestId('pieces')).toBeVisible();
    await expect(pre.getByTestId('pattern-line')).toBeVisible();
    await expect(pre.getByTestId('dont-know')).toBeVisible();
    await axe(page);
    const ans = await correctAnswer(page, lang, 'pretest');
    await buildWithPieces(page, 'pretest', ans);
    await pre.getByTestId('pieces-check').getByRole('button', { name: 'Check', exact: true }).click();
    await expect.poll(async () => (await lastEvent(page, lang, 'pretest'))?.taskFormat).toBe('pieces');
    expect(await lastEvent(page, lang, 'pretest')).toMatchObject({ hintsUsed: 1, evidenceWeight: 0.3, masteryEligible: false });

    // 2) a recall card: the pattern is a hint → Hard (2), weight 1.0, not mastery-eligible
    const recall = page.getByTestId('recall');
    await walkUntil(page, lang, 'en', async () => (await recall.isVisible()) && (await recall.getByTestId('show-pattern').isVisible()));
    await recall.getByTestId('show-pattern').click();
    await expect(recall.getByTestId('pattern-line')).toBeVisible();
    await recall.locator('#answer').fill(await correctAnswer(page, lang));
    await recall.getByRole('button', { name: 'Check', exact: true }).click();
    await page.getByTestId('feedback').waitFor();
    expect(await lastEvent(page, lang, 'review')).toMatchObject({ hintsUsed: 1, rating: 2, evidenceWeight: 1, masteryEligible: false });
    await page.getByRole('button', { name: 'Next', exact: true }).click();

    // 3) a recall card with pieces: built from pieces → Hard (2), weight 0.5, never mastery-eligible.
    // Pieces are offered only for new/fragile items with a multi-word answer (ADR-0047 addendum 3), so a session may not
    // draw one; then this sub-step is noted and skipped — pieces.spec.ts covers the pieces evidence deterministically.
    try {
      await walkUntil(page, lang, 'en', async () => (await recall.isVisible()) && (await recall.getByTestId('use-pieces').isVisible()));
    } catch (e) {
      if (!/card not reached|session ended first/.test(String(e))) throw e;
      test.info().annotations.push({ type: 'skipped-substep', description: 'no recall card with pieces drawn in this session' });
      return;
    }
    await expect(recall.locator('#answer')).toBeVisible();
    await recall.getByTestId('use-pieces').click();
    await buildWithPieces(page, 'recall', await correctAnswer(page, lang));
    await recall.getByTestId('pieces-check').getByRole('button', { name: 'Check', exact: true }).click();
    await page.getByTestId('feedback').waitFor();
    expect(await lastEvent(page, lang, 'review')).toMatchObject({ taskFormat: 'pieces', rating: 2, evidenceWeight: 0.5, masteryEligible: false });
  });
}
