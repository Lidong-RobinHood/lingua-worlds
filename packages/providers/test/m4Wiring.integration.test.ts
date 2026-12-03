// M4 wiring on the ES fixture (ALGORITHMS §13, §15, §17): forecast new-item budget, error bank via addError,
// weekly audits scheduled on plan, inserted into screen sessions only, graded as 'audit' events that pass or revoke.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SchedulerService, SeedRunner, foldMastery, isoWeekKey, makeChecker, newCardRow, seededRng } from '@lw/core';
import type { CardRow, Clock, ContentContextRow, ContentUnitRow, FloorContent, LanguagePack, NormaliseResult, ReviewEvent } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const dir = resolve(__dirname, '../../packs/es/content');
const units = JSON.parse(readFileSync(resolve(dir, 'seed/units.json'), 'utf8')) as ContentUnitRow[];
const contexts = JSON.parse(readFileSync(resolve(dir, 'seed/contexts.json'), 'utf8')) as ContentContextRow[];
const read = (f: string) => (JSON.parse(readFileSync(resolve(dir, 'floor', f), 'utf8')) as Record<string, unknown>[]).map(({ audio: _a, ...rest }) => rest);
const floor = { scenes: read('scenes.json'), natural: read('natural.json'), culture: read('culture.json') } as unknown as FloorContent;
const LANG = units[0]!.id.split('.')[0]!;
const norm = (s: string): NormaliseResult => {
  const strict = s.normalize('NFC').toLowerCase().trim();
  return { strict, folded: strict.normalize('NFD').replace(/\p{M}/gu, '') };
};
const pack: LanguagePack = {
  manifest: { id: LANG, lang: LANG, bcp47: LANG, displayName: {}, tier: 'pilot', supportLanguages: ['x1'], lexemeEntry: 'read', releaseSlices: [], levels: [], levelsReceptionOnly: false, frontier: { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: { reading: 0, written_production: 6 }, skillOffsetOverrides: {} }, copy: { almost: '…' } },
  text: { typography: { display: (s) => s }, normalise: norm },
  check: makeChecker(norm),
};
const DAY = 86_400_000;
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });

function setup(start: number, seed: number) {
  let t = start;
  const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10) };
  return { clock, advance: (ms: number) => (t += ms), now: () => t, seed };
}

/** A unit whose W facet is mastered by the §8 fold: two spaced recalls in new contexts + one held-out transfer
 *  (two of them in the unit's own register, so the held-out context of an adjacent register is allowed, §20). */
const UNIT = contexts.find((c) => c.heldOut)!.unitIds[0]!;
const practice = contexts.filter((c) => c.unitIds[0] === UNIT && !c.heldOut);
function masteredEvents(t0: number): ReviewEvent[] {
  const base = { profileId: 'p1', lang: LANG, deviceId: 'd', kind: 'review' as const, unitId: UNIT, facet: 'W' as const, taskType: 'seed-cloze', mode: 'screen' as const, schedulerVersion: 'x', correct: true, confidence: 'sure' as const, rating: 3 as const, evidenceWeight: 1 };
  const at = (k: number, day: number, ctx: string, extra: Partial<ReviewEvent> = {}): ReviewEvent => ({ ...base, id: `m${k}`, ts: t0 + day * DAY, dayKey: new Date(t0 + day * DAY).toISOString().slice(0, 10), contextId: ctx, masteryEligible: true, ...extra });
  return [at(0, 0, practice[1]!.id), at(1, 8, practice[4]!.id), at(2, 16, practice[0]!.id), at(3, 17, practice[3]!.id, { heldOut: true, contextId: 'other-held' })];
}

