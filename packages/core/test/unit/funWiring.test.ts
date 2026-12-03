// M6 wiring of §18 and §22 from stored rows (ADR-0041): weekly plateau step, quest deficits/progress, collectible signals.
import { describe, expect, it } from 'vitest';
import { chooseQuests, collectibleSignals, designFor, isoWeekKey, plateauDismissed, plateauInputOf, plateauStep, questDeficits, questUpdates, seededRng } from '../../src';
import type { MasteryRow, PackCollectibleDesign, PackQuestTemplate, PlateauInput, ProfileLangRow, QuestRow, ReviewEvent, SessionRow } from '../../src';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 11, 3, 12); // Thursday, ISO week 2026-W49
const dayKey = (ts: number) => new Date(ts).toISOString().slice(0, 10);
const TODAY = dayKey(NOW);

const session = (o: Partial<SessionRow> & { startedAt: number }): SessionRow => ({
  id: `s${o.startedAt}`, profileId: 'p', dayKey: dayKey(o.startedAt), plannedMinutes: 5, actualMinutes: 5, context: 'home', mode: 'screen', langs: ['xx'], soundOff: false, blocks: [], explanation: [], completed: true, endedEarly: false, ...o,
});

const stuck: PlateauInput = { skill: 'reading', minutesA: 600, targetMinutesA: 560, thetaStartA: 40, thetaEndA: 40.2, tagCountsA: { T1: 5 }, tagCountsB: { T1: 2 }, masteredA: 0, masteredB: 0 };

describe('§18 weekly plateau step on stored rows', () => {
  it('signal in two consecutive weeks → active with ≤ 2 actions; once per ISO week; dismiss → cooldown', () => {
    const w1 = plateauStep(undefined, stuck, { profileId: 'p', now: NOW, todayKey: TODAY })!;
    expect(w1.status).toBe('suspected');
    expect(plateauStep(w1, stuck, { profileId: 'p', now: NOW + DAY, todayKey: dayKey(NOW + DAY) })).toBeUndefined();
    const w2 = plateauStep(w1, stuck, { profileId: 'p', now: NOW + 7 * DAY, todayKey: dayKey(NOW + 7 * DAY) })!;
    expect(w2.status).toBe('active');
    expect(w2.actions.length).toBeGreaterThan(0);
    expect(w2.actions.length).toBeLessThanOrEqual(2);
    expect(w2.weekKey).toBe(isoWeekKey(dayKey(NOW + 7 * DAY)));
    const d = plateauDismissed(w2, NOW + 8 * DAY);
    expect(d.status).toBe('cooldown');
    expect(d.actions).toEqual([]);
    const w3 = plateauStep(d, stuck, { profileId: 'p', now: NOW + 14 * DAY, todayKey: dayKey(NOW + 14 * DAY) })!;
    expect(w3.status).toBe('cooldown');
  });
  it('not practising is not a plateau', () => {
    const w1 = plateauStep(undefined, { ...stuck, minutesA: 100 }, { profileId: 'p', now: NOW, todayKey: TODAY })!;
    expect(w1.status).toBe('none');
  });
  it('aggregates windows from sessions, events and mastery of the language only', () => {
    const sessions = [session({ startedAt: NOW - 3 * DAY, actualMinutes: 30 }), session({ startedAt: NOW - 40 * DAY, actualMinutes: 99 }), session({ startedAt: NOW - DAY, actualMinutes: 50, langs: ['yy'] })];
    const ev = (ts: number, tags: string[]): ReviewEvent => ({ id: `e${ts}`, profileId: 'p', lang: 'xx', ts, dayKey: dayKey(ts), deviceId: 'd', kind: 'review', unitId: 'u', facet: 'W', taskType: 't', mode: 'screen', correct: false, errorTags: tags, evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'x' });
    const m = (at: number): MasteryRow => ({ profileId: 'p', unitId: `u${at}`, facet: 'W', track: 'unit', recalls: [], masteredAt: at, usedHeldOutIds: [], auditPasses: 0, auditFails: 0, updatedAt: at });
    const input = plateauInputOf({ skill: 'reading', lang: 'xx', now: NOW, sessions, weeklyMinutesTarget: 140, events: [ev(NOW - DAY, ['A', 'B']), ev(NOW - 30 * DAY, ['A'])], mastery: [m(NOW - DAY), m(NOW - 35 * DAY), m(NOW - 36 * DAY)], thetaAt: (ts) => (ts === NOW ? 12 : 10) });
    expect(input.minutesA).toBe(30);
    expect(input.targetMinutesA).toBe(560);
    expect(input.tagCountsA).toEqual({ A: 1, B: 1 });
    expect(input.tagCountsB).toEqual({ A: 1 });
    expect([input.masteredA, input.masteredB]).toEqual([1, 2]);
    expect([input.thetaStartA, input.thetaEndA]).toEqual([10, 12]);
  });
});

const pl = (lang: string, o: Partial<ProfileLangRow> = {}) =>
  ({ lang, role: 'study', enabled: true, profile: 'grow', weeklyMinutesTarget: 100, strandTargets: { input: 0.4, output: 0.2, language: 0.3, fluency: 0.1 }, ...o }) as ProfileLangRow;
