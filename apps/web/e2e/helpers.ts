import { expect, type Locator, type Page } from '@playwright/test';

export const APP_ORIGIN = `http://localhost:${process.env.E2E_PORT ?? 4174}`;

/** Every request to another origin (TEST_PLAN E15). */
export function trackForeignRequests(page: Page): string[] {
  const foreign: string[] = [];
  page.on('request', (r) => {
    const u = r.url();
    if (!u.startsWith(APP_ORIGIN) && !u.startsWith('data:') && !u.startsWith('blob:')) foreign.push(u);
  });
  return foreign;
}

/** Reads every row of a store (test-only: e2e code may use browser APIs). */
/** One row by primary key (a full pack has tens of thousands of sentences: never dump c_contexts per answer). */
export async function getRow(page: Page, db: string, store: string, key: string): Promise<unknown> {
  return page.evaluate(
    ([dbName, storeName, k]) =>
      new Promise<unknown>((resolve, reject) => {
        const req = indexedDB.open(dbName!);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const d = req.result;
          if (!d.objectStoreNames.contains(storeName!)) {
            d.close();
            return resolve(undefined);
          }
          const one = d.transaction(storeName!, 'readonly').objectStore(storeName!).get(k!);
          one.onsuccess = () => {
            resolve(one.result);
            d.close();
          };
          one.onerror = () => reject(one.error);
        };
      }),
    [db, store, key],
  );
}

export async function dump(page: Page, db: string, store: string): Promise<unknown[]> {
  return page.evaluate(
    ([dbName, storeName]) =>
      new Promise<unknown[]>((resolve, reject) => {
        const req = indexedDB.open(dbName!);
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const d = req.result;
          if (!d.objectStoreNames.contains(storeName!)) {
            d.close();
            return resolve([]);
          }
          const all = d.transaction(storeName!, 'readonly').objectStore(storeName!).getAll();
          all.onsuccess = () => {
            resolve(all.result);
            d.close();
          };
          all.onerror = () => reject(all.error);
        };
      }),
    [db, store],
  );
}

export interface OnboardOpts {
  extraLangs?: { name: string; level: string; native?: boolean }[];
  packs: { id: string; role: 'study' | 'trial'; level?: string }[];
  /** end on "Check my level" instead of "Go to home". */
  placement?: boolean;
  /** ADR-0062 §4: keep the first-day tour (by default it is skipped, so a test starts on the plain Journal). */
  tour?: boolean;
}

/** Level pill text in the "I know a lot" list and in My languages: the pack labels ("A1", "N2 (≈ B1–B2)"). */
const levelPill = (l: string) => (l === 'beginner' ? 'Just starting' : l);

/** ADR-0086 tap 2: "New to it", or "I know a lot" → the pack's level label. */
export async function chooseStartLevel(page: Page, id: string, level: string | undefined): Promise<void> {
  if (!level || level === 'beginner' || level === 'Just starting') return page.getByTestId('start-level-new').click();
  await page.getByTestId('start-level-lot').click();
  await page.getByTestId(`level-${id}`).getByRole('button', { name: level, exact: true }).click();
}

/**
 * UI_SPEC §3.1 "3-tap start" (ADR-0086): Welcome → Board → the first pack's ticket card → level → the ticket →
 * "Skip for now" (tests start without a session) → the Journal. Further packs are added through My languages and the
 * languages you know through Settings → Languages you know (both moved out of the first run); `placement` then opens
 * "Check my level" for the study packs, as the old last step did.
 */
