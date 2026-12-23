// ADR-0108 revise a level, on the ES pack and on fr and ja (golden rule 2): a level round also asks untaught units; right,
// typed and sure makes one known (entry card seeded, no new-item of the day used), anything weaker does not; a miss makes
// no card and comes back from the next day; nothing is mastery-eligible or opens a city; the log replays to the cards.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { BackupService, DrillService, REVISE, REVISE_LEVEL, ReplayService, SchedulerService, SeedRunner, introduceUnit, levelUnitIds, makeChecker, parseBundle, seedUnitOf, seededRng, spreadDays } from '@lw/core';
import type { Clock, ContentContextRow, ContentUnitRow, LanguagePack, LevelReviseRound, LibraryLevelBand, NormaliseResult, PackManifestLite, SessionStep } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const sha = async (s: string) => createHash('sha256').update(s).digest('hex');
const load = (pack: string) => {
  const root = resolve(__dirname, `../../packs/${pack}/content`);
  const read = <T>(f: string) => JSON.parse(readFileSync(resolve(root, f), 'utf8')) as T;
  const units = read<ContentUnitRow[]>('seed/units.json');
  return { units, contexts: read<ContentContextRow[]>('seed/contexts.json'), levels: read<{ levels: LibraryLevelBand[] }>('library/meta.json').levels, lang: units[0]!.id.split('.')[0]! };
};
const PACKS = { es: load('es'), fr: load('fr'), ja: load('ja') };
const norm = (s: string): NormaliseResult => {
  const strict = s.normalize('NFC').toLowerCase().trim();
  return { strict, folded: strict.normalize('NFD').replace(/\p{M}/gu, '') };
};
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });
const DAY = 86_400_000;
const T0 = Date.UTC(2026, 11, 1, 9);

async function setup(seed: number, packId: keyof typeof PACKS = 'es') {
  const { units, contexts, levels, lang } = PACKS[packId];
  let t = T0;
  const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10) };
  const manifest = { id: lang, lang, bcp47: lang, displayName: {}, tier: 'pilot', supportLanguages: ['en'], lexemeEntry: 'read', releaseSlices: [], levels: [], levelsReceptionOnly: false, frontier: { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: { reading: 0, written_production: 6 }, skillOffsetOverrides: {} }, copy: { almost: '…' } } as unknown as PackManifestLite;
  const pack: LanguagePack = { manifest, text: { typography: { display: (s) => s }, normalise: norm }, check: makeChecker(norm) } as LanguagePack;
  const repos = await DexieRepos.open(freshIdb());
  const rng = seededRng(seed);
  const runner = new SeedRunner(repos, sched, clock, rng);
  await runner.ensureContent(lang, 'v1', async () => ({ units, contexts }));
  const repo = await repos.lang(lang);
  const drill = new DrillService(repos, runner, sched, clock, rng);
  const level = levels[0]!.label;
  const round = (label = level) => drill.levelReviseRound({ profileId: 'p1', lang, supportLangs: ['en'], levels, label });
  const answer = (step: SessionStep, sessionId: string, how: 'sure' | 'unsure' | 'wrong' | 'hint' | 'pieces' = 'sure') =>
    drill.reviseAnswer({ step: how === 'pieces' ? { ...step, pieces: { options: [], join: ' ' as never } } : step, pack, profileId: 'p1', sessionId, profile: 'grow', response: how === 'wrong' ? 'zzzz qqq' : step.task.expected[0]!, confidence: how === 'unsure' || how === 'wrong' ? 'unsure' : 'sure', rtMs: 4000, hintsUsed: how === 'hint' ? 1 : 0, context: 'home', ...(how === 'pieces' ? { format: 'pieces' as const } : {}) });
  const replayed = async () => {
    const [events, live] = await Promise.all([repo.listEvents('p1'), repo.listCards('p1')]);
    const rebuilt = new ReplayService(sched).rebuild(live, events);
    const pick = (c: (typeof live)[number]) => ({ k: `${c.unitId}|${c.facet}`, status: c.status, state: c.state, s: c.stability, d: c.difficulty, reps: c.reps, lapses: c.lapses, due: c.due, last: c.lastReview, seededBy: c.seededBy, probationUntil: c.probationUntil, introducedAt: c.introducedAt });
    return { live: live.map(pick), rebuilt: rebuilt.map(pick) };
  };
  return { units, contexts, levels, lang, level, manifest, pack, repos, repo, runner, drill, clock, round, answer, replayed, advance: (ms: number) => (t += ms) };
}

