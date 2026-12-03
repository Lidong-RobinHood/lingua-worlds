// ALGORITHMS §6.1 (model rebuilt from events), §6.3a nearest weights and jumps, §6.4a bracket from probe events.
import { describe, expect, it } from 'vitest';
import { buildLearnerModel, levelSeed } from '../../src';
import type { FrontierParams, ModelUnit, ReviewEvent } from '../../src';

const P: FrontierParams = { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: { reading: 0, listening: 4, spoken_interaction: 8, spoken_production: 8, written_production: 6 }, skillOffsetOverrides: {} };
const units: Record<string, ModelUnit> = { a: { id: 'a', difficulty: 63 }, b: { id: 'b', difficulty: 66 }, c: { id: 'c', difficulty: 70 }, e: { id: 'e', difficulty: 56 } };
let n = 0;
const ev = (unitId: string, correct: boolean, extra: Partial<ReviewEvent> = {}): ReviewEvent => ({
  id: `e${String(++n).padStart(4, '0')}`, profileId: 'p', lang: 'xx', ts: n, dayKey: 'd', deviceId: 'dev', kind: 'review', unitId, facet: 'W', taskType: 't', mode: 'screen', taskFormat: 'typedShort',
  correct, confidence: 'sure', evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v', ...extra,
});
const build = (events: ReviewEvent[]) => buildLearnerModel({ params: P, d0: 62, receptionOnly: true, events, unitOf: (id) => units[id] });

describe('levelSeed', () => {
  it('maps a self-rated label to d0; beginner, not sure or missing → 0', () => {
    const levels = [{ label: 'N2', cefrApprox: 'B1–B2', d0: 62 }];
    expect(levelSeed(levels, 'N2')).toBe(62);
    expect(levelSeed(levels, 'beginner')).toBe(0);
    expect(levelSeed(levels, undefined)).toBe(0);
  });
});

describe('buildLearnerModel', () => {
  it('starts at the seeds and moves with weighted events; voided events are ignored', () => {
    expect(build([]).theta('skill:written_production')).toBe(58);
    const bad = ev('e', false);
    const m = build([bad, ev('e', true, { voidsEventId: bad.id, evidenceWeight: 0 })]);
    expect(m.theta('skill:written_production')).toBe(58);
    expect(build([ev('e', true)]).theta('skill:written_production')).toBeGreaterThan(58);
    expect(build([ev('e', true, { evidenceWeight: 0.6 })]).theta('skill:written_production')).toBeLessThan(build([ev('e', true)]).theta('skill:written_production'));
  });
  it('ADR-0047: a correct word-pieces answer moves θ less than the same typed answer at the same weight (choice-like guess rate)', () => {
    const th = (extra: Partial<ReviewEvent>) => build([ev('e', true, { evidenceWeight: 0.5, ...extra })]).theta('skill:written_production');
    expect(th({ taskFormat: 'pieces' })).toBeLessThan(th({}));
    expect(th({ taskFormat: 'pieces' })).toBeCloseTo(th({ taskFormat: 'choice' }));
  });
  it('exposure counts as outcome 1 with its small weight', () => {
    const m = build([ev('e', false, { kind: 'exposure', facet: 'L', evidenceWeight: 0.15, correct: undefined })]);
    expect(m.theta('skill:listening')).toBeGreaterThan(66);
  });
  it('nearest answers use weight 1.0 and jump θ after a block of 3 with 2 correct and sure', () => {
    const m = build([ev('a', true, { nearest: true, evidenceWeight: 0.7 }), ev('b', true, { nearest: true }), ev('c', false, { nearest: true })]);
    // updates first, then the jump: θ ≥ min(69, 58 + 8) = 66 unless the updates already moved it higher
    expect(m.theta('skill:written_production')).toBeGreaterThanOrEqual(66);
    expect(m.theta('skill:written_production')).toBeLessThanOrEqual(69);
  });
  it('a placement run with a bracket sets θ to the hardest correct-and-sure d_eff', () => {
    const probe = (u: string, ok: boolean) => ev(u, ok, { kind: 'probe', sessionId: 'pl1', evidenceWeight: 1 });
    const m = build([probe('a', true), probe('b', true), probe('c', false)]); // d_eff 69 ok, 72 ok, 76 fail → 76−72 ≤ 8
    expect(m.theta('skill:written_production')).toBe(72);
    const noBracket = build([probe('e', false)]);
    expect(noBracket.theta('skill:written_production')).toBeLessThan(58);
  });
});