export async function onboard(page: Page, o: OnboardOpts): Promise<void> {
  const [first, ...rest] = o.packs;
  if (!first) throw new Error('onboard: at least one pack');
  // "Just try it" lives in My languages now (ADR-0089), so the first pack is always a study pack
  if (first.role === 'trial') throw new Error('onboard: the first pack must be a study pack');
  await page.goto('./');
  await page.getByTestId('start-board').click();
  await page.getByTestId(`pack-${first.id}`).click();
  await chooseStartLevel(page, first.id, first.level);
  await page.getByTestId('start-ticket').waitFor();
  await page.getByTestId('start-skip').click();
  await page.getByTestId('journal').waitFor();
  if (!o.tour) await skipTour(page);
  if (!rest.length && !o.extraLangs?.length && !o.placement) return;
  for (const p of rest) {
    await page.evaluate(() => (location.hash = '#/languages'));
    await page.getByRole('button', { name: 'Add a language' }).click();
    const sheet = page.getByTestId('add-lang');
    await sheet.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
    await sheet.getByTestId(`add-${p.id}`).click();
    if (p.role === 'trial') await sheet.getByRole('button', { name: 'Just try it', exact: true }).click();
    else await sheet.getByRole('button', { name: levelPill(p.level ?? 'beginner'), exact: true }).click();
    await sheet.getByRole('button', { name: 'Add', exact: true }).click();
    await page.getByTestId('lang-added').waitFor();
  }
  if (o.extraLangs?.length) {
    await page.evaluate(() => (location.hash = '#/settings/known'));
    for (const l of o.extraLangs) {
      await page.getByRole('button', { name: 'Add a language' }).click();
      const sheet = page.getByTestId('add-known');
      await sheet.getByLabel('Search languages').fill(l.name);
      // the sheet slides up (ADR-0048): a click during the slide can land its mousedown and mouseup on different spots
      // and be lost (CI flake in E3), so wait for the slide to end and for the sheet to close
      await sheet.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));
      await sheet.getByRole('button', { name: l.name, exact: true }).click();
      await sheet.waitFor({ state: 'detached' });
      await page.getByRole('group', { name: `Level: ${l.name}` }).getByRole('button', { name: l.level, exact: true }).click();
      await expect(page.getByRole('group', { name: `Level: ${l.name}` }).getByRole('button', { name: l.level, exact: true })).toHaveAttribute('aria-pressed', 'true');
    }
  }
  if (o.placement) {
    const study = o.packs.filter((p) => p.role === 'study').map((p) => p.id);
    await page.evaluate((h) => (location.hash = h), `#/placement/${study[0]}?then=${study.slice(1).join(',')}`);
    // UI_SPEC §3.4 (M4): length choice; the quick 5-minute check is preselected
    await page.getByRole('button', { name: 'Begin' }).click();
    return;
  }
  await page.evaluate(() => (location.hash = '#/'));
  await page.getByTestId('journal').waitFor();
}

/** ADR-0062 §4: the first-day tour shows on the first Journal of a new profile; "Skip the tour" ends it for good. */
export async function skipTour(page: Page): Promise<void> {
  const skip = page.getByTestId('tour-skip');
  await skip.waitFor();
  await skip.click();
  await page.getByTestId('tour').waitFor({ state: 'detached' });
}

/** Journal home: the place and sound pills live in a sheet behind the ticket's place chip (ADR-0056). */
export async function pickPlace(page: Page, place: string, sound?: string): Promise<void> {
  await page.getByTestId('place-chip').click();
  const sheet = page.getByTestId('place-sheet');
  await sheet.getByRole('button', { name: place, exact: true }).click();
  if (sound) await sheet.getByRole('button', { name: sound, exact: true }).click();
  await sheet.getByRole('button', { name: 'Done', exact: true }).click();
  await sheet.waitFor({ state: 'detached' });
}

/** Journal home (ADR-0056): the time choice is a ticket chip that opens a small sheet. */
export async function pickMinutes(page: Page, minutes: number | `${number} min`): Promise<void> {
  const label = typeof minutes === 'number' ? `${minutes} min` : minutes;
  const chip = page.getByTestId('time-chip');
  await chip.waitFor();
  if (((await chip.textContent()) ?? '').trim() === label) return;
  await chip.click();
  const sheet = page.getByTestId('time-sheet');
  await sheet.getByRole('button', { name: label, exact: true }).click();
  await sheet.getByRole('button', { name: 'Done', exact: true }).click();
  await sheet.waitFor({ state: 'detached' });
}

/** Journal home → Board: one tap straight into the lesson (ADR-0089); the lesson is on screen when this returns. */
export async function startSession(page: Page, minutes?: number): Promise<void> {
  if (minutes !== undefined) await pickMinutes(page, minutes);
  await page.getByTestId('start').click();
  await page.getByTestId('lesson').waitFor();
}

/** The end of a session at a place: the stamp moment → "Close the journal" → back on the Journal home. */
export async function closeStamp(page: Page): Promise<void> {
  await page.getByTestId('stamp-close').click();
  await page.getByTestId('journal').waitFor();
}