const tpl: PackQuestTemplate[] = [
  { id: 'q.in', deficit: 'input', goal: { kind: 'sessions', mode: 'audio', count: 2 }, tl: 'x' },
  { id: 'q.out', deficit: 'output', goal: { kind: 'sessions', mode: 'screen', minMinutes: 30, count: 1 }, tl: 'x' },
  { id: 'q.lang', deficit: 'language', goal: { kind: 'sessions', mode: 'screen', count: 3 }, tl: 'x' },
];

describe('§22 quests from stored rows', () => {
  it('deficits per strand; audio minutes count as input; trial packs never get quests; pause packs are disabled', () => {
    const d = questDeficits([pl('xx'), pl('tt', { role: 'trial' }), pl('pp', { profile: 'pause' })], [session({ startedAt: NOW - DAY, mode: 'audio', actualMinutes: 40 })], TODAY);
    expect(d.find((x) => x.lang === 'xx' && x.deficit === 'input')!.score).toBeCloseTo(0);
    expect(d.find((x) => x.lang === 'xx' && x.deficit === 'output')!.score).toBe(1);
    const q = chooseQuests({ profileId: 'p', todayKey: TODAY, templates: tpl, deficits: d, existing: [], rng: seededRng(1), now: NOW, newId: () => 'id' });
    expect(q.every((r) => r.params['lang'] === 'xx')).toBe(true);
    expect(q.map((r) => r.templateId).sort()).toEqual(['q.lang', 'q.out']);
  });
  it('progress counts matching completed sessions since the offer; done at the goal; earlier weeks untouched', () => {
    const q: QuestRow = { id: 'a', profileId: 'p', weekKey: isoWeekKey(TODAY), templateId: 'q.lang', params: { lang: 'xx' }, status: 'offered', progress: 0, createdAt: NOW - 2 * DAY, updatedAt: NOW - 2 * DAY };
    const old: QuestRow = { ...q, id: 'b', weekKey: '2026-W40' };
    const ss = [session({ startedAt: NOW - 3 * DAY }), session({ startedAt: NOW - DAY }), session({ startedAt: NOW - DAY + 1, mode: 'audio' }), session({ startedAt: NOW - DAY + 2, completed: false }), session({ startedAt: NOW - DAY + 3, langs: ['yy'] })];
    const up = questUpdates([q, old], (id) => tpl.find((t) => t.id === id), ss, TODAY, NOW);
    expect(up).toEqual([{ ...q, progress: 1, updatedAt: NOW }]);
    const more = [...ss, session({ startedAt: NOW - 100 }), session({ startedAt: NOW - 50 })];
    expect(questUpdates([q], (id) => tpl.find((t) => t.id === id), more, TODAY, NOW)[0]).toMatchObject({ progress: 3, status: 'done' });
  });
});

describe('§22 collectible signals', () => {
  const m = (unitId: string, o: Partial<MasteryRow> = {}): MasteryRow => ({ profileId: 'p', unitId, facet: 'W', track: 'unit', recalls: [], masteredAt: 1, usedHeldOutIds: [], auditPasses: 0, auditFails: 0, updatedAt: 1, ...o });
  it('variety firsts and real milestones only (no volume)', () => {
    const sig = collectibleSignals({
      lang: 'xx',
      sessions: [session({ startedAt: 1, mode: 'audio' }), session({ startedAt: 2, blocks: [{ id: 'o', kind: 'output', minutes: 5, items: 1 }] }), session({ startedAt: 3, langs: ['yy'], blocks: [{ id: 'i', kind: 'input', minutes: 5, items: 1 }] })],
      mastery: [m('l1'), m('l2', { revokedAt: 5 }), m('g1', { refreshedAt: 4 }), m('l3', { track: 'spoken' })],
      lexemeIds: new Set(['l1', 'l2', 'l3']),
      categoryOf: () => 'grammar',
      cultureSeen: 2,
    });
    expect(sig).toEqual([
      { kind: 'sessionKind', sessionKind: 'audio' },
      { kind: 'sessionKind', sessionKind: 'writing' },
      { kind: 'sessionKind', sessionKind: 'culture' },
      { kind: 'masteredWords', count: 1 },
      { kind: 'remastered', unitId: 'g1', category: 'grammar' },
    ]);
  });
  it('design choice is stable and prefers the category', () => {
    const ds: PackCollectibleDesign[] = [
      { id: 'a', category: 'vocab', symbol: '•', text: 't', gloss: {} },
      { id: 'b', category: 'culture', symbol: '•', text: 't', gloss: {} },
      { id: 'c', category: 'culture', symbol: '•', text: 't', gloss: {} },
    ];
    expect(designFor(ds, 'vocab', 'k')).toBe('a');
    expect(['b', 'c']).toContain(designFor(ds, 'culture', 'first-culture-session'));
    expect(designFor(ds, 'culture', 'first-culture-session')).toBe(designFor(ds, 'culture', 'first-culture-session'));
    expect(designFor(ds, 'speaking', 'z')).toMatch(/[abc]/);
  });
});
