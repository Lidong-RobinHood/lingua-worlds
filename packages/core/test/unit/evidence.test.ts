// ALGORITHMS §3 table-driven tests (§3.1–§3.4), incl. the misconception flag (§26.4).
import { describe, expect, it } from 'vitest';
import { OverconfidenceTracker, evaluate, rtClass, type Grade, type RtStats } from '../../src/scheduler/EvidenceService';

const cold: RtStats = { n: 0, median: 0, q25: 0, q90: 0 };
const base: Grade = { kind: 'review', facet: 'W', taskFormat: 'typedShort', correct: true, confidence: 'sure', rtMs: 8000, hintsUsed: 0, replays: 0, overridden: false, mode: 'screen', pickerContext: 'home' };
const ev = (g: Partial<Grade>, rt: 'fast' | 'normal' | 'slow' | 'na' = 'normal', sttPassed = false) => evaluate({ ...base, ...g }, rt, { sttCheckPassed: sttPassed });

describe('evaluate (ALGORITHMS §3.3)', () => {
  it('correct, sure, normal → Good, eligible', () => expect(ev({})).toMatchObject({ rating: 3, weight: 1, masteryEligible: true }));
  it('correct, unsure → Hard, not eligible', () => expect(ev({ confidence: 'unsure' })).toMatchObject({ rating: 2, weight: 1, masteryEligible: false }));
  it('correct, no confidence given → weak (Hard)', () => expect(ev({ confidence: undefined })).toMatchObject({ rating: 2, masteryEligible: false }));
  it('correct, sure, slow → Hard, weight 0.7', () => expect(ev({}, 'slow')).toMatchObject({ rating: 2, weight: 0.7, masteryEligible: false }));
  it('correct, sure, fast → Easy', () => expect(ev({}, 'fast')).toMatchObject({ rating: 4, masteryEligible: true }));
  it('wrong, unsure → Again, no misconception', () => expect(ev({ correct: false, confidence: 'unsure' })).toMatchObject({ rating: 1, weight: 1, masteryEligible: false, misconception: false }));
  it('wrong, sure → Again + misconception', () => expect(ev({ correct: false })).toMatchObject({ rating: 1, misconception: true }));
  it('choice format, correct, sure → Good, not eligible', () => expect(ev({ taskFormat: 'choice' })).toMatchObject({ rating: 3, masteryEligible: false }));
  it('exposure → no rating, weight 0.15', () => {
    const r = ev({ kind: 'exposure' });
    expect(r.rating).toBeUndefined();
    expect(r).toMatchObject({ weight: 0.15, masteryEligible: false });
  });
  it('pretest → no rating, weight 0.3', () => {
    const r = ev({ kind: 'pretest' });
    expect(r.rating).toBeUndefined();
    expect(r.weight).toBe(0.3);
  });
  it('mock, probe, challenge → no rating', () => {
    for (const kind of ['mock', 'probe', 'challenge'] as const) expect(ev({ kind }).rating).toBeUndefined();
  });
  it("screen/recap 'knew' → Hard, 0.6", () => expect(ev({ kind: 'self_report', selfReport: 'knew' })).toMatchObject({ rating: 2, weight: 0.6, masteryEligible: false }));
  it("headset 'again' → Again, weight 1", () => expect(ev({ kind: 'self_report', selfReport: 'again' })).toMatchObject({ rating: 1, weight: 1, masteryEligible: false }));
  it('headset next-track → exposure, no rating', () => expect(ev({ kind: 'exposure', selfReport: 'skip' }).rating).toBeUndefined());
  it('override "I was right" → Hard, 0.6, not eligible', () => expect(ev({ overridden: true })).toMatchObject({ rating: 2, weight: 0.6, masteryEligible: false }));
  it('hints used → Hard', () => expect(ev({ hintsUsed: 1 })).toMatchObject({ rating: 2, masteryEligible: false }));
  it('partial (register) → Hard', () => expect(ev({ partial: 'register' })).toMatchObject({ rating: 2, masteryEligible: false }));
  it('spoken selfCompare matched → Good, 0.6, eligible on the spoken track only', () => {
    expect(ev({ facet: 'S', taskFormat: 'spoken', spokenRoute: 'selfCompare', selfReport: 'knew' })).toMatchObject({ rating: 3, weight: 0.6, masteryEligible: true, track: 'spoken' });
    expect(ev({ facet: 'W', taskFormat: 'spoken', spokenRoute: 'selfCompare' })).toMatchObject({ masteryEligible: false, track: 'spoken' });
  });
  it('spoken selfCompare "not yet" → Hard, not eligible', () => expect(ev({ facet: 'S', taskFormat: 'spoken', spokenRoute: 'selfCompare', selfReport: 'again' })).toMatchObject({ rating: 2, masteryEligible: false }));
  it('spoken stt before the accuracy check → Good, not eligible; after → eligible', () => {
    expect(ev({ facet: 'S', taskFormat: 'spoken', spokenRoute: 'stt' })).toMatchObject({ rating: 3, masteryEligible: false });
    expect(ev({ facet: 'S', taskFormat: 'spoken', spokenRoute: 'stt' }, 'normal', true)).toMatchObject({ masteryEligible: true });
  });
  it('typed reordering correct → Good, not eligible', () => expect(ev({ reorderTask: true })).toMatchObject({ rating: 3, masteryEligible: false }));
  it('car context → never eligible', () => expect(ev({ pickerContext: 'car' })).toMatchObject({ masteryEligible: false }));
  it('facet A (perception) is not a recall facet', () => expect(ev({ facet: 'A' })).toMatchObject({ masteryEligible: false }));
  describe('word pieces (ADR-0047)', () => {
    it('correct → Hard, weight 0.5, never eligible (even sure + fast)', () => {
      expect(ev({ taskFormat: 'pieces' }, 'fast')).toMatchObject({ rating: 2, weight: 0.5, masteryEligible: false });
      expect(ev({ taskFormat: 'pieces', confidence: 'unsure' })).toMatchObject({ rating: 2, weight: 0.5, masteryEligible: false });
      expect(ev({ taskFormat: 'pieces', kind: 'audit' })).toMatchObject({ rating: 2, weight: 0.5, masteryEligible: false });
      expect(ev({ taskFormat: 'pieces', overridden: true })).toMatchObject({ rating: 2, weight: 0.5, masteryEligible: false });
    });
    it('wrong → Again, weight 1.0; sure-but-wrong is still a misconception', () => {
      expect(ev({ taskFormat: 'pieces', correct: false })).toMatchObject({ rating: 1, weight: 1, masteryEligible: false, misconception: true });
      expect(ev({ taskFormat: 'pieces', correct: false, confidence: 'unsure' })).toMatchObject({ rating: 1, weight: 1, misconception: false });
    });
  });
  it('audit and transfer evaluate like review', () => {
    expect(ev({ kind: 'audit' })).toMatchObject({ rating: 3, masteryEligible: true });
    expect(ev({ kind: 'transfer' })).toMatchObject({ rating: 3, masteryEligible: true });
  });
});