/** Journal home: "More for you" reveals quests, calendar, culture, story, exam practice and collectibles. */
export async function openMore(page: Page): Promise<void> {
  const t = page.getByTestId('home-more-toggle');
  if ((await t.getAttribute('aria-expanded')) !== 'true') await t.click();
}

/** Bottom tab bar (ADR-0056): Journal · Trip · Practice · Library · Me. */
export async function tab(page: Page, name: 'Journal' | 'Trip' | 'Practice' | 'Library' | 'Me'): Promise<void> {
  await page.getByTestId('tabbar').getByRole('button', { name, exact: true }).click();
}

/** ADR-0101: the Practice tab's "More" row unfolds every other way to practise (nothing is removed, one tap further). */
export async function openPracticeMore(page: Page): Promise<void> {
  const t = page.getByTestId('practice-more');
  if ((await t.getAttribute('aria-expanded')) !== 'true') await t.click();
}

/** ADR-0047/0058: cards start typed; when word pieces were opened, switch back to the typed input. */
export async function ensureTyping(page: Page): Promise<void> {
  await page.locator('#answer, [data-testid="type-instead"]').first().waitFor();
  const ti = page.getByTestId('type-instead');
  if (await ti.isVisible()) await ti.click();
  await page.locator('#answer').waitFor();
}

/** Types an answer into the current card (switching away from word pieces first). */
/** ADR-0088: "Copy the line" may start with word pieces (beginner on-ramp): switch to typing and return the field. */
export async function echoInput(page: Page): Promise<Locator> {
  const echo = page.getByTestId('floor-echo');
  await echo.locator('input, [data-testid="type-instead"]').first().waitFor();
  const ti = echo.getByTestId('type-instead');
  if (await ti.isVisible()) await ti.click();
  const input = echo.locator('input');
  await input.waitFor();
  return input;
}

export async function typeAnswer(page: Page, text: string): Promise<void> {
  await ensureTyping(page);
  await page.getByLabel('Your answer').fill(text);
}

/** Answers the current recall card correctly by reading its context from lang-<id> (target span). */
export async function correctAnswer(page: Page, lang: string, testId = 'recall'): Promise<string> {
  const card = page.getByTestId(testId);
  type Ctx = { id: string; text: string; unitIds: string[]; json: { targetSpan?: [number, number] } };
  const dbName = `lingua-worlds:lang-${lang}`;
  // the card can re-render between screens (seen on WebKit): read until its context id names a stored context
  let ctxId: string | null = null;
  let check: string | null = null;
  let ctx: Ctx | undefined;
  for (let k = 0; k < 50; k++) {
    await card.waitFor();
    ctxId = await card.getAttribute('data-context');
    check = await card.getAttribute('data-check');
    ctx = ctxId ? ((await getRow(page, dbName, 'c_contexts', ctxId)) as Ctx | undefined) : undefined;
    if (ctx) break;
    await page.waitForTimeout(100);
  }
  if (!ctx) throw new Error(`no stored context for card context ${String(ctxId)}`);
  if (check === 'pack') {
    const [a, b] = ctx.json.targetSpan ?? [0, ctx.text.length];
    return ctx.text.slice(a, b);
  }
  const unit = (await getRow(page, dbName, 'c_units', ctx.unitIds[0]!)) as { json: { record: { glosses?: Record<string, string> } } };
  const g = unit.json.record.glosses?.en ?? '';
  return g.split(/[;,/]/)[0]!.replace(/\(.*?\)/g, '').trim();
}

/** ADR-0072: a listening card (the opener's "listen, then answer", or the lesson's listening exercise) — Listen, answer
 * (first option, or a typed guess), Continue. Returns false when none is on screen. */
export async function answerListen(page: Page, o: { /** answer but leave the result on screen */ stay?: boolean } = {}): Promise<boolean> {
  const card = page.locator('[data-testid="opener-listen"], [data-testid="listen-card"]').first();
  if (!(await card.isVisible())) return false;
  if (await card.getByTestId('listen-result').isVisible()) {
    if (!o.stay) await card.getByTestId('listen-result').getByRole('button').last().click();
    return true;
  }
  const play = card.locator('[data-testid="floor-listen"], [data-testid="listen-play"]').first();
  if (await play.isVisible()) await play.click();
  const opts = card.getByTestId('listen-option');
  if (await opts.count()) {
    await expect(opts.first()).toBeEnabled({ timeout: 20_000 });
    await opts.first().click();
  } else {
    const input = card.locator('#listen-answer');
    await expect(input).toBeEnabled({ timeout: 20_000 });
    await input.fill('x');
    await card.locator('form button[type=submit]').click();
  }
  await card.getByTestId('listen-result').waitFor();
  if (!o.stay) await card.getByTestId('listen-result').getByRole('button').last().click();
  return true;
}

