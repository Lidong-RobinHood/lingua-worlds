// ADR-0094: the opening is read from the append-only review log — the start (what the learner began with) and the count
// (course words and patterns met since). Pure folds: no storage, no clock.
import { describe, expect, it } from 'vitest';
import { CITY_RULE_FROM, gateUnitOf, startEvents, unitsMet } from '../../src';
import type { ReviewEvent } from '../../src';

let n = 0;
const ev = (unitId: string, ts: number, extra: Partial<ReviewEvent> = {}): ReviewEvent => ({ id: `e${n++}`, profileId: 'p', lang: 'xx', ts, dayKey: 'd', deviceId: 'd', kind: 'review', unitId, facet: 'W', taskType: 't', mode: 'screen', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v', ...extra }) as ReviewEvent;
const AFTER = CITY_RULE_FROM + 86_400_000;
const BEFORE = CITY_RULE_FROM - 86_400_000;

describe('the learner’s start', () => {
  it('a new learner: only the first placement belongs to the start; lessons after the rule began are progress', () => {
    const probes = [ev('u1', AFTER, { kind: 'probe', sessionId: 'pl1' }), ev('u2', AFTER + 5, { kind: 'probe', sessionId: 'pl1' })];
    const lesson = [ev('u3', AFTER + 10, { sessionId: 's1' }), ev('u4', AFTER + 11, { sessionId: 's1' })];
    const start = startEvents([...lesson, ...probes]);
    expect(start.map((e) => e.unitId).sort()).toEqual(['u1', 'u2']);
  });

  it('a second placement later is progress, never a new start (an open city cannot close)', () => {
    const first = [ev('u1', AFTER, { kind: 'probe', sessionId: 'pl1' })];
    const again = [ev('u2', AFTER + 99_000_000, { kind: 'probe', sessionId: 'pl2' })];
    expect(startEvents([...again, ...first]).map((e) => e.unitId)).toEqual(['u1']);
  });

  it('an existing tester: everything before the rule began is the start, so what their level opened stays open', () => {
    const old = [ev('u1', BEFORE), ev('u2', BEFORE - 5)];
    const fresh = [ev('u3', AFTER)];
    expect(startEvents([...old, ...fresh]).map((e) => e.unitId).sort()).toEqual(['u1', 'u2']);
  });

  it('is empty without evidence (the self-rated seed needs no events)', () => {
    expect(startEvents([])).toEqual([]);
  });
});

describe('the count', () => {
  const course = new Set(['u1', 'u2', 'u3']);
  it('counts course units with evidence once each; user units and correction markers do not count', () => {
    const events = [ev('u1', 1), ev('u1', 2), ev('u2', 3), ev('x9', 4), ev('u3', 5, { voidsEventId: 'e0' })];
    expect(unitsMet(events, course)).toBe(2);
  });

  it('only grows with more events', () => {
    const a = [ev('u1', 1)];
    expect(unitsMet([...a, ev('u2', 2)], course)).toBeGreaterThanOrEqual(unitsMet(a, course));
  });

  it('names the unit by what the course holds', () => {
    expect(gateUnitOf([{ kind: 'lexeme' }, { kind: 'lexeme' }])).toBe('words');
    expect(gateUnitOf([{ kind: 'grammar' }])).toBe('patterns');
    expect(gateUnitOf([{ kind: 'lexeme' }, { kind: 'grammar' }])).toBe('mixed');
  });
});
