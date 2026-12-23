// ADR-0059 clear task cards: one app language for everything that is not the target language (de, then en), the
// "Complete the sentence" help ladder (blank → "Show the pattern" (a hint) → "Choose from pieces" (ADR-0047, Hard at
// weight 0.5)) with "I don't know" kept, and the notice card tapping whole tokens with a plain-meaning instruction.
// Evidence is read back from the event log. ja (build-time tokens) and the ES proof (golden rule 2). axe light + dark.
// SHOTS=1 also saves the reworked cards to docs/screenshots/tasks/.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { correctAnswer, dump, ensureTyping, onboard, pickPlace } from './helpers';
import { board, buildWithPieces, walkUntil } from './walk';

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

// ja starts as N4: since the level fill (9 Dec 2026) a ja beginner's first lesson has one grammar point (its N5
// prerequisite chain opens step by step), so the grammar cards these layout checks need come at N4.
async function start(page: Page, lang: string, minutes = '15 min') {
  await onboard(page, { packs: [{ id: lang, role: 'study', level: lang === 'ja' ? 'N4 (≈ A2)' : 'B2' }] }); // ES B2: grammar first (a "New to it" learner starts on the ADR-0088 word on-ramp)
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
  await onboard(page, { packs: [{ id: 'ja', role: 'study', level: 'N4 (≈ A2)' }] });
  await pickPlace(page, 'desk');
  await setAppLanguage(page, 'App language', 'Deutsch');
  // ADR-0087: the app language's explanation sits behind its ⓘ
  await page.getByTestId('ui-lang-info').click();
  await expect(page.getByTestId('ui-lang-help')).toBeVisible();
  await page.getByTestId('ui-lang-info-sheet').getByTestId('sheet-close').click();
  const [profile] = (await dump(page, 'lingua-worlds:core', 'profiles')) as { uiLang: string; supportLangs?: string[] }[];
  expect(profile!.uiLang).toBe('de');
  expect(profile!.supportLangs).toBeUndefined();
  await page.goto('./');
  await board(page, '15 Min.');

  // the opening scene: German title and help line
  await page.getByTestId('floor-opener').waitFor();
  await expect(page.getByTestId('floor-opener').locator('.card-kicker')).toHaveText('Hör dir eine Szene an');
  // ADR-0068: numbered steps instead of one help line (ADR-0082: shown as icons; each step's words stay its text)
  await expect(page.locator('[data-testid="floor-steps"], [data-testid="listen-steps"]').first().locator('li').first()).toHaveText(/^Tippe auf „Anhören“/);

  // guess first: blank, German instruction, "Prüfen", "Prüfen – ich bin unsicher", "Muster zeigen", "Weiß ich nicht"
  const pre = page.getByTestId('pretest');
  await walkUntil(page, 'ja', 'de', async () => (await pre.isVisible()) && (await pre.getByTestId('show-pattern').isVisible()));
  await expect(pre.getByTestId('task-title')).toHaveText('Ergänze den Satz');
  // ADR-0082: the instruction sentence is behind ⓘ
  await pre.getByTestId('card-info').click();
  await expect(pre.getByTestId('task-help')).toHaveText(/^Tippe den fehlenden Teil ein/);
  await pre.getByTestId('card-info-sheet').getByTestId('sheet-close').click();
  await pre.getByTestId('card-info-sheet').waitFor({ state: 'detached' });
  await expect(pre.locator('#answer')).toBeVisible();
  await expect(pre.getByRole('button', { name: 'Prüfen', exact: true })).toBeVisible();
  await expect(pre.getByRole('button', { name: 'Unsicher – prüfen', exact: true })).toBeVisible();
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
  await expect(card.getByRole('button', { name: "Not sure — check", exact: true })).toBeVisible();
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
    await walkUntil(page, lang, 'en', async () => (await pre.isVisible()) && (await pre.getByTestId('show-pattern').isVisible()) && (await pre.getByTestId('type-instead').isVisible()));
    // ADR-0047 addendum 4: the card opens with the pieces; the keyboard is one tap away
    await expect(pre.getByTestId('pieces')).toBeVisible();
    await pre.getByTestId('type-instead').click();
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
    await ensureTyping(page);
    await recall.locator('#answer').fill(await correctAnswer(page, lang));
    await recall.getByRole('button', { name: 'Check', exact: true }).click();
    await page.getByTestId('feedback').waitFor();
    expect(await lastEvent(page, lang, 'review')).toMatchObject({ hintsUsed: 1, rating: 2, evidenceWeight: 1, masteryEligible: false });
    await page.getByRole('button', { name: 'Next', exact: true }).click();

    // 2b) ADR-0069: the sentence meaning is hidden until tapped; a look is a hint → Hard (2), not mastery-eligible
    await walkUntil(page, lang, 'en', async () => (await recall.isVisible()) && (await recall.getByTestId('show-meaning').isVisible()));
    await expect(recall.getByTestId('task-meaning')).toHaveCount(0);
    await recall.getByTestId('show-meaning').click();
    await expect(recall.getByTestId('task-meaning')).toBeVisible();
    await expect(recall.getByTestId('show-meaning')).toHaveCount(0);
    await axe(page);
    await ensureTyping(page);
    await recall.locator('#answer').fill(await correctAnswer(page, lang));
    await recall.getByRole('button', { name: 'Check', exact: true }).click();
    await page.getByTestId('feedback').waitFor();
    expect(await lastEvent(page, lang, 'review')).toMatchObject({ hintsUsed: 1, rating: 2, masteryEligible: false });
    await page.getByRole('button', { name: 'Next', exact: true }).click();

    // 2c) ADR-0070 (ES proof): two neighbouring letters swapped is a typo → "Right — mind the spelling", Hard, TYPO
    if (lang === 'es') {
      // two different inner letters of the longest word: a swap in a short word may give another real word ("se" / "es"), which is no typo
      const longest = (x: string) => (x.match(/\p{L}+/gu) ?? []).sort((a, b) => b.length - a.length)[0] ?? '';
      const swapped = (x: string): string | undefined => {
        const w = longest(x);
        const k = [...w].findIndex((c, n) => n > 0 && n < w.length - 2 && c !== w[n + 1]);
        return w.length >= 6 && k > 0 ? x.replace(w, w.slice(0, k) + w[k + 1] + w[k] + w.slice(k + 2)) : undefined;
      };
      await walkUntil(page, lang, 'en', async () => (await recall.isVisible()) && (await recall.getAttribute('data-check')) === 'pack' && !!swapped(await correctAnswer(page, lang)));
      const typo = swapped(await correctAnswer(page, lang))!;
      await ensureTyping(page);
      await recall.locator('#answer').fill(typo);
      await recall.getByRole('button', { name: 'Check', exact: true }).click();
      await page.getByTestId('feedback').waitFor();
      await expect(page.getByTestId('feedback')).toContainText('Right — mind the spelling');
      expect(await lastEvent(page, lang, 'review')).toMatchObject({ correct: true, partial: 'minor', errorTags: ['TYPO'], rating: 2, masteryEligible: false });
      await page.getByRole('button', { name: 'Next', exact: true }).click();
    }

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