/** The lesson's opening scene: answered when it asks (ADR-0072), else Continue. */
export async function passOpener(page: Page): Promise<void> {
  await page.getByTestId('floor-opener').waitFor();
  if (!(await answerListen(page))) await page.getByTestId('floor-opener').getByRole('button', { name: 'Next', exact: true }).click();
}

/** Walks a running lesson to its first recall card (scene, intros, notices, pre-tests on the way). */
export async function toFirstRecall(page: Page): Promise<void> {
  for (let k = 0; k < 80 && !(await page.getByTestId('recall').isVisible()); k++) {
    if (await answerListen(page)) continue;
    for (const name of ['Next', 'Continue', 'Got it', "I don't know"]) {
      const b = page.getByRole('button', { name, exact: true });
      if (await b.isVisible()) {
        await b.click();
        break;
      }
    }
    const notice = page.getByTestId('notice');
    if ((await notice.isVisible()) && !(await notice.getByText('✓ Right').isVisible())) {
      const [lo, hi] = ((await notice.getAttribute('data-span')) ?? '0,0').split(',').map(Number);
      const segs = notice.locator('button.seg');
      for (let i = 0; i < (await segs.count()); i++) {
        const st = Number(await segs.nth(i).getAttribute('data-start'));
        if (st >= lo! && st < hi!) {
          await segs.nth(i).click();
          break;
        }
      }
    }
    await page.waitForTimeout(150);
  }
}

