// ALGORITHMS §12 commute MVP at service level (real pack content + Dexie): episode drills come from reviewed cards
// with an audio context; previous-in-window = again (rating 1, weight 1), next/end = exposure (no rating),
// on-screen knew = Hard 0.6; car never sees stability < 7 d; recap; events precede cards and replay matches.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CommuteService, SchedulerService, introduceUnit, seededRng, seedUnitOf } from '@lw/core';
import type { CardRow, Clock, ContentContextRow, ContentUnitRow, FloorContent } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const PACK = 'fr';
const dir = resolve(__dirname, `../../packs/${PACK}/content`);
const read = <T>(p: string) => JSON.parse(readFileSync(resolve(dir, p), 'utf8')) as T;
const units = read<ContentUnitRow[]>('seed/units.json');
const contexts = read<ContentContextRow[]>('seed/contexts.json');
const floor: FloorContent = { scenes: read('floor/scenes.json'), natural: read('floor/natural.json'), culture: read('floor/culture.json') };
const LANG = units[0]!.id.split('.')[0]!;
let t = Date.UTC(2026, 2, 2, 9);
const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10) };
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });

async function setup(stab: (k: number) => number) {
  const repos = await DexieRepos.open(freshIdb());
  const repo = await repos.lang(LANG);
  await repo.replaceContent({ units, contexts, meta: {} });
  const now = clock.now();
  const cards: CardRow[] = units.slice(0, 40).flatMap((u, k) =>
    introduceUnit(seedUnitOf(u), 'p1', now)
      .filter((c) => c.status === 'active' || c.status === 'ready')
      .map((c) => ({ ...c, status: 'active' as const, state: 2 as const, reps: 3, stability: stab(k), difficulty: 5, lastReview: now.getTime() - 86_400_000, due: now.getTime() - 3_600_000 })),
  );
  await repo.putCards(cards);
  return { repos, repo, svc: new CommuteService(repos, sched, clock, seededRng(3)) };
}

describe('CommuteService (§12, M2b)', () => {
  it('plans a graded walk episode from reviewed cards with audio contexts', async () => {
    const { svc } = await setup((k) => (k % 2 ? 2 : 10));
    const ep = await svc.plan({ profileId: 'p1', lang: LANG, minutes: 10, ctx: 'walk', cadence: 'normal', floor });
    const drills = ep.plan.chapters.filter((c) => c.kind === 'drill');
    expect(drills.length).toBeGreaterThan(5);
    for (const d of drills) expect(contexts.find((c) => c.id === d.contextId)!.audio!.clipHash).toBe((d.segs[0] as { clip: { hash: string } }).clip.hash);
    for (const d of drills) expect(contexts.find((c) => c.id === d.contextId)!.heldOut).toBe(false);
    expect(ep.plan.grading).toBe('graded');
  });

  it('car never drills an item with stability < 7 d', async () => {
    const { svc } = await setup((k) => (k % 2 ? 2 : 10));
    const ep = await svc.plan({ profileId: 'p1', lang: LANG, minutes: 15, ctx: 'car', cadence: 'normal', floor });
    for (const d of ep.plan.chapters.filter((c) => c.kind === 'drill')) expect(d.stability!).toBeGreaterThanOrEqual(7);
    expect(ep.plan.grading).toBe('auto');
  });

  it('previous in the window = again; next = exposure; knew = Hard 0.6; the event carries the card snapshots', async () => {
    const { svc, repo } = await setup(() => 3);
    const ep = await svc.plan({ profileId: 'p1', lang: LANG, minutes: 10, ctx: 'walk', cadence: 'normal', floor });
    const [a, b, c] = ep.plan.chapters.filter((x) => x.kind === 'drill');
    const before = await repo.getCard('p1', a!.unitId!, a!.facet!);
    t += 60_000;
    const o1 = await svc.action({ episode: ep, chapterId: a!.id, action: 'previous', atMs: a!.gradingFromMs! + 100, profile: 'grow' });
    expect(o1.replay).toBe(true);
    const after = await repo.getCard('p1', a!.unitId!, a!.facet!);
    expect(after!.lapses).toBe(before!.lapses + 1);
    t += 60_000;
    const o2 = await svc.action({ episode: ep, chapterId: b!.id, action: 'next', atMs: 0, profile: 'grow' });
    expect(o2.skip).toBe(true);
    t += 60_000;
    await svc.action({ episode: ep, chapterId: c!.id, action: 'knew', atMs: c!.gradingFromMs! + 10, profile: 'grow' });
    const events = (await repo.listEvents('p1')).filter((e) => e.sessionId === ep.sessionId);
    expect(events.map((e) => [e.kind, e.rating ?? null, e.evidenceWeight])).toEqual([
      ['self_report', 1, 1],
      ['exposure', null, 0.15],
      ['self_report', 2, 0.6],
    ]);
    for (const e of events) expect(e).toMatchObject({ mode: 'audio', pickerContext: 'walk', masteryEligible: false, cueMode: 'audio' });
    expect(events[0]!.fsrsBefore!.stability).toBeCloseTo(before!.stability, 6);
    expect(events[0]!.fsrsAfter!.stability).toBeCloseTo(after!.stability, 6);
  });

  it('auto grading (gym): previous only replays, records nothing', async () => {
    const { svc, repo } = await setup(() => 10);
    const ep = await svc.plan({ profileId: 'p1', lang: LANG, minutes: 10, ctx: 'gym', cadence: 'normal', floor });
    const d = ep.plan.chapters.find((x) => x.kind === 'drill')!;
    const o = await svc.action({ episode: ep, chapterId: d.id, action: 'previous', atMs: d.gradingFromMs! + 10, profile: 'grow' });
    expect(o).toEqual({ replay: true });
    expect((await repo.listEvents('p1')).length).toBe(0);
  });

  it('recap: knew → Hard 0.6, not yet → again, untouched → no event; drilled items listed once', async () => {
    const { svc, repo } = await setup(() => 3);
    const ep = await svc.plan({ profileId: 'p1', lang: LANG, minutes: 10, ctx: 'transit-audio', cadence: 'normal', floor });
    const items = await svc.recapItems(ep);
    expect(new Set(items.map((i) => `${i.unitId}|${i.facet}`)).size).toBe(items.length);
    t += 3_600_000;
    await svc.recap({ episode: ep, choices: [{ item: items[0]!, choice: 'knew' }, { item: items[1]!, choice: 'notYet' }, { item: items[2]!, choice: undefined }], profile: 'grow' });
    const ev = await repo.listEvents('p1');
    const byUnit = Object.fromEntries(ev.map((e) => [e.unitId, [e.rating, e.evidenceWeight]]));
    expect(ev.length).toBe(2);
    expect(byUnit[items[0]!.unitId]).toEqual([2, 0.6]);
    expect(byUnit[items[1]!.unitId]).toEqual([1, 1]);
  });
});