describe('ADR-0108 every level of every pack', { timeout: 300_000 }, () => {
  for (const id of ['es', 'fr', 'ja'] as const) {
    it(`${id}: a brand-new learner gets a full first round of each level, all untaught, each unit once`, async () => {
      const x = await setup(11, id);
      for (const l of x.levels) {
        const r = await x.round(l.label);
        const ids = r.steps.map((s) => s.task.unitId);
        const inLevel = new Set(levelUnitIds(x.units, x.levels, l.label));
        expect(ids.length, `${id} ${l.label}`).toBe(REVISE.items);
        expect(new Set(ids).size).toBe(ids.length);
        for (const u of ids) expect(inLevel.has(u)).toBe(true);
        expect(r.steps.every((s) => s.unmet === true && s.task.expected[0])).toBe(true);
        expect(r).toMatchObject({ level: l.label, learned: 0, met: 0 });
        expect(r.total).toBeGreaterThan(REVISE.items);
        expect(r.useful).toBe(r.total);
        expect(Object.keys(r.labels).sort()).toEqual([...ids].sort());
      }
    });
  }
});

describe('ADR-0108 answers', { timeout: 300_000 }, () => {
  it('right, typed and sure = known: entry card seeded on probation, no new item of the day, no city, never eligible', async () => {
    const x = await setup(1);
    const r = await x.round();
    const step = r.steps[0]!;
    const a = await x.answer(step, r.sessionId);
    expect(a.known).toBe('yes');
    expect(a.event).toMatchObject({ kind: 'challenge', origin: 'revise', masteryEligible: false, evidenceWeight: 1 });
    expect(a.event.fsrsAfter).toBeDefined();
    const cards = (await x.repo.listCards('p1')).filter((c) => c.unitId === step.task.unitId);
    const entry = cards.find((c) => c.facet === step.task.facet)!;
    expect(entry).toMatchObject({ status: 'active', state: 2, stability: 10, seededBy: 'challenge', due: T0 + (10 + spreadDays(step.task.unitId)) * DAY, probationUntil: T0 + (14 + spreadDays(step.task.unitId)) * DAY });
    expect(a.cardAfter).toEqual(entry);
    for (const c of cards) {
      expect(c.introducedAt).toBeUndefined();
      if (c !== entry) expect(c.status).toBe('locked');
    }
    expect((await x.round()).learned).toBe(1);
    expect((await x.runner.unitStatuses({ profileId: 'p1', lang: x.lang }))[step.task.unitId]).toBe('learning');
    // the general round may review it later, and still opens no city with it
    x.advance(60 * DAY);
    const general = await x.drill.reviseRound({ profileId: 'p1', lang: x.lang, supportLangs: ['en'] });
    expect(general.steps.map((s) => s.task.unitId)).toContain(step.task.unitId);
    const g = await x.answer(general.steps[0]!, general.sessionId);
    expect(g.event).toMatchObject({ kind: 'review', origin: 'revise', masteryEligible: false });
    expect(g.known).toBeUndefined();
    expect((await x.runner.cityOpening({ profileId: 'p1', lang: x.lang, manifest: x.manifest })).progress).toBe(0);
    expect(await x.repo.listMastery('p1')).toEqual([]);
    const c = await x.replayed();
    expect(c.rebuilt).toEqual(c.live);
  });

  it('almost (unsure, hint or pieces) makes no card; almost again the same day is not known, on another day it is', async () => {
    const x = await setup(2);
    const r = await x.round();
    for (const [k, how] of (['unsure', 'hint', 'pieces'] as const).entries()) {
      const a = await x.answer(r.steps[k]!, r.sessionId, how);
      expect(a.known, how).toBe('almost');
      expect(a.cardAfter).toBeUndefined();
      expect(a.event.evidenceWeight).toBe(how === 'pieces' ? 0.5 : 1);
    }
    expect(await x.repo.listCards('p1')).toEqual([]);
    const step = r.steps[0]!;
    // same day, another round: not offered again, and even answered again it stays unknown
    expect((await x.round()).steps.map((s) => s.task.unitId)).not.toContain(step.task.unitId);
    expect((await x.answer(step, 'other', 'unsure')).known).toBe('almost');
    expect(await x.repo.listCards('p1')).toEqual([]);
    x.advance(DAY);
    const next = await x.round();
    const back = next.steps.find((s) => s.task.unitId === step.task.unitId)!;
    expect(back.unmet).toBe(true);
    expect((await x.answer(back, next.sessionId, 'unsure')).known).toBe('yes');
    expect((await x.repo.listCards('p1')).some((c) => c.unitId === step.task.unitId && c.status === 'active')).toBe(true);
  });

  it('a miss makes no card; the re-ask is practice only; it returns from the next day, in another sentence, until known', async () => {
    const x = await setup(3);
    const r = await x.round();
    const step = r.steps[0]!;
    const miss = await x.answer(step, r.sessionId, 'wrong');
    expect(miss.known).toBe('no');
    expect(miss.event).toMatchObject({ kind: 'challenge', correct: false, origin: 'revise' });
    const retry = (await x.drill.reviseRetry({ profileId: 'p1', lang: x.lang, supportLangs: ['en'], unitId: step.task.unitId, facet: step.task.facet, contextId: step.task.contextId, unmet: true }))!;
    expect(retry).toMatchObject({ reask: true, unmet: true });
    expect(retry.task.text).not.toBe(step.task.text);
    const again = await x.answer(retry, r.sessionId);
    expect(again.known).toBe('almost');
    expect(again.event).toMatchObject({ kind: 'exposure', evidenceWeight: 0, origin: 'revise' });
    expect(await x.repo.listCards('p1')).toEqual([]);
    expect((await x.runner.unitStatuses({ profileId: 'p1', lang: x.lang }))[step.task.unitId] ?? 'new').toBe('new');
    expect((await x.runner.cityOpening({ profileId: 'p1', lang: x.lang, manifest: x.manifest })).progress).toBe(0);
    expect((await x.round()).steps.map((s) => s.task.unitId)).not.toContain(step.task.unitId);
    x.advance(DAY);
    const next = await x.round();
    const back = next.steps.find((s) => s.task.unitId === step.task.unitId)!;
    expect(back).toBeDefined();
    expect(back.task.text).not.toBe(retry.task.text); // not the sentence asked last
    // the re-ask did not count as the earlier "almost": unsure today is only almost
    expect((await x.answer(back, next.sessionId, 'unsure')).known).toBe('almost');
    x.advance(DAY);
    const third = await x.round();
    expect((await x.answer(third.steps.find((s) => s.task.unitId === step.task.unitId)!, third.sessionId)).known).toBe('yes');
  });

  it('met units keep the normal review path; the log (with a probation miss) replays to the card cache and survives a backup', async () => {
    const x = await setup(4);
    const inLevel = new Set(levelUnitIds(x.units, x.levels, x.level));
    const taught = x.units.filter((u) => inLevel.has(u.id) && u.kind === 'lexeme').slice(0, 2);
    for (const u of taught) {
      await x.repo.putCards(introduceUnit(seedUnitOf(u), 'p1', x.clock.now()));
      const task = (await x.runner.taskForUnit({ profileId: 'p1', lang: x.lang, unit: seedUnitOf(u), facet: 'R', supportLangs: ['en'] }))!;
      await x.runner.submit({ step: { task }, pack: x.pack, profileId: 'p1', sessionId: 'lesson', profile: 'grow', response: task.expected[0]!, confidence: 'sure', rtMs: 4000, hintsUsed: 0 });
    }
    const before = (await x.runner.cityOpening({ profileId: 'p1', lang: x.lang, manifest: x.manifest })).progress;
    x.advance(20 * DAY);
    const r = await x.round();
    expect(r.met).toBe(2);
    expect(r.steps.filter((s) => !s.unmet)).toHaveLength(2);
    expect(r.steps.filter((s) => s.unmet)).toHaveLength(REVISE.items - 2);
    for (const s of r.steps) {
      const a = await x.answer(s, r.sessionId);
      expect(a.event.masteryEligible).toBe(false);
      expect(a.event.origin).toBe('revise');
      if (s.unmet) expect(a.known).toBe('yes');
      else expect(a.cardBefore && a.cardAfter).toBeTruthy();
    }
    expect((await x.runner.cityOpening({ profileId: 'p1', lang: x.lang, manifest: x.manifest })).progress).toBe(before);
    // a seeded card missed inside its probation goes back to New, live and in the replay
    const seeded = r.steps.find((s) => s.unmet)!;
    x.advance((11 + spreadDays(seeded.task.unitId)) * DAY);
    const miss = await x.drill.reviseAnswer({ step: { task: seeded.task }, pack: x.pack, profileId: 'p1', sessionId: 'later', profile: 'grow', response: 'zzzz', confidence: 'unsure', rtMs: 4000, hintsUsed: 0 });
    expect(miss.cardAfter).toMatchObject({ state: 0, stability: 0 });
    const c = await x.replayed();
    expect(c.rebuilt).toEqual(c.live);
    // export → import into an empty device
    const bundle = await new BackupService(x.repos, sched, sha, x.clock, '0.1.0').export();
    const other = await DexieRepos.open(freshIdb());
    const parsed = await parseBundle(JSON.stringify(bundle), sha);
    if (!parsed.ok) throw new Error(parsed.error);
    await new BackupService(other, sched, sha, x.clock, '0.1.0').import(parsed.bundle);
    const lo = await other.lang(x.lang);
    expect(await lo.listEvents('p1')).toEqual(await x.repo.listEvents('p1'));
    const key = (cs: Awaited<ReturnType<typeof lo.listCards>>) => cs.map((k) => `${k.unitId}|${k.facet}|${k.state}|${k.stability}|${k.due}|${k.seededBy}`).sort();
    expect(key(await lo.listCards('p1'))).toEqual(key(await x.repo.listCards('p1')));
  });

  it('property: over several days, rounds stay in the level, once per unit, keep the fresh share and are never eligible', async () => {
    await fc.assert(
      fc.asyncProperty(fc.integer({ min: 1, max: 1e6 }), fc.array(fc.array(fc.constantFrom('sure', 'unsure', 'wrong', 'hint'), { minLength: 5, maxLength: 5 }), { minLength: 2, maxLength: 4 }), async (seed, days) => {
        const x = await setup(seed);
        const inLevel = new Set(levelUnitIds(x.units, x.levels, x.level));
        const seen = new Set<string>();
        for (const hows of days) {
          const r: LevelReviseRound = await x.round();
          const ids = r.steps.map((s) => s.task.unitId);
          expect(ids.length).toBeLessThanOrEqual(REVISE.items);
          expect(new Set(ids).size).toBe(ids.length);
          expect(ids.every((u) => inLevel.has(u))).toBe(true);
          expect(ids.filter((u) => !seen.has(u)).length).toBeGreaterThanOrEqual(REVISE_LEVEL.fresh);
          for (const [k, s] of r.steps.entries()) {
            const a = await x.answer(s, r.sessionId, hows[k]!);
            expect(a.event.masteryEligible).toBe(false);
            seen.add(s.task.unitId);
          }
          x.advance(DAY);
        }
        const c = await x.replayed();
        expect(c.rebuilt).toEqual(c.live);
      }),
      { numRuns: 5 },
    );
  });

  it('load on lessons: an evening of revising does not fall due on one day, and the same unit always waits the same', async () => {
    const x = await setup(12);
    for (let k = 0; k < 6; k++) {
      const r = await x.round();
      for (const s of r.steps) await x.answer(s, r.sessionId);
    }
    const entry = (await x.repo.listCards('p1')).filter((c) => c.status === 'active');
    expect(entry).toHaveLength(30);
    const days = entry.map((c) => Math.round((c.due - T0) / DAY));
    for (const [k, c] of entry.entries()) expect(days[k]).toBe(10 + spreadDays(c.unitId));
    expect(new Set(days).size).toBeGreaterThanOrEqual(12);
    const most = Math.max(...[...new Set(days)].map((d) => days.filter((y) => y === d).length));
    expect(most).toBeLessThanOrEqual(6);
  });

  it('is deterministic for a seed', async () => {
    const [a, b] = [await setup(9), await setup(9)];
    const sig = (r: LevelReviseRound) => r.steps.map((s) => `${s.task.unitId}|${s.task.contextId}`);
    expect(sig(await a.round())).toEqual(sig(await b.round()));
  });
});