/** Runs the whole session; every other item is answered wrongly (exercises "Almost" + "I was right"). */
export async function runSession(page: Page, lang: string, opts: { onFloor?: (kind: string) => Promise<void>; /** every recall answered wrongly and sure (the re-ask bound, ALGORITHMS §9.4) */ allWrong?: boolean } = {}): Promise<{ items: number; sawIntro: boolean; floor: string[]; pretests: number; notices: number; introExamples: number; finished: boolean; reasks: number; bar: { now: number; max: number }[] }> {
  const floor: string[] = [];
  let introExamples = 0;
  let pretests = 0;
  let notices = 0;
  let items = 0;
  let sawIntro = false;
  let finished = false;
  let reasks = 0;
  /** the lesson progress bar at each recall card (UI_SPEC §3.3: never steps back) */
  const bar: { now: number; max: number }[] = [];
  for (let guard = 0; guard < 160; guard++) {
    if (await page.getByRole('heading', { name: 'Nice work' }).isVisible()) {
      finished = true;
      break;
    }
    // ADR-0056: a session at a place in the Journey shell ends on the stamp moment
    if (await page.getByTestId('stamp-moment').isVisible()) {
      finished = true;
      break;
    }
    // §11 soft break prompt (30/60-min sessions): dismissed
    if (await page.getByTestId('break-prompt').isVisible()) {
      floor.push('break');
      await page.getByRole('button', { name: 'Carry on' }).click();
      continue;
    }
    // §11 deep blocks: output is written (or spoken) then self-reviewed; capture keeps one phrase; others continue
    const out = page.getByTestId('deep-output');
    if (await out.isVisible()) {
      floor.push('deep-output');
      await opts.onFloor?.('deep-output');
      if ((await out.getAttribute('data-mode')) === 'write') await page.getByLabel('Your text').fill('test one. test two. test three.');
      await page.getByRole('button', { name: 'Look it over' }).click();
      await page.getByTestId('deep-selfreview').waitFor();
      await opts.onFloor?.('deep-selfreview');
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      continue;
    }
    if (await page.getByTestId('deep-capture').isVisible()) {
      floor.push('deep-capture');
      await page.getByLabel('Word or phrase').fill('test');
      await page.getByRole('button', { name: 'Keep', exact: true }).click();
      await page.getByTestId('deep-capture').getByRole('listitem').first().waitFor();
      await page.getByRole('button', { name: 'Next', exact: true }).click();
      continue;
    }
    let deepHit = false;
    for (const k of ['input', 'fluency', 'cando'] as const) {
      if (await page.getByTestId(`deep-${k}`).isVisible()) {
        floor.push(`deep-${k}`);
        await opts.onFloor?.(`deep-${k}`);
        await page.getByRole('button', { name: 'Next', exact: true }).click();
        deepHit = true;
        break;
      }
    }
    if (deepHit) continue;
    const gotIt = page.getByTestId('intro-next');
    if (await gotIt.isVisible()) {
      sawIntro = true;
      if (await page.getByTestId('intro-example').isVisible()) introExamples++;
      await gotIt.click();
      continue;
    }
    if (await page.getByTestId('pretest').isVisible()) {
      pretests++;
      await page.getByRole('button', { name: "I don't know" }).click();
      await page.getByTestId('pretest').waitFor({ state: 'detached' });
      continue;
    }
    const notice = page.getByTestId('notice');
    if (await notice.isVisible()) {
      if (await notice.getByRole('button', { name: 'Next', exact: true }).isVisible()) {
        await notice.getByRole('button', { name: 'Next', exact: true }).click();
        continue;
      }
      const [a, b] = ((await notice.getAttribute('data-span')) ?? '0,0').split(',').map(Number);
      const segs = notice.locator('button.seg');
      const n = await segs.count();
      for (let k = 0; k < n; k++) {
        // same rule as core noticeHit: the segment overlaps the span (it may start before it)
        const st = Number(await segs.nth(k).getAttribute('data-start'));
        const en = Number(await segs.nth(k).getAttribute('data-end'));
        if (st < b! && en > a!) {
          await segs.nth(k).click();
          break;
        }
      }
      notices++;
      await notice.getByText('✓ Right').waitFor();
      continue;
    }
    // §26.3 clean run before a deeper spiral pass: answered correctly and sure (so the new part follows)
    if (await page.getByTestId('cleanrun').isVisible()) {
      await page.getByLabel('Your answer').fill(await correctAnswer(page, lang, 'cleanrun'));
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await page.getByRole('button', { name: 'Next' }).click();
      continue;
    }
    if (await page.getByTestId('cleanrun-later').isVisible()) {
      await page.getByRole('button', { name: 'Next' }).click();
      continue;
    }
    const echo = page.getByTestId('floor-echo');
    if (await echo.isVisible()) {
      await (await echoInput(page)).fill((await echo.getAttribute('data-text')) ?? '');
      await page.getByRole('button', { name: 'Check', exact: true }).click();
      await page.getByRole('button', { name: /^(Next|Continue)$/ }).click();
      floor.push('echo');
      continue;
    }
    if (await page.getByTestId('listen-card').isVisible()) {
      floor.push('listen');
      await answerListen(page);
      continue;
    }
    if (await page.getByTestId('opener-listen').isVisible()) {
      floor.push('opener');
      await opts.onFloor?.('opener');
      await answerListen(page);
      continue;
    }
    for (const k of ['opener', 'natural', 'culture'] as const) {
      if (await page.getByTestId(`floor-${k}`).isVisible()) {
        // the screen may have changed since the listening checks above: a listening card has no Next yet
        if ((await page.getByTestId('listen-card').isVisible()) || (await page.getByTestId('opener-listen').isVisible())) break;
        floor.push(k);
        await opts.onFloor?.(k);
        await page.getByRole('button', { name: 'Next', exact: true }).click();
        break;
      }
    }
    const recall = page.getByTestId('recall');
    if (await recall.isVisible()) {
      if (opts.allWrong) {
        const pb = page.getByTestId('lesson-progress');
        bar.push({ now: Number(await pb.getAttribute('aria-valuenow')), max: Number(await pb.getAttribute('aria-valuemax')) });
        // the re-ask keeps "I don't know"; the first ask answers "zzz" sure (a misconception → one re-ask)
        const dontKnow = recall.getByRole('button', { name: "I don't know" });
        if ((await recall.getAttribute('data-reask')) === '1') {
          await expect(dontKnow).toBeVisible();
          reasks++;
          await dontKnow.click();
        } else {
          await typeAnswer(page, 'zzz');
          await page.getByRole('button', { name: 'Check', exact: true }).click();
        }
        items++;
        await page.getByTestId('feedback').waitFor();
        await page.getByRole('button', { name: 'Next' }).click();
        continue;
      }
      const wrong = items % 2 === 1;
      // wrong answers keep most letters of the right one (so "I was right" is offered: ≥ 50 % letter overlap), except the 4th item: "zzz" is
      // clearly unrelated and gets no override (ALGORITHMS §3 garbage guard)
      const garbage = items === 3;
      const right = await correctAnswer(page, lang);
      // ADR-0070: one extra letter on an answer of 4+ letters is a forgiven typo, so a wrong answer adds three. The "to" of a
      // verb's gloss is not part of the accepted answer ("fall"), so it is left out: "to fallzzz" shares under half with it
      const stem = right.replace(/^to /, '');
      const answer = !wrong ? right : garbage ? 'zzz' : [...stem].length >= 4 ? `${stem}zzz` : `${stem}z`;
      await typeAnswer(page, answer);
      await page.getByRole('button', { name: wrong ? "Not sure — check" : 'Check', exact: true }).click();
      items++;
      await page.getByTestId('feedback').waitFor();
      if (garbage) {
        await page.getByTestId('feedback').waitFor();
        await expect(page.getByTestId('was-right')).toHaveCount(0);
      } else if (wrong) {
        await page.getByRole('button', { name: 'I was right' }).click();
        await page.getByText('Counted as right.').waitFor();
      } else {
        await page.locator('[data-testid="feedback"][data-tone="ok"]').waitFor();
      }
      await page.getByRole('button', { name: 'Next' }).click();
      continue;
    }
    await page.waitForTimeout(100);
  }
  return { items, sawIntro, floor, pretests, notices, introExamples, finished, reasks, bar };
}

