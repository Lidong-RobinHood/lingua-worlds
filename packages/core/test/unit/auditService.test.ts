// ALGORITHMS §17 weekly audit sampling (unit tests listed in §17).
import { describe, expect, it } from 'vitest';
import {
  AUDIT_MAX,
  AUDIT_MIN,
  AUDIT_PER_SESSION,
  auditCandidates,
  auditCount,
  closeWeek,
  foldMastery,
  forSession,
  honestMasteryRate,
  isoWeekKey,
  onAuditEvent,
  pickAuditContext,
  scheduleWeek,
  seededRng,
  weekKeysBack,
} from '../../src';
import type { AuditCandidate, AuditRow, ContentContextRow, ContextSeenRow, PickerContext, ReviewEvent } from '../../src';

const DAY = 86_400_000;
const T0 = Date.UTC(2026, 0, 5, 9); // Monday
const dayOf = (ts: number) => new Date(ts).toISOString().slice(0, 10);

const cand = (i: number, kind: string, over: Partial<AuditCandidate> = {}): AuditCandidate => ({
  unitId: `u${String(i).padStart(3, '0')}`,
  facet: 'W',
  unitKind: kind,
  masteredAt: T0 - 30 * DAY,
  auditPasses: 0,
  ...over,
});
const many = (n: number, kind = 'lexeme', from = 0) => Array.from({ length: n }, (_, i) => cand(from + i, kind));
const sched = (candidates: AuditCandidate[], over: Partial<Parameters<typeof scheduleWeek>[0]> = {}) =>
  scheduleWeek({ profileId: 'p', weekKey: '2026-W02', existing: [], candidates, now: T0, rng: seededRng(7), isInterferenceItem: () => false, ...over });

describe('audit count n (§17 n bounds)', () => {
  it('fewer than AUDIT_MIN mastered → all of them; otherwise clamp(round(5 %), 3, 10)', () => {
    expect(auditCount(0)).toBe(0);
    expect(auditCount(2)).toBe(2);
    expect(auditCount(3)).toBe(AUDIT_MIN);
    expect(auditCount(40)).toBe(AUDIT_MIN);
    expect(auditCount(100)).toBe(5);
    expect(auditCount(150)).toBe(8);
    expect(auditCount(1000)).toBe(AUDIT_MAX);
  });
  it('scheduleWeek inserts exactly n rows, all distinct, scheduled for the week', () => {
    for (const size of [0, 1, 2, 3, 17, 100, 260, 1000]) {
      const rows = sched(many(size));
      expect(rows).toHaveLength(auditCount(size));
      expect(new Set(rows.map((r) => `${r.unitId}|${r.facet}`)).size).toBe(rows.length);
      for (const r of rows) expect(r).toMatchObject({ profileId: 'p', weekKey: '2026-W02', status: 'scheduled', scheduledAt: T0 });
    }
  });
  it('never schedules twice for a week that already has audits', () => {
    const first = sched(many(100));
    expect(sched(many(100), { existing: first })).toEqual([]);
    expect(sched(many(100), { existing: first, weekKey: '2026-W03' })).toHaveLength(5);
  });
  it('is deterministic for a seed and independent of input order', () => {
    const c = many(200);
    const a = sched(c, { rng: seededRng(3) }).map((r) => r.id);
    const b = sched([...c].reverse(), { rng: seededRng(3) }).map((r) => r.id);
    expect(a).toEqual(b);
  });
});

describe('stratification (§17 proportional)', () => {
  it('allocates by unit kind in proportion to the mastered set and sums to n', () => {
    const c = [...many(120, 'lexeme', 0), ...many(60, 'grammar', 200), ...many(20, 'chunk', 400)];
    const rows = sched(c); // n = 10
    expect(rows).toHaveLength(10);
    const kindOf = new Map(c.map((x) => [x.unitId, x.unitKind]));
    const counts = rows.reduce<Record<string, number>>((acc, r) => ({ ...acc, [kindOf.get(r.unitId)!]: (acc[kindOf.get(r.unitId)!] ?? 0) + 1 }), {});
    expect(counts).toEqual({ lexeme: 6, grammar: 3, chunk: 1 });
  });
  it('rounding never pushes the total past n', () => {
    const c = [...many(1, 'lexeme', 0), ...many(1, 'grammar', 10), ...many(1, 'chunk', 20), ...many(1, 'variant', 30)];
    for (let s = 0; s < 20; s++) expect(sched(c, { rng: seededRng(s) })).toHaveLength(AUDIT_MIN);
  });
});