describe('rtClass (ALGORITHMS §3.2), cold start', () => {
  const g = (rtMs: number, extra: Partial<Grade> = {}) => ({ ...base, rtMs, ...extra });
  it('typedShort 3000 ms → fast (≤ 5400)', () => expect(rtClass(g(3000), cold, 4)).toBe('fast'));
  it('typedShort 5400 ms → fast; 5401 → normal', () => {
    expect(rtClass(g(5400), cold, 4)).toBe('fast');
    expect(rtClass(g(5401), cold, 4)).toBe('normal');
  });
  // SPEC CONFLICT (open question to the owner): the §3.3 test list says "20000 → normal", but the binding
  // §3.2 formula gives q90 = 2 × 9000 = 18000 → slow for a short answer. The formula is implemented; a
  // 20 s answer is normal only for answers of ≥ 9 characters (length factor).
  it('typedShort 20000 ms → slow for a short answer (formula), normal for a 10-char answer', () => {
    expect(rtClass(g(20000), cold, 4)).toBe('slow');
    expect(rtClass(g(20000), cold, 10)).toBe('normal');
  });
  it('typedShort 30000 ms → slow', () => expect(rtClass(g(30000), cold, 4)).toBe('slow'));
  it('audio mode or missing RT → na', () => {
    expect(rtClass(g(3000, { mode: 'audio' }), cold, 4)).toBe('na');
    expect(rtClass({ ...base, rtMs: undefined }, cold, 4)).toBe('na');
  });
  it('length factor beyond 6 chars widens the fast threshold', () => expect(rtClass(g(6000), cold, 16)).toBe('fast'));
  it('uses learner stats once n ≥ 30, capped by ABS_SLOW_MS', () => {
    const stats: RtStats = { n: 40, median: 4000, q25: 3000, q90: 50000 };
    expect(rtClass(g(2900), stats, 4)).toBe('fast');
    expect(rtClass(g(30000), stats, 4)).toBe('slow');
  });
});

describe('over-confidence check (ALGORITHMS §3.4)', () => {
  it('triggers at 16 wrong of 100 sure answers, not at 15, then needs 50 explicit answers', () => {
    const t = new OverconfidenceTracker();
    for (let i = 0; i < 85; i++) t.recordSure(true);
    for (let i = 0; i < 15; i++) t.recordSure(false);
    expect(t.explicitRequired()).toBe(false);
    expect(t.sureCorrectRate()).toBeCloseTo(0.85);
    t.recordSure(false); // window slides: 84 right, 16 wrong
    expect(t.explicitRequired()).toBe(true);
    for (let i = 0; i < 49; i++) t.recordAnswer();
    expect(t.explicitRequired()).toBe(true);
    t.recordAnswer();
    expect(t.explicitRequired()).toBe(false);
  });
});
