// M6 Home wiring on the ES pack data (ALGORITHMS §18, §22; ADR-0041): weekly plateau step stored in plateauState,
// quests for study packs only with progress and silent expiry, collectibles idempotent and never removed, seen rows.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { FunService, collectibleDesigns, isoWeekKey, seededRng } from '@lw/core';
import type { Clock, ContentContextRow, ContentUnitRow, LanguagePack, PackFun, ProfileLangRow, SessionRow } from '@lw/core';
import { DexieRepos } from '../src';
import { freshIdb } from './helpers';

const dir = resolve(__dirname, '../../packs/es/content');
const units = JSON.parse(readFileSync(resolve(dir, 'seed/units.json'), 'utf8')) as ContentUnitRow[];
const contexts = JSON.parse(readFileSync(resolve(dir, 'seed/contexts.json'), 'utf8')) as ContentContextRow[];
const fun = JSON.parse(readFileSync(resolve(dir, 'fun/fun.json'), 'utf8')) as PackFun;
const LANG = units[0]!.id.split('.')[0]!;
const TRIAL = 'tt';
const DAY = 86_400_000;
const manifest = { id: LANG, lang: LANG, bcp47: LANG, displayName: {}, tier: 'pilot' as const, supportLanguages: [], lexemeEntry: 'read' as const, releaseSlices: [], levels: [], levelsReceptionOnly: false, frontier: { targetSuccess: 0.85, band: [0.8, 0.9] as [number, number], widenTo: [0.7, 0.95] as [number, number], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: {}, skillOffsetOverrides: {} }, copy: { almost: '' } };
// a world with one drawn piece per category (the pack's real world lives in @lw/pack-es; providers may not import packs)
const CATS = ['vocab', 'grammar', 'listening', 'reading', 'speaking', 'culture', 'variety'] as const;
const world = { id: LANG, progressMetaphor: { id: 'album', name: { en: 'Album' }, collectibles: CATS.map((c) => ({ id: `piece-${c}`, category: c, phrase: c, backText: { en: c } })) } };
const pack = { manifest, fun, world } as unknown as LanguagePack;
const trialPack = { manifest: { ...manifest, id: TRIAL, lang: TRIAL }, fun: { ...fun, world: 'other' } } as unknown as LanguagePack;

const pl = (lang: string, role: 'study' | 'trial'): ProfileLangRow =>
  ({ profileId: 'p1', lang, enabled: true, role, profile: 'grow', weeklyMinutesTarget: 140, strandTargets: { input: 0.3, output: 0.2, language: 0.4, fluency: 0.1 }, updatedAt: 0 }) as ProfileLangRow;
const langs = [pl(LANG, 'study'), pl(TRIAL, 'trial')];

async function setup(start: number) {
  let t = start;
  const clock: Clock = { now: () => new Date(t), localDayKey: (d) => d.toISOString().slice(0, 10) };
  const repos = await DexieRepos.open(freshIdb());
  await (await repos.lang(LANG)).replaceContent({ units, contexts, meta: { packVersion: 'v' } });
  const svc = new FunService(repos, clock, seededRng(3));
  const session = (o: Partial<SessionRow>): SessionRow => ({ id: `s${t}-${Math.random()}`, profileId: 'p1', dayKey: clock.localDayKey(new Date(t)), startedAt: t, plannedMinutes: 5, actualMinutes: 5, context: 'home', mode: 'screen', langs: [LANG], soundOff: false, blocks: [], explanation: [], completed: true, endedEarly: false, ...o });
  return { repos, svc, clock, advance: (ms: number) => (t += ms), session };
}

