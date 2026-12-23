// ADR-0064 (UI_SPEC §3.19, §3.17a): Practice → "Your mistakes" lists recent misses (what was written, the right forms,
// the why in the app language) calmly; "Practise these" asks each point in ANOTHER sentence; a right answer there moves
// it to "Got it since". The Library's chosen level offers grammar and vocabulary rounds (only that level's met units),
// the level quiz and the level test; Practice → "Practise by level" reaches the same. es is the proof (golden rule 2),
// fr and ja too, at 412 × 839 and 412 × 500, axe on every screen; no red, mastery untouched.
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { correctAnswer, dump, onboard, tab, openPracticeMore } from './helpers';

const PACKS = [
  { lang: 'es', level: 'beginner', name: 'español' },
  { lang: 'fr', level: 'B1', name: 'français' },
  { lang: 'ja', level: 'N2 (≈ B1–B2)', name: '日本語' },
];
const DAY = 86_400_000;
type Unit = { id: string; kind: string; difficulty: number; clusterId?: string };
type Ctx = { id: string; text: string; unitIds: string[]; heldOut: boolean; heldOutFor?: string[] };

async function axe(page: Page) {
  // entrance animations fade cards and chips in: measure contrast once the finite ones have finished
  await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity));
  const r = await new AxeBuilder({ page }).analyze();
  expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.help} ${v.nodes.map((n) => n.target.join(" ") + " " + (n.failureSummary ?? "")).join(" | ")}`)).toEqual([]);
}

async function put(page: Page, db: string, store: string, rows: unknown[]): Promise<void> {
  await page.evaluate(
    ([dbName, storeName, data]) =>
      new Promise<void>((res, rej) => {
        const req = indexedDB.open(dbName as string);
        req.onerror = () => rej(req.error);
        req.onsuccess = () => {
          const d = req.result;
          const tx = d.transaction(storeName as string, 'readwrite');
          for (const r of data as unknown[]) tx.objectStore(storeName as string).put(r);
          tx.oncomplete = () => (d.close(), res());
          tx.onerror = () => rej(tx.error);
        };
      }),
    [db, store, rows] as const,
  );
}

const levelsOf = (lang: string) => (JSON.parse(readFileSync(new URL(`../../../packages/packs/${lang}/content/library/meta.json`, import.meta.url), "utf8")) as { levels: { label: string; upTo: number }[] }).levels;
const levelOf = (d: number, levels: { label: string; upTo: number }[]) => [...levels].sort((a, b) => a.upTo - b.upTo).find((l) => d <= l.upTo)?.label ?? levels[levels.length - 1]!.label;

/** Every grammar unit and word met (active entry card), and three misses on grammar units of different clusters: the
 * oldest an "I don't know" in the pretest (empty answer), the other two typed. */
async function seed(page: Page, lang: string): Promise<{ missed: Map<string, string>; units: Unit[] }> {
  const db = `lingua-worlds:lang-${lang}`;
  const profileId = ((await dump(page, 'lingua-worlds:core', 'profiles')) as { id: string }[])[0]!.id;
  await expect.poll(async () => (await dump(page, db, 'c_units')).length, { timeout: 15_000 }).toBeGreaterThan(0);
  const units = (await dump(page, db, 'c_units')) as Unit[];
  // ADR-0097: the device keeps few sentences; fetch the hosted pieces of the first grammar units of each cluster, as a lesson would
  const hosted = ((await dump(page, db, 'c_meta')) as { key: string; value?: { ver: string; unit: Record<string, number> } }[]).find((m) => m.key === 'shards')?.value;
  if (hosted) {
    const firstOfCluster = new Map<string, string>();
    for (const u of units) if (u.kind === 'grammar' && u.clusterId && !firstOfCluster.has(u.clusterId)) firstOfCluster.set(u.clusterId, u.id);
    const pieces = [...new Set([...firstOfCluster.values()].slice(0, 12).map((id) => hosted.unit[id]).filter((n): n is number => n !== undefined))];
    for (const n of pieces) {
      const rows = await page.evaluate(async ([l, v, k]) => (await fetch(`./content/${l}/${v}/s${k}.json`)).json(), [lang, hosted.ver, n] as const);
      await put(page, db, 'c_contexts', rows as unknown[]);
    }
  }
  const contexts = (await dump(page, db, 'c_contexts')) as Ctx[];
  const now = Date.now();
  const card = (u: Unit) => ({ profileId, unitId: u.id, facet: u.kind === 'grammar' ? 'W' : 'R', status: 'active', state: 2, due: now + 5 * DAY, stability: 5, difficulty: 5, elapsedDays: 1, scheduledDays: 5, reps: 2, lapses: 0, learningSteps: 0, lastReview: now - DAY, schedulerVersion: 'e2e', paramsGroup: 'default', lapseRescueOffered: 0, updatedAt: now });
  await put(page, db, 'cards', units.map(card));
  const practice = (u: Unit) => contexts.filter((c) => c.unitIds[0] === u.id && !c.heldOut && !c.heldOutFor?.length);
  const seen = new Set<string | undefined>();
  const picks = units.filter((u) => u.kind === 'grammar' && practice(u).length >= 3 && !seen.has(u.clusterId) && seen.add(u.clusterId)).slice(0, 3);
  expect(picks).toHaveLength(3);
  const missed = new Map<string, string>();
  const events = picks.map((u, k) => {
    const c = practice(u)[0]!;
    missed.set(u.id, c.id);
    const ts = now - (3 - k) * 3_600_000;
    return { id: `0190e2e0-0000-7000-8000-00000000000${k}`, profileId, lang, ts, dayKey: new Date(ts).toISOString().slice(0, 10), deviceId: 'e2e', kind: k === 0 ? 'pretest' : 'review', unitId: u.id, facet: 'W', taskType: 'seed-cloze', contextId: c.id, mode: 'screen', taskFormat: 'typedShort', response: { text: k === 0 ? '' : 'zzz' }, correct: false, confidence: 'unsure', rtMs: 5000, hintsUsed: 0, rating: 1, evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'e2e' };
  });
  await put(page, db, 'reviewLog', events);
  return { missed, units };
}

/** Answers the drill cards to the end: the first one right (from the pack data), the rest with a calm miss. */
async function answerRound(page: Page, lang: string, onCard: (ctxId: string) => void): Promise<number> {
  let k = 0;
  while (await page.getByTestId('drill').isVisible().catch(() => false)) {
    const ctxId = (await page.getByTestId('drill').getAttribute('data-context'))!;
    onCard(ctxId);
    const answer = k === 0 ? await correctAnswer(page, lang, 'drill') : 'zzz';
    await page.getByLabel('Your answer').fill(answer);
    await page.getByTestId('drill').getByRole('button', { name: 'Check', exact: true }).click();
    await page.getByTestId('feedback').waitFor();
    // calm: no red verdict
    const color = await page.getByTestId('feedback').locator('.fb-head strong').evaluate((el) => getComputedStyle(el).color);
    expect(color).not.toMatch(/^rgb\(2[0-5]\d, [0-4]?\d, [0-4]?\d\)$/);
    if (k === 0) await axe(page);
    const leave = page.getByRole('button', { name: /Not now/ });
    if (await leave.isVisible()) await leave.click();
    await page.getByTestId('drill-next').click();
    k++;
    await page.locator('[data-testid="drill"], [data-testid="drill-done"]').first().waitFor();
  }
  return k;
}

for (const height of [839, 500])
  for (const p of PACKS)
    test(`${p.lang} mistakes list, Practise these and level practice at 412 × ${height}`, async ({ page }) => {
      test.setTimeout(180_000);
      await page.setViewportSize({ width: 412, height });
      await onboard(page, { packs: [{ id: p.lang, role: 'study', level: p.level }] });
      await tab(page, 'Practice');
  await openPracticeMore(page);
      await page.getByTestId('practice-mistakes').click();
      await expect(page.getByTestId('mistakes-empty')).toBeVisible();
      await axe(page);
      const { missed, units } = await seed(page, p.lang);
      await page.getByRole('button', { name: 'Back', exact: true }).click();
      await openPracticeMore(page);
      await page.getByRole('button', { name: `Your mistakes · ${p.name}` }).click();
      const groups = page.getByTestId('mistake-group');
      await expect(groups).toHaveCount(3);
      // newest first; what was written, the right forms (target language), the why in the app language
      await expect(groups.first()).toHaveAttribute('data-unit', [...missed.keys()][2]!);
      for (let k = 0; k < 3; k++) {
        const g = groups.nth(k);
        // the oldest (last shown) was an "I don't know" in the pretest
        if (k === 2) await expect(g.getByTestId('mistake-dont-know')).toHaveText("You said: I don't know");
        else await expect(g.getByTestId('your-answer')).toHaveText('Your answer: zzz');
        await expect(g.getByTestId('answer-line').first()).not.toBeEmpty();
        await expect(g.getByTestId('mistake-why')).toHaveAttribute('lang', 'en');
      }
      await expect(page.locator('body')).not.toContainText(/overdue|wrong \d|\d+ mistakes/i);
      await axe(page);

      await page.getByTestId('mistakes-practise').click();
      await page.getByTestId('drill').waitFor();
      await axe(page);
      const asked = await answerRound(page, p.lang, (ctxId) => {
        expect([...missed.values()], 'never the sentence just missed').not.toContain(ctxId);
      });
      expect(asked).toBe(3);
      await expect(page.getByTestId('drill-done')).toBeVisible();
      await axe(page);
      const log = (await dump(page, `lingua-worlds:lang-${p.lang}`, 'reviewLog')) as { kind: string; contextId: string; unitId: string; correct: boolean }[];
      const roundEvents = log.filter((e) => e.kind === 'review' && missed.has(e.unitId) && e.contextId !== missed.get(e.unitId));
      expect(roundEvents).toHaveLength(3);
      expect(roundEvents.filter((e) => e.correct)).toHaveLength(1);
      expect(await dump(page, `lingua-worlds:lang-${p.lang}`, 'mastery')).toEqual([]);
      await page.getByRole('button', { name: 'Close', exact: true }).last().click();
      // the one answered right in another sentence moved to "Got it since"
      await expect(page.getByTestId('mistakes-fixed')).toBeVisible();
      await expect(groups).toHaveCount(2);

      // Library: choose the first level → practise grammar (only that level's met units), the level quiz, the level test
      const levels = levelsOf(p.lang);
      const label = levels.find((l) => units.some((u) => u.kind === 'grammar' && levelOf(u.difficulty, levels) === l.label))!.label;
      await tab(page, 'Library');
      await page.getByTestId('shelf-levels').click();
      await page.getByTestId(`lib-level-${label}`).click();
      const actions = page.getByTestId('level-actions');
      await expect(actions).toHaveAttribute('data-level', label);
      await axe(page);
      await actions.getByTestId('level-grammar').click();
      await page.getByTestId('drill').waitFor();
      const contexts = (await dump(page, `lingua-worlds:lang-${p.lang}`, 'c_contexts')) as Ctx[];
      const ctxId = (await page.getByTestId('drill').getAttribute('data-context'))!;
      const unit = units.find((u) => u.id === contexts.find((c) => c.id === ctxId)!.unitIds[0])!;
      expect(unit.kind).toBe('grammar');
      expect(levelOf(unit.difficulty, levels)).toBe(label);
      await axe(page);
      await page.getByRole('button', { name: 'Close', exact: true }).first().click();
      await expect(page.getByTestId('level-actions')).toBeVisible();
      if (await actions.getByTestId('level-quiz').isVisible()) {
        await actions.getByTestId('level-quiz').click();
        await page.locator('[data-testid="quiz-item"], [data-testid="quiz-empty"]').first().waitFor();
        await page.goBack();
      }
      await page.getByTestId('level-actions').getByTestId('level-test').click();
      await page.locator('[data-testid="challenge"], [data-testid="challenge-later"], .screen').first().waitFor();
      await expect(page).toHaveURL(new RegExp(`#/challenge/${p.lang}/`));
      await axe(page);
      await page.goBack();

      // Practice → Practise by level reaches the same actions for every level
      await tab(page, 'Practice');
  await openPracticeMore(page);
      await page.getByTestId('practice-levels').click();
      await expect(page.getByTestId('level-actions')).toHaveCount(levels.length);
      await axe(page);
    });