async function masteredSetup(seed: number) {
  const env = setup(Date.UTC(2026, 10, 2, 9), seed); // Monday 2 Nov 2026
  const repos = await DexieRepos.open(freshIdb());
  const r = new SeedRunner(repos, sched, env.clock, seededRng(seed));
  await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
  const repo = await repos.lang(LANG);
  const evs = masteredEvents(env.now() - 20 * DAY);
  for (const e of evs) await repo.recordReview(e, []);
  const card: CardRow = { ...newCardRow('p1', UNIT, 'W', new Date(env.now() - 20 * DAY)), state: 2, stability: 30, difficulty: 5, due: env.now() + 20 * DAY, introducedAt: env.now() - 20 * DAY, lastReview: env.now() - 3 * DAY, reps: 4 };
  await repo.putCards([card]);
  expect(foldMastery(evs, (ts) => new Date(ts).toISOString().slice(0, 10)).get(`${UNIT}|W`)?.masteredAt).toBeDefined();
  return { env, repos, r, repo };
}

describe('M4 wiring on the ES fixture', () => {
  it('§15: the new-item budget follows the 30-day forecast (a heavy upcoming load leaves no room for new units)', async () => {
    const env = setup(Date.UTC(2026, 2, 2, 9), 1);
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, env.clock, seededRng(1));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const light = await r.plan({ profileId: 'p1', lang: LANG, minutes: 15, profile: 'maintain', supportLangs: ['en'] });
    expect(light.steps.filter((s) => s.intro).length).toBeGreaterThan(0);
    expect(light.steps.filter((s) => s.intro).length).toBeLessThanOrEqual(6);
    // 300 young review cards falling due from tomorrow on: nothing is overdue (guard stays ok), yet the forecast is full
    const repo = await repos.lang(LANG);
    const heavy: CardRow[] = Array.from({ length: 300 }, (_, k) => ({ ...newCardRow('p2', `ghost.${k}`, 'W', new Date(env.now())), state: 2, stability: 1.5, difficulty: 6, due: env.now() + DAY + k * 1000, lastReview: env.now() - DAY }));
    await repo.putCards(heavy);
    const p = await r.plan({ profileId: 'p2', lang: LANG, minutes: 15, profile: 'grow', supportLangs: ['en'] });
    expect(p.steps.filter((s) => s.intro)).toHaveLength(0);
  });

  it('§13: wrong-and-sure answers go to the error bank through addError (one row per tag and answer)', async () => {
    const env = setup(Date.UTC(2026, 2, 2, 9), 2);
    const repos = await DexieRepos.open(freshIdb());
    const r = new SeedRunner(repos, sched, env.clock, seededRng(2));
    await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
    const { steps } = await r.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'] });
    const st = steps[0]!;
    env.advance(20_000);
    await r.submit({ step: st, pack, profileId: 'p1', sessionId: 's', profile: 'grow', response: 'zzz  ', confidence: 'sure', rtMs: 7000, hintsUsed: 0 });
    env.advance(20_000);
    await r.submit({ step: { task: st.task }, pack, profileId: 'p1', sessionId: 's', profile: 'grow', response: ' zzz', confidence: 'sure', rtMs: 7000, hintsUsed: 0 });
    const bank = await (await repos.lang(LANG)).listErrorBank('p1');
    expect(bank).toHaveLength(1);
    expect(bank[0]).toEqual(expect.objectContaining({ source: 'review', occurrences: 2, unitId: st.task.unitId }));
    expect(['GR', 'LX', 'ACC', 'OR', 'PU', 'LX', 'RG', 'CD', 'PR', 'TK', 'SP', 'INT']).toContain(bank[0]!.category);
  });

  it('§17: a mastered facet is audited in a held-out context in a screen session; a pass counts', async () => {
    const { env, r, repo } = await masteredSetup(3);
    const plan = await r.plan({ profileId: 'p1', lang: LANG, minutes: 15, profile: 'grow', supportLangs: ['en'], floor, soundOff: false, context: 'home' });
    const audits = await repo.listAudits('p1');
    expect(audits).toEqual([expect.objectContaining({ unitId: UNIT, facet: 'W', status: 'scheduled', weekKey: isoWeekKey('2026-11-02') })]);
    const step = plan.steps.find((s) => s.audit)!;
    expect(step).toBeDefined();
    expect(step.task.heldOut).toBe(true);
    expect(contexts.find((c) => c.id === step.task.contextId)!.heldOut).toBe(true);
    expect(plan.steps.filter((s) => s.task.unitId === UNIT && s.task.facet === 'W')).toHaveLength(1);
    // planning again the same week schedules nothing new
    await r.plan({ profileId: 'p1', lang: LANG, minutes: 15, profile: 'grow', supportLangs: ['en'], floor, context: 'home' });
    expect(await repo.listAudits('p1')).toHaveLength(1);
    env.advance(30_000);
    const res = await r.submit({ step, pack, profileId: 'p1', sessionId: 'sa', profile: 'grow', response: step.task.expected[0]!, confidence: 'sure', rtMs: 6000, hintsUsed: 0 });
    expect(res.event.kind).toBe('audit');
    expect(res.event.heldOut).toBe(true);
    expect(res.event.rating).toBeDefined();
    const [a] = await repo.listAudits('p1');
    expect(a).toEqual(expect.objectContaining({ status: 'passed', eventId: res.event.id }));
    const [m] = await repo.listMastery('p1');
    expect(m).toEqual(expect.objectContaining({ unitId: UNIT, facet: 'W', auditPasses: 1, auditFails: 0, lastAuditAt: res.event.ts }));
    expect(m!.masteredAt).toBeDefined();
  });

  it('§17: a failed audit revokes mastery; "I was right" restores it; audio contexts never get audits', async () => {
    const { env, r, repo } = await masteredSetup(4);
    const audio = await r.plan({ profileId: 'p1', lang: LANG, minutes: 15, profile: 'grow', supportLangs: ['en'], floor, context: 'transit-audio' });
    expect(audio.steps.some((s) => s.audit)).toBe(false);
    expect(await repo.listAudits('p1')).toHaveLength(1); // scheduled for the week all the same
    const plan = await r.plan({ profileId: 'p1', lang: LANG, minutes: 15, profile: 'grow', supportLangs: ['en'], floor, context: 'desk' });
    const step = plan.steps.find((s) => s.audit)!;
    env.advance(30_000);
    const res = await r.submit({ step, pack, profileId: 'p1', sessionId: 'sb', profile: 'grow', response: 'zzz', confidence: 'sure', rtMs: 6000, hintsUsed: 0 });
    expect(res.event.kind).toBe('audit');
    expect((await repo.listAudits('p1'))[0]!.status).toBe('failed');
    let [m] = await repo.listMastery('p1');
    expect(m).toEqual(expect.objectContaining({ auditFails: 1 }));
    expect(m!.masteredAt).toBeUndefined();
    expect(m!.revokedAt).toBe(res.event.ts);
    const fixed = await r.override({ step, result: res, pack, sessionId: 'sb', profile: 'grow' });
    expect(fixed.event.kind).toBe('audit');
    expect((await repo.listAudits('p1'))[0]).toEqual(expect.objectContaining({ status: 'passed', eventId: fixed.event.id }));
    [m] = await repo.listMastery('p1');
    expect(m).toEqual(expect.objectContaining({ auditFails: 0, auditPasses: 1 }));
    expect(m!.masteredAt).toBeDefined();
  });

  it('§17: next week the open audit is skipped (no penalty) and a new week is sampled', async () => {
    const { env, r, repo } = await masteredSetup(5);
    await r.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'] });
    env.advance(7 * DAY);
    await r.plan({ profileId: 'p1', lang: LANG, minutes: 5, profile: 'grow', supportLangs: ['en'] });
    const rows = (await repo.listAudits('p1')).sort((a, b) => (a.weekKey < b.weekKey ? -1 : 1));
    expect(rows.map((a) => a.status)).toEqual(['skipped', 'scheduled']);
    expect(await repo.listMastery('p1')).toHaveLength(0);
  });
});