describe('M6 fun wiring on the ES pack data', () => {
  it('§22 quests: ≤ 3 per week, study packs only, progress from sessions, earlier weeks expire silently', async () => {
    const env = await setup(Date.UTC(2026, 10, 30, 10)); // Monday
    const q1 = await env.svc.quests({ profileId: 'p1', langs, packs: [pack, trialPack] });
    expect(q1.length).toBeGreaterThan(0);
    expect(q1.length).toBeLessThanOrEqual(3);
    expect(q1.every((v) => v.quest.params['lang'] === LANG)).toBe(true);
    const again = await env.svc.quests({ profileId: 'p1', langs, packs: [pack, trialPack] });
    expect(again.map((v) => v.quest.id).sort()).toEqual(q1.map((v) => v.quest.id).sort());
    const screen = q1.find((v) => v.template.goal.mode === 'screen' && !v.template.goal.minMinutes);
    expect(screen).toBeDefined();
    env.advance(DAY);
    for (let k = 0; k < screen!.template.goal.count; k++) await env.repos.core.putSession(env.session({ id: `x${k}` }));
    const after = await env.svc.quests({ profileId: 'p1', langs, packs: [pack] });
    expect(after.find((v) => v.quest.id === screen!.quest.id)!.quest.status).toBe('done');
    env.advance(7 * DAY);
    const next = await env.svc.quests({ profileId: 'p1', langs, packs: [pack] });
    expect(next.every((v) => v.quest.weekKey === isoWeekKey(env.clock.localDayKey(env.clock.now())))).toBe(true);
    const rows = await env.repos.core.listQuests('p1');
    expect(rows.filter((r) => r.status === 'expired').length).toBeGreaterThan(0);
    expect(rows.find((r) => r.id === screen!.quest.id)!.status).toBe('done');
  });

  it('§22 collectibles: awarded once per trigger from variety and milestones, never removed; trial packs never award', async () => {
    const env = await setup(Date.UTC(2026, 11, 1, 10));
    await env.repos.core.putSession(env.session({ id: 'a', mode: 'audio', context: 'walk', langs: [LANG] }));
    await env.svc.markSeen({ profileId: 'p1', lang: LANG, contentId: 'es.cul.001' });
    await env.svc.markSeen({ profileId: 'p1', lang: LANG, contentId: 'es.cul.001' });
    expect((await env.svc.listSeen({ profileId: 'p1', lang: LANG }))[0]).toMatchObject({ contentId: 'es.cul.001', count: 2 });
    const r1 = await env.svc.collectibles({ profileId: 'p1', langs, packs: [pack, trialPack] });
    expect(r1.fresh.map((c) => c.source).sort()).toEqual(['first-audio-session', 'first-culture-session']);
    expect(r1.fresh.every((c) => c.world === fun.world && collectibleDesigns(pack).some((d) => d.id === c.designId))).toBe(true);
    const r2 = await env.svc.collectibles({ profileId: 'p1', langs, packs: [pack, trialPack] });
    expect(r2.fresh).toEqual([]);
    expect(r2.all).toHaveLength(2);
  });

  it('§18 plateau: one step per ISO week per skill stored in plateauState; dismiss starts the cooldown', async () => {
    const env = await setup(Date.UTC(2026, 11, 1, 10));
    expect(await env.svc.plateau({ profileId: 'p1', langs, packs: [pack] })).toEqual([]);
    const repo = await env.repos.lang(LANG);
    const rows = await repo.listPlateau('p1');
    expect(rows.map((r) => r.skill).sort()).toEqual(['listening', 'reading', 'spoken_interaction', 'spoken_production', 'written_production']);
    expect(rows.every((r) => r.status === 'none' && r.weekKey === isoWeekKey('2026-12-01'))).toBe(true);
    // an active state (e.g. from two stuck weeks) is shown with ≤ 2 actions, then dismissed into cooldown
    await repo.putPlateau([{ ...rows[0]!, status: 'active', actions: ['stretch-week', 'new-input'] }]);
    const n = await env.svc.plateau({ profileId: 'p1', langs, packs: [pack] });
    expect(n).toEqual([{ lang: LANG, skill: rows[0]!.skill, actions: ['stretch-week', 'new-input'] }]);
    await env.svc.dismissPlateau({ profileId: 'p1', lang: LANG, skill: rows[0]!.skill });
    expect((await repo.listPlateau('p1')).find((r) => r.skill === rows[0]!.skill)!.status).toBe('cooldown');
    expect(await env.svc.plateau({ profileId: 'p1', langs, packs: [pack] })).toEqual([]);
  });

  it('UI_SPEC §3.13 story progress: done/skipped per chapter, last mark wins, never counted as culture seen', async () => {
    const env = await setup(Date.UTC(2026, 10, 30, 10));
    expect(await env.svc.storyProgress({ profileId: 'p1', lang: LANG })).toEqual({});
    await env.svc.markChapter({ profileId: 'p1', lang: LANG, chapterId: 'x.s1.c1', state: 'skipped' });
    await env.svc.markChapter({ profileId: 'p1', lang: LANG, chapterId: 'x.s1.c2', state: 'done' });
    env.advance(1000);
    await env.svc.markChapter({ profileId: 'p1', lang: LANG, chapterId: 'x.s1.c1', state: 'done' });
    expect(await env.svc.storyProgress({ profileId: 'p1', lang: LANG })).toEqual({ 'x.s1.c1': 'done', 'x.s1.c2': 'done' });
    // the culture shelf and the culture collectible count only culture items
    expect((await env.svc.listSeen({ profileId: 'p1', lang: LANG })).length).toBe(0);
  });
});

