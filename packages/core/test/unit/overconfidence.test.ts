// ALGORITHMS §3.4: calibration rebuilt from the review log (voided events ignored).
import { describe, expect, it } from 'vitest';
import { overconfidenceFrom } from '../../src';
import type { ReviewEvent } from '../../src';

let n = 0;
const ev = (correct: boolean, confidence: 'sure' | 'unsure', extra: Partial<ReviewEvent> = {}): ReviewEvent => ({
  id: `e${String(++n).padStart(4, '0')}`, profileId: 'p', lang: 'xx', ts: n, dayKey: 'd', deviceId: 'dev', kind: 'review', unitId: 'u', facet: 'W', taskType: 't', mode: 'screen',
  correct, confidence, evidenceWeight: 1, masteryEligible: false, schedulerVersion: 'v', ...extra,
});

describe('overconfidenceFrom', () => {
  it('16 wrong of 100 sure answers → explicit choice for the next 50 answers', () => {
    const events = [...Array.from({ length: 84 }, () => ev(true, 'sure')), ...Array.from({ length: 16 }, () => ev(false, 'sure'))];
    const t = overconfidenceFrom(events);
    expect(t.explicitRequired()).toBe(true);
    const after = overconfidenceFrom([...events, ...Array.from({ length: 49 }, () => ev(true, 'unsure'))]);
    expect(after.explicitRequired()).toBe(true);
    expect(overconfidenceFrom([...events, ...Array.from({ length: 50 }, () => ev(true, 'unsure'))]).explicitRequired()).toBe(false);
  });
  it('15 wrong of 100 does not trigger; unsure answers are not in the window', () => {
    const events = [...Array.from({ length: 85 }, () => ev(true, 'sure')), ...Array.from({ length: 15 }, () => ev(false, 'sure')), ...Array.from({ length: 30 }, () => ev(false, 'unsure'))];
    const t = overconfidenceFrom(events);
    expect(t.explicitRequired()).toBe(false);
    expect(t.sampleSize()).toBe(100);
    expect(t.sureCorrectRate()).toBeCloseTo(0.85);
  });
  it('a voided event and the void itself are ignored; non-graded kinds are ignored', () => {
    const wrong = ev(false, 'sure');
    const events = [wrong, ev(true, 'sure', { voidsEventId: wrong.id }), ev(true, 'sure', { kind: 'exposure' }), ev(true, 'sure', { overridden: true })];
    const t = overconfidenceFrom(events);
    expect(t.sampleSize()).toBe(1);
    expect(t.sureWrongRate()).toBe(0);
  });
});