/** Leaves a running lesson the way a learner does (PRODUCT_REVIEW §7): X, then "End for now" in the close sheet.
 * A running lesson keeps its route on a hash change (browser back opens the sheet), so tests end it before `goto`. */
export async function endLesson(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'End session' }).click();
  await page.getByTestId('leave-sheet').getByRole('button', { name: 'End for now' }).click();
  await page.getByTestId('lesson').waitFor({ state: 'detached' });
}

/** The one language switcher (ADR-0048 addendum 2): top bar of every tab → sheet → a study language. */
export async function switchLang(page: Page, lang: string): Promise<void> {
  const sw = page.getByTestId('lang-switch');
  if ((await sw.getAttribute('data-lang')) === lang) return;
  await sw.click();
  await page.getByTestId('lang-sheet').getByTestId(`lang-${lang}`).click();
  await page.getByTestId('lang-sheet').waitFor({ state: 'detached' });
  await expect(page.getByTestId('lang-switch')).toHaveAttribute('data-lang', lang);
}

/** UI_SPEC §3.3 finish "{r} recalled": typed answers checked right (or "I was right"), from the event log; word-pieces
 * answers and voided events are not counted. */
export async function recalledCount(page: Page, lang: string): Promise<number> {
  const ev = (await dump(page, `lingua-worlds:lang-${lang}`, 'reviewLog')) as { id: string; kind: string; taskFormat?: string; correct?: boolean; overridden?: boolean; voidsEventId?: string }[];
  const voided = new Set(ev.map((e) => e.voidsEventId).filter(Boolean));
  return ev.filter((e) => e.kind === 'review' && !voided.has(e.id) && e.taskFormat !== 'pieces' && (e.correct || e.overridden)).length;
}


/** ADR-0074: a word tapped in the reader opens the small word card; this opens the full word sheet from it. */
export async function moreAboutWord(page: Page): Promise<void> {
  await page.getByTestId('word-card-more').click();
  await page.getByTestId('lookup').waitFor();
}

/** ADR-0100: the Trip keeps the city list, the course steps and the Mexican line folded under "All stops"; open it (once). */
export async function openAllStops(page: Page): Promise<void> {
  const all = page.getByTestId('trip-all');
  await all.waitFor();
  if ((await all.getAttribute('open')) === null) await page.getByTestId('trip-all-summary').click();
}

/** ADR-0100: Me keeps the collection and the level folded in rows; open them (the counts have loaded when they appear). */
export async function openMeRows(page: Page): Promise<void> {
  for (const id of ['me-collection', 'me-level']) {
    const d = page.getByTestId(id).first();
    await d.waitFor();
    if ((await d.getAttribute('open')) === null) await d.locator('summary').first().click();
  }
}
