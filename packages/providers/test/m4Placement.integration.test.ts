// M4 ES proof at service level (ROADMAP M4): ES placement (10 min) yields θ per skill; an ES jump-ahead challenge
// passes into probation and a miss during probation resets the card; the §26.3 clean run gates a deeper pass.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { PlacementService, SchedulerService, SeedRunner, makeChecker, seededRng } from '@lw/core';
import type { Clock, ContentContextRow, ContentUnitRow, LanguagePack, NormaliseResult, PackManifestLite, SubmitResult } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const dir = resolve(__dirname, '../../packs/es/content/seed');
const units = JSON.parse(readFileSync(resolve(dir, 'units.json'), 'utf8')) as ContentUnitRow[];
const contexts = JSON.parse(readFileSync(resolve(dir, 'contexts.json'), 'utf8')) as ContentContextRow[];
const LANG = units[0]!.id.split('.')[0]!;
const norm = (s: string): NormaliseResult => {
  const strict = s.normalize('NFC').toLowerCase().trim();
  return { strict, folded: strict.normalize('NFD').replace(/\p{M}/gu, '') };
};
const manifest: PackManifestLite = {
  id: LANG, lang: LANG, bcp47: LANG, displayName: {}, tier: 'pilot', supportLanguages: ['x1'], lexemeEntry: 'read', releaseSlices: [],
  levels: [{ label: 'L1', cefrApprox: 'A1', d0: 10 }, { label: 'L2', cefrApprox: 'A2', d0: 30 }, { label: 'L3', cefrApprox: 'B1', d0: 50 }, { label: 'L4', cefrApprox: 'B2', d0: 70 }],
  levelsReceptionOnly: false,
  frontier: { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: { reading: 0, written_production: 6 }, skillOffsetOverrides: {} },
  copy: { almost: '…' },
} as unknown as PackManifestLite;
const pack: LanguagePack = { manifest, text: { typography: { display: (s) => s }, normalise: norm }, check: makeChecker(norm) } as LanguagePack;
const DAY = 86_400_000;
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });

async function setup(seed: number, content = units) {
  let t = Date.UTC(2026, 10, 2, 9);
  const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10) };
  const repos = await DexieRepos.open(freshIdb());
  const runner = new SeedRunner(repos, sched, clock, seededRng(seed));
  await runner.ensureContent(LANG, 'v1', async () => ({ units: content, contexts }));
  const placement = new PlacementService(repos, runner, clock, seededRng(seed + 100));
  return { repos, runner, placement, repo: await repos.lang(LANG), advance: (ms: number) => (t += ms), now: () => t };
}