describe('weighting', () => {
  it('older, less-audited and false-friend facets are drawn more often (weighted sampling, injected Rng)', () => {
    const fresh = cand(1, 'lexeme', { masteredAt: T0 - DAY, lastAuditAt: T0 - DAY, auditPasses: 5 });
    const old = cand(2, 'lexeme', { masteredAt: T0 - 300 * DAY });
    const ff = cand(3, 'lexeme', { masteredAt: T0 - DAY, lastAuditAt: T0 - DAY, auditPasses: 5 });
    const filler = many(97, 'lexeme', 10).map((x) => ({ ...x, masteredAt: T0 - DAY, lastAuditAt: T0 - DAY, auditPasses: 5 }));
    const hits = { fresh: 0, old: 0, ff: 0 };
    const rng = seededRng(42);
    for (let s = 0; s < 2000; s++) {
      const ids = sched([fresh, old, ff, ...filler], { rng, isInterferenceItem: (u) => u === ff.unitId }).map((r) => r.unitId);
      if (ids.includes(fresh.unitId)) hits.fresh++;
      if (ids.includes(old.unitId)) hits.old++;
      if (ids.includes(ff.unitId)) hits.ff++;
    }
    expect(hits.old).toBeGreaterThan(hits.fresh * 3);
    expect(hits.ff).toBeGreaterThan(hits.fresh * 1.5);
  });
});

describe('auditCandidates', () => {
  it('takes mastered facets incl. "needs refresh", never unmastered or revoked ones', () => {
    const states = new Map([
      ['a|W', { recalls: [], usedHeldOutIds: [], masteredAt: T0 }],
      ['b|R', { recalls: [], usedHeldOutIds: [], masteredAt: T0, needsRefreshSince: T0 + DAY }],
      ['c|W', { recalls: [], usedHeldOutIds: [], revokedAt: T0 }],
      ['d|W', { recalls: [], usedHeldOutIds: [] }],
    ]);
    const out = auditCandidates(states, new Map([['b|R', { auditPasses: 2, auditFails: 0, lastAuditAt: T0 }]]), (u) => (u === 'a' ? 'grammar' : 'lexeme'));
    expect(out).toEqual([
      { unitId: 'a', facet: 'W', unitKind: 'grammar', masteredAt: T0, auditPasses: 0 },
      { unitId: 'b', facet: 'R', unitKind: 'lexeme', masteredAt: T0, auditPasses: 2, lastAuditAt: T0 },
    ]);
  });
});

describe('forSession (§17 screen contexts only)', () => {
  const week = sched(many(100)); // 5 scheduled
  it('never in audio contexts (transit-audio, walk, gym, car)', () => {
    for (const context of ['transit-audio', 'walk', 'gym', 'car'] as PickerContext[]) {
      expect(forSession({ audits: week, weekKey: '2026-W02', gate: { mode: 'screen', context }, sttCheckPassed: true })).toEqual([]);
      expect(forSession({ audits: week, weekKey: '2026-W02', gate: { mode: 'audio', context }, sttCheckPassed: true })).toEqual([]);
    }
    expect(forSession({ audits: week, weekKey: '2026-W02', gate: { mode: 'audio', context: 'home' }, sttCheckPassed: true })).toEqual([]);
  });
  it('on screen: at most AUDIT_PER_SESSION scheduled audits of the week, unlabelled', () => {
    for (const context of ['transit-screen', 'home', 'desk'] as PickerContext[]) {
      const items = forSession({ audits: week, weekKey: '2026-W02', gate: { mode: 'screen', context }, sttCheckPassed: false });
      expect(items).toHaveLength(AUDIT_PER_SESSION);
      for (const it of items) expect(it).toMatchObject({ purpose: 'audit', showLabel: false });
    }
  });
  it('skips done audits and other weeks; respects a smaller max', () => {
    const done = week.map((r, i) => (i < 4 ? { ...r, status: 'passed' as const } : r));
    expect(forSession({ audits: done, weekKey: '2026-W02', gate: { mode: 'screen', context: 'home' }, sttCheckPassed: false })).toHaveLength(1);
    expect(forSession({ audits: week, weekKey: '2026-W03', gate: { mode: 'screen', context: 'home' }, sttCheckPassed: false })).toEqual([]);
    expect(forSession({ audits: week, weekKey: '2026-W02', gate: { mode: 'screen', context: 'home' }, sttCheckPassed: false, max: 1 })).toHaveLength(1);
  });
  it('spoken track audited only through typedConfirm, selfCompare or (after the STT check) stt', () => {
    const s: AuditRow = { id: 'x', profileId: 'p', weekKey: '2026-W02', unitId: 'u', facet: 'S', status: 'scheduled', scheduledAt: T0 };
    const gate = { mode: 'screen' as const, context: 'home' as const };
    expect(forSession({ audits: [s], weekKey: '2026-W02', gate, sttCheckPassed: false })[0]!.spokenRoutes).toEqual(['typedConfirm', 'selfCompare']);
    expect(forSession({ audits: [s], weekKey: '2026-W02', gate, sttCheckPassed: true })[0]!.spokenRoutes).toEqual(['typedConfirm', 'selfCompare', 'stt']);
  });
});

