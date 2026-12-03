// M4 30/60-min screen sessions on the ES fixture (ALGORITHMS §10, §11): the allocator's explanation codes and the
// §11 deep plan (floor kept, blocks sum to the budget, break prompt at 25 min); 15-min sessions keep the §9 plan.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SchedulerService, SeedRunner, deepPlanSeconds, parseExplain, seededRng } from '@lw/core';
import type { Clock, ContentContextRow, ContentUnitRow, FloorContent } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const dir = resolve(__dirname, '../../packs/es/content');
const units = JSON.parse(readFileSync(resolve(dir, 'seed/units.json'), 'utf8')) as ContentUnitRow[];
const contexts = JSON.parse(readFileSync(resolve(dir, 'seed/contexts.json'), 'utf8')) as ContentContextRow[];
const read = (f: string) => (JSON.parse(readFileSync(resolve(dir, 'floor', f), 'utf8')) as Record<string, unknown>[]).map(({ audio: _a, ...rest }) => rest);
const floor = { scenes: read('scenes.json'), natural: read('natural.json'), culture: read('culture.json') } as unknown as FloorContent;
const LANG = units[0]!.id.split('.')[0]!;
const sched = new SchedulerService({ maxIntervalDays: 365, fuzz: false, shortTerm: true });

async function setup(seed: number) {
  const t = Date.UTC(2026, 10, 4, 18); // Wednesday, ISO week 2026-W45
  const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10) };
  const repos = await DexieRepos.open(freshIdb());
  const r = new SeedRunner(repos, sched, clock, seededRng(seed));
  await r.ensureContent(LANG, 'v1', async () => ({ units, contexts }));
  return { r, repos };
}

describe('M4 deep sessions on the ES fixture', () => {
  it.each([30, 60] as const)('ES %i min on screen: deep plan with the floor, budget-filling blocks, break prompt, explanation codes', async (minutes) => {
    const { r } = await setup(minutes);
    const p = await r.plan({ profileId: 'p1', lang: LANG, minutes, profile: 'grow', supportLangs: ['en'], floor, context: 'home' });
    expect(p.screen).toBeUndefined();
    expect(p.deep).toBeDefined();
    const deep = p.deep!;
    expect(deep.items[0]!.kind).toBe('opener');
    expect(Object.keys(deep.floor.slots).sort()).toEqual(['culture', 'natural', 'output', 'scene', 'voiceFirst']);
    expect(Math.abs(deepPlanSeconds(deep) - minutes * 60)).toBeLessThanOrEqual(minutes * 6);
    expect(deep.breakPromptAtSec).toBe(25 * 60);
    const kinds = deep.blocks.map((b) => b.kind);
    expect(kinds).toEqual(minutes === 30 ? ['opener', 'warmup', 'input', 'language', 'output', 'close'] : ['opener', 'warmup', 'input', 'language', 'output', 'fluency', 'close', 'secondInput']);
    const input = deep.items.find((x) => x.kind === 'input');
    expect(input && input.kind === 'input' && input.questions.length).toBeLessThanOrEqual(3);
    expect(deep.items.find((x) => x.kind === 'output')).toMatchObject({ mode: 'speak', feedback: 'self-review' });
    expect(p.steps.length).toBeGreaterThan(0);
    // explanation: stable codes, 1–3 lines, the explicit language first
    expect(p.explanation!.length).toBeGreaterThanOrEqual(1);
    expect(p.explanation!.length).toBeLessThanOrEqual(3);
    expect(parseExplain(p.explanation![0]!)).toEqual({ key: 'explicit', lang: LANG, role: 'study' });
    expect(p.allocation!.shape).toBe('deep');
  });

  it('ES 30 min at a desk with sound off: written output; 15 min keeps the §9 screen plan; audio contexts get no deep plan', async () => {
    const { r } = await setup(7);
    const desk = await r.plan({ profileId: 'p1', lang: LANG, minutes: 30, profile: 'grow', supportLangs: ['en'], floor, context: 'desk', soundOff: true });
    expect(desk.deep!.items.find((x) => x.kind === 'output')).toMatchObject({ mode: 'write', words: [120, 200] });
    const fifteen = await r.plan({ profileId: 'p1', lang: LANG, minutes: 15, profile: 'grow', supportLangs: ['en'], floor, context: 'home' });
    expect(fifteen.deep).toBeUndefined();
    expect(fifteen.explanation).toBeUndefined();
    expect(fifteen.screen).toBeDefined();
    const audio = await r.plan({ profileId: 'p1', lang: LANG, minutes: 30, profile: 'grow', supportLangs: ['en'], floor, context: 'walk' });
    expect(audio.deep).toBeUndefined();
  });

  it('Home preview without a floor: explanation codes and the full budget as the estimate', async () => {
    const { r } = await setup(9);
    const p = await r.plan({ profileId: 'p1', lang: LANG, minutes: 60, profile: 'grow', supportLangs: ['en'], context: 'home' });
    expect(p.estSec).toBe(3600);
    expect(p.explanation!.every((c) => parseExplain(c) !== undefined)).toBe(true);
  });

  it('Progress on ES: honest-mastery rate with n from the recent audits, top-3 error tags, practice trail without loss', async () => {
    const { r, repos } = await setup(11);
    const repo = await repos.lang(LANG);
    expect((await r.insights({ profileId: 'p1', lang: LANG })).honest).toEqual({ rate: null, passes: 0, fails: 0, n: 0 });
    const a = (id: string, weekKey: string, status: 'passed' | 'failed' | 'skipped') => ({ id, profileId: 'p1', weekKey, unitId: units[0]!.id, facet: 'W' as const, status, scheduledAt: 0 });
    await repo.putAudits([a('1', '2026-W45', 'passed'), a('2', '2026-W44', 'passed'), a('3', '2026-W43', 'failed'), a('4', '2026-W44', 'skipped'), a('5', '2025-W01', 'failed')]);
    const now = Date.UTC(2026, 10, 4, 18);
    const e = (tag: string, n: number, category = 'GR') => ({ id: tag, profileId: 'p1', category, tag, source: 'review' as const, original: 'x', corrected: 'y', explanation: '', occurrences: n, firstSeen: now - 86_400_000, lastSeen: now - 86_400_000, updatedAt: now });
    for (const row of [e('GR-ser', 4), e('LX', 2, 'LX'), e('ACC', 3, 'ACC'), e('INT-FR', 1, 'INT')]) await repo.putErrorEntry(row as never);
    const ins = await r.insights({ profileId: 'p1', lang: LANG });
    expect(ins.honest).toMatchObject({ passes: 2, fails: 1, n: 3 });
    expect(ins.honest.rate).toBeCloseTo(2 / 3);
    expect(ins.focus).toEqual([{ tag: 'GR-ser', category: 'GR' }, { tag: 'ACC', category: 'ACC' }, { tag: 'LX', category: 'LX' }]);
    const days = ['2026-10-01', '2026-11-02', '2026-11-03'];
    for (const d of days) await repos.core.putSession({ id: d, profileId: 'p1', dayKey: d, startedAt: Date.parse(`${d}T09:00:00Z`), endedAt: Date.parse(`${d}T09:10:00Z`), plannedMinutes: 5, actualMinutes: 5, context: 'home', mode: 'screen', langs: [LANG], soundOff: false, blocks: [], explanation: [], completed: true, endedEarly: false });
    const trail = await r.trail('p1');
    expect(trail.totalDays).toBe(3);
    expect(trail.week.filter(Boolean).length).toBe(2);
  });
});