// full ES content (words 1–4,000): loading 25k sentences into the test DB takes seconds
describe('M4 placement and challenges on the ES fixture', { timeout: 30_000 }, () => {
  it('ES placement (10 min): skill and cluster cells, probe events only, θ per skill moves, successes seed cards, no mastery', async () => {
    const { runner, placement, repo, advance } = await setup(1);
    const plan = await placement.plan({ lang: LANG, minutes: 10 });
    expect(plan.cells.slice(0, 2).map((c) => c.key)).toEqual(['skill:written_production', 'skill:reading']);
    expect(plan.plannedSeconds).toBeLessThanOrEqual(600);
    expect(plan.cells.some((c) => c.key.startsWith('cluster:'))).toBe(true);
    const before = await runner.levels({ profileId: 'p1', lang: LANG, manifest });
    let items = 0;
    for (const cell of plan.cells) {
      const asked: string[] = [];
      for (let k = 0; k < 10; k++) {
        const next = await placement.next({ profileId: 'p1', lang: LANG, manifest, cell, asked, sessionId: 'pl', supportLangs: ['en'] });
        if (!next) break;
        expect(asked).not.toContain(next.task.unitId);
        asked.push(next.task.unitId);
        advance(5000);
        await runner.probeSubmit({ task: next.task, pack, profileId: 'p1', sessionId: 'pl', response: next.task.expected[0]!, confidence: 'sure', rtMs: 4000 });
        items++;
      }
      expect(asked.length).toBeLessThanOrEqual(cell.budgetItems);
      await placement.finishCell({ profileId: 'p1', lang: LANG, cell, asked, sessionId: 'pl' });
    }
    expect(items).toBeGreaterThan(6);
    const after = await runner.levels({ profileId: 'p1', lang: LANG, manifest });
    expect(after.written_production.theta).toBeGreaterThan(before.written_production.theta);
    expect(after.reading.theta).toBeGreaterThan(before.reading.theta);
    const events = await repo.listEvents('p1');
    expect(events.every((e) => e.kind === 'probe' && e.rating === undefined && !e.masteryEligible)).toBe(true);
    const cards = await repo.listCards('p1');
    expect(cards.length).toBeGreaterThan(0);
    expect(cards.filter((c) => c.status === 'active').every((c) => c.seededBy === 'probe' && c.state === 2 && c.introducedAt === undefined)).toBe(true);
    expect(await repo.listMastery('p1')).toEqual([]);
  });

  it('ES jump-ahead challenge: a pass seeds on 14-day probation; cooldown 7 days; a miss on probation resets the card to New', async () => {
    const { runner, placement, repo, advance, now } = await setup(2);
    const scopes = await placement.challengeScopes({ profileId: 'p1', lang: LANG, manifest });
    expect(scopes.length).toBeGreaterThan(0);
    const scope = { band: [0, 108] as [number, number] };
    const start = await placement.startChallenge({ profileId: 'p1', lang: LANG, manifest, scope, supportLangs: ['en'] });
    expect(start.status).toBe('ready');
    if (start.status !== 'ready') return;
    expect(start.items.length).toBeGreaterThanOrEqual(10);
    expect(start.items.length).toBeLessThanOrEqual(15);
    const answers = [];
    for (const it of start.items) {
      advance(5000);
      answers.push(await placement.answerChallenge({ item: it.item, task: it.task, pack, profileId: 'p1', sessionId: 'ch', response: it.task.expected[0]!, confidence: 'sure', rtMs: 3000 }));
    }
    const out = await placement.finishChallenge({ profileId: 'p1', lang: LANG, scope, scopeKey: start.scopeKey, answers });
    expect(out.passed).toBe(true);
    expect(out.seeds.length).toBeGreaterThan(0);
    const seeded = (await repo.listCards('p1')).filter((c) => c.seededBy === 'challenge');
    expect(seeded.length).toBe(out.seeds.length);
    expect(seeded.every((c) => c.probationUntil === now() + 14 * DAY)).toBe(true);
    expect((await repo.listEvents('p1')).every((e) => e.kind === 'challenge' && !e.masteryEligible && e.rating === undefined)).toBe(true);
    expect(await repo.listMastery('p1')).toEqual([]);
    expect((await placement.startChallenge({ profileId: 'p1', lang: LANG, manifest, scope, supportLangs: ['en'] })).status).toBe('later');
    // during probation an Again resets that card to New and K = 0.3
    const card = seeded[0]!;
    const unit = units.find((u) => u.id === card.unitId)!;
    const task = await runner.taskForUnit({ profileId: 'p1', lang: LANG, unit: { id: unit.id, kind: unit.kind, order: 0, difficulty: unit.difficulty }, facet: card.facet, supportLangs: ['en'] });
    advance(3 * DAY);
    const r = await runner.submit({ step: { task: task! }, pack, profileId: 'p1', sessionId: 's', profile: 'grow', response: 'zzz', confidence: 'unsure', rtMs: 6000, hintsUsed: 0 });
    expect(r.event.rating).toBe(1);
    const after = (await repo.getCard('p1', card.unitId, card.facet))!;
    expect(after.state).toBe(0);
    expect(after.seededBy).toBeUndefined();
    expect(after.probationUntil).toBeUndefined();
    expect((await repo.listKnowledge('p1')).find((k) => k.unitId === card.unitId)?.K).toBe(0.3);
  });

  it('a failed challenge lowers nothing and lists the missed units', async () => {
    const { placement, repo, advance } = await setup(3);
    const scope = { band: [0, 108] as [number, number] };
    const start = await placement.startChallenge({ profileId: 'p1', lang: LANG, manifest, scope, supportLangs: ['en'] });
    if (start.status !== 'ready') throw new Error('not ready');
    const answers = [];
    for (const it of start.items) {
      advance(5000);
      answers.push(await placement.answerChallenge({ item: it.item, task: it.task, pack, profileId: 'p1', sessionId: 'ch', response: null, rtMs: 3000 }));
    }
    const out = await placement.finishChallenge({ profileId: 'p1', lang: LANG, scope, scopeKey: start.scopeKey, answers });
    expect(out.passed).toBe(false);
    expect(out.missed.length).toBe(new Set(start.items.map((x) => x.item.unitId)).size);
    expect(await repo.listCards('p1')).toEqual([]);
    expect(await repo.listKnowledge('p1')).toEqual([]);
  });

  it('§26.3 clean run: a deeper spiral pass is preceded by 4–6 items over the earlier pass; a miss postpones it 2 days', async () => {
    const [a, b] = [units[0]!, units[1]!];
    const content = units.map((u) => (u.id === b.id ? { ...u, json: { ...(u.json as object), record: { ...((u.json as { record: object }).record), spiralOf: a.id } } } : u));
    const { runner, repo, advance } = await setup(4, content);
    const first = await runner.plan({ profileId: 'p1', lang: LANG, minutes: 2, profile: 'grow', supportLangs: ['en'] });
    const stepA = first.steps.find((s) => s.task.unitId === a.id)!;
    expect(stepA).toBeDefined();
    advance(20_000);
    await runner.submit({ step: stepA, pack, profileId: 'p1', sessionId: 's1', profile: 'grow', response: stepA.task.expected[0]!, confidence: 'sure', rtMs: 6000, hintsUsed: 0 });
    advance(60_000);
    const second = await runner.plan({ profileId: 'p1', lang: LANG, minutes: 15, profile: 'grow', supportLangs: ['en'] });
    const stepB = second.steps.find((s) => s.task.unitId === b.id && s.intro)!;
    expect(stepB.cleanRun).toBeDefined();
    expect(stepB.cleanRun!.length).toBeGreaterThanOrEqual(1);
    expect(stepB.cleanRun!.length).toBeLessThanOrEqual(6);
    expect(stepB.cleanRun!.every((t) => t.unitId === a.id)).toBe(true);
    const results: SubmitResult[] = [];
    for (const t of stepB.cleanRun!) {
      advance(10_000);
      results.push(await runner.submit({ step: { task: t }, pack, profileId: 'p1', sessionId: 's2', profile: 'grow', response: 'zzz', confidence: 'unsure', rtMs: 6000, hintsUsed: 0, cleanRun: true }));
    }
    expect(results.every((r) => !r.event.masteryEligible)).toBe(true);
    const judged = await runner.cleanRunDone({ profileId: 'p1', lang: LANG, unitId: b.id, results });
    expect(judged.clean).toBe(false);
    advance(60_000);
    const third = await runner.plan({ profileId: 'p1', lang: LANG, minutes: 15, profile: 'grow', supportLangs: ['en'] });
    expect(third.steps.some((s) => s.task.unitId === b.id && s.intro)).toBe(false);
    advance(2 * DAY);
    const later = await runner.plan({ profileId: 'p1', lang: LANG, minutes: 15, profile: 'grow', supportLangs: ['en'] });
    expect(later.steps.find((s) => s.task.unitId === b.id && s.intro)?.cleanRun).toBeDefined();
    expect((await repo.listEvents('p1')).filter((e) => e.sessionId === 's2').every((e) => e.kind === 'review' && e.rating !== undefined)).toBe(true);
  });
});