const ctx = (id: string, over: Partial<ContentContextRow> = {}): ContentContextRow => ({
  id, unitIds: ['u'], text: 'x', register: 'neutral', situation: 's', medium: 'speech', heldOut: false, gloss: {}, review: 'approved', json: null, ...over,
});
const seen = (contextId: string, lastShownAt: number): ContextSeenRow => ({ profileId: 'p', unitId: 'u', contextId, facet: 'R', lastShownAt, count: 1, lastResult: 'ok' });

describe('pickAuditContext', () => {
  const base = { unit: { id: 'u' }, facet: 'R' as const, slang: 'off' as const, ownRegisterSuccesses: 0, variantActive: false, rng: seededRng(1), now: T0 };
  it('uses a held-out context when the unit has one', () => {
    const r = pickAuditContext({ ...base, contexts: [ctx('a'), ctx('h', { heldOut: true })], seen: [] });
    expect(r).toEqual({ context: expect.objectContaining({ id: 'h' }), heldOut: true });
  });
  it('without held-out contexts: a borrowed or rotation context not shown in the last 30 days', () => {
    const contexts = [ctx('a'), ctx('b'), ctx('borrowed', { unitIds: ['other', 'u'] })];
    const r = pickAuditContext({ ...base, contexts, seen: [seen('a', T0 - 2 * DAY), seen('borrowed', T0 - 5 * DAY), seen('b', T0 - 40 * DAY)] });
    expect(r).toEqual({ context: expect.objectContaining({ id: 'b' }), heldOut: false });
    expect(pickAuditContext({ ...base, contexts, seen: [seen('a', T0 - DAY), seen('b', T0 - DAY), seen('borrowed', T0 - DAY)] })).toBeNull();
  });
});

const ev = (over: Partial<ReviewEvent>): ReviewEvent => ({
  id: 'e', profileId: 'p', lang: 'xx', ts: T0, dayKey: dayOf(T0), deviceId: 'd', kind: 'review', unitId: 'u', facet: 'W', taskType: 't', mode: 'screen',
  taskFormat: 'typedShort', evidenceWeight: 1, masteryEligible: true, schedulerVersion: 'v', ...over,
});
/** A facet log that ends mastered: 2 spaced eligible recalls in distinct contexts + a held-out transfer. */
const masteredLog = (): ReviewEvent[] => [
  ev({ id: 'e1', ts: T0, rating: 3, contextId: 'c1', masteryEligible: false }),
  ev({ id: 'e2', ts: T0 + 8 * DAY, rating: 3, contextId: 'c2' }),
  ev({ id: 'e3', ts: T0 + 16 * DAY, rating: 3, contextId: 'c3' }),
  ev({ id: 'e4', ts: T0 + 17 * DAY, rating: 3, contextId: 'h1', heldOut: true, confidence: 'sure', correct: true, kind: 'transfer' }),
];
const row: AuditRow = { id: 'a1', profileId: 'p', weekKey: '2026-W06', unitId: 'u', facet: 'W', status: 'scheduled', scheduledAt: T0 + 30 * DAY };
const stats = { auditPasses: 1, auditFails: 0 };

describe('onAuditEvent (§17 pass/fail effects)', () => {
  it('the fixture log is mastered', () => {
    expect(foldMastery(masteredLog(), dayOf).get('u|W')!.masteredAt).toBeDefined();
  });
  it('pass → auditPasses++, lastAuditAt = ts, row passed, mastery kept', () => {
    const e = ev({ id: 'au', kind: 'audit', ts: T0 + 31 * DAY, correct: true, confidence: 'sure', rating: 3, contextId: 'h2', heldOut: true });
    const r = onAuditEvent({ audit: row, stats, event: e, facetEvents: masteredLog(), dayOf });
    expect(r.audit).toMatchObject({ status: 'passed', eventId: 'au' });
    expect(r.stats).toEqual({ auditPasses: 2, auditFails: 0, lastAuditAt: e.ts });
    expect(r.mastery.masteredAt).toBeDefined();
  });
  it('fail revokes mastery (via MasteryService) and counts a fail', () => {
    const e = ev({ id: 'au', kind: 'audit', ts: T0 + 31 * DAY, correct: false, rating: 1, masteryEligible: false });
    const r = onAuditEvent({ audit: row, stats, event: e, facetEvents: masteredLog(), dayOf });
    expect(r.audit).toMatchObject({ status: 'failed', eventId: 'au' });
    expect(r.stats).toEqual({ auditPasses: 1, auditFails: 1 });
    expect(r.mastery.masteredAt).toBeUndefined();
    expect(r.mastery.revokedAt).toBe(e.ts);
    expect(r.mastery.recalls).toEqual([]);
  });
  it('fail also revokes from "needs refresh"', () => {
    const log = [...masteredLog(), ev({ id: 'lapse', ts: T0 + 25 * DAY, rating: 1, correct: false, masteryEligible: false })];
    expect(foldMastery(log, dayOf).get('u|W')!.needsRefreshSince).toBe(T0 + 25 * DAY);
    const e = ev({ id: 'au', kind: 'audit', ts: T0 + 31 * DAY, correct: false, rating: 1, masteryEligible: false });
    const r = onAuditEvent({ audit: row, stats, event: e, facetEvents: log, dayOf });
    expect(r.mastery.masteredAt).toBeUndefined();
    expect(r.mastery.needsRefreshSince).toBeUndefined();
  });
  it('rejects a non-audit event or an ungraded one', () => {
    expect(() => onAuditEvent({ audit: row, stats, event: ev({ kind: 'review', correct: false }), facetEvents: [], dayOf })).toThrow();
    expect(() => onAuditEvent({ audit: row, stats, event: ev({ kind: 'audit' }), facetEvents: [], dayOf })).toThrow();
  });
});

describe('week keys, week end and the honest-mastery rate', () => {
  it('ISO week keys', () => {
    expect(isoWeekKey('2026-01-05')).toBe('2026-W02');
    expect(isoWeekKey('2026-01-01')).toBe('2026-W01');
    expect(isoWeekKey('2027-01-01')).toBe('2026-W53');
    expect(isoWeekKey('2024-12-30')).toBe('2025-W01');
    expect(weekKeysBack('2026-W02', 3)).toEqual(['2026-W02', '2026-W01', '2025-W52']);
  });
  it('unfinished audits of past weeks become skipped (no penalty); current week untouched', () => {
    const rows: AuditRow[] = [
      { ...row, id: '1', weekKey: '2026-W05', status: 'scheduled' },
      { ...row, id: '2', weekKey: '2026-W05', status: 'passed' },
      { ...row, id: '3', weekKey: '2026-W06', status: 'scheduled' },
    ];
    expect(closeWeek(rows, '2026-W06')).toEqual([{ ...rows[0], status: 'skipped' }]);
  });
  it('rate = passes / (passes + fails) over the last 12 weeks, with n; skipped do not count', () => {
    const mk = (id: string, weekKey: string, status: AuditRow['status']): AuditRow => ({ ...row, id, weekKey, status });
    const rows = [
      mk('1', '2026-W10', 'passed'), mk('2', '2026-W10', 'passed'), mk('3', '2026-W05', 'failed'), mk('4', '2026-W05', 'skipped'),
      mk('5', '2025-W52', 'passed'), // 11 weeks back from W10 → inside
      mk('6', '2025-W50', 'failed'), // 13 weeks back → outside
      mk('7', '2026-W10', 'scheduled'),
    ];
    expect(honestMasteryRate(rows, '2026-W10')).toEqual({ rate: 0.75, passes: 3, fails: 1, n: 4 });
    expect(honestMasteryRate([], '2026-W10')).toEqual({ rate: null, passes: 0, fails: 0, n: 0 });
  });
});
