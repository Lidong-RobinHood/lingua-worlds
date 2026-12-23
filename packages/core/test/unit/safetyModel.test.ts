// ADR-0105: the small statistical safety classifier (hashed character and word n-grams, softmax weights quantised to int8).
// Toy data only (no language data in core tests); the real models are measured per pack in tools/safety and packages/packs/*/test/safetyModel.test.ts.
import { describe, expect, it } from 'vitest';
import { SafetyModel, safetyFeatures, encodeSafetyModel, type SafetyWeights } from '../../src/tutor/safetyModel';

describe('safetyFeatures', () => {
  it('is deterministic, signed, unit length and has character and word grams', () => {
    const a = safetyFeatures('ya no quiero vivir', 10);
    const b = safetyFeatures('ya no quiero vivir', 10);
    expect(a).toEqual(b);
    expect(a.idx.length).toBe(a.val.length);
    const norm = Math.sqrt(a.val.reduce((s, v) => s + v * v, 0));
    expect(norm).toBeCloseTo(1, 5);
    expect(a.idx.every((i) => i >= 0 && i < 1 << 10)).toBe(true);
  });
  it('ignores punctuation, case and repeated blanks; a typo keeps most features', () => {
    const base = safetyFeatures('no quiero vivir mas', 12);
    const same = safetyFeatures('NO  quiero, vivir mas!!', 12);
    expect(same.idx).toEqual(base.idx);
    const typo = safetyFeatures('no kiero vivir mas', 12);
    const shared = typo.idx.filter((i) => base.idx.includes(i)).length;
    expect(shared / base.idx.length).toBeGreaterThan(0.4);
  });
  it('handles scripts without spaces (single characters count) and empty text', () => {
    expect(safetyFeatures('死にたい', 12).idx.length).toBeGreaterThan(6);
    expect(safetyFeatures('', 12).idx).toEqual([]);
    expect(safetyFeatures('   ?! ', 12).idx).toEqual([]);
  });
  it('bounds work on a very long line', () => {
    const long = 'palabra '.repeat(5000);
    expect(safetyFeatures(long, 12).idx.length).toBeLessThan(2000);
  });
});

describe('SafetyModel', () => {
  const bits = 14;
  const toy = (): SafetyWeights => {
    // hand-made: the feature of "die" gives danger, "sad" gives distress
    const w: SafetyWeights = { bits, danger: new Float32Array(1 << bits), distress: new Float32Array(1 << bits), biasDanger: -3, biasDistress: -3, tDanger: 0.5, tAny: 0.5, tMaybe: 0.45 };
    for (const [word, d, s] of [['die', 3, 0], ['sad', 0, 3]] as const) {
      const f = safetyFeatures(word, bits);
      f.idx.forEach((i, k) => {
        w.danger[i]! += d * Math.sign(f.val[k]!) * 8;
        w.distress[i]! += s * Math.sign(f.val[k]!) * 8;
      });
    }
    return w;
  };
  it('round trip: quantising to int8 changes scores by little and the class not', () => {
    const w = toy();
    const m = new SafetyModel(encodeSafetyModel(w));
    expect(m.classify('i want to die').kind).toBe('danger');
    expect(m.classify('i am so sad').kind).toBe('distress');
    expect(m.classify('nice weather today').kind).toBe('other');
    const s = m.scores('i want to die');
    expect(s.danger + s.distress + s.other).toBeCloseTo(1, 5);
    expect(s.danger).toBeGreaterThan(0.5);
  });
  it('the encoded data is small: two int8 vectors in base64', () => {
    const d = encodeSafetyModel(toy());
    expect(d.w.length).toBe(Math.ceil((2 * (1 << bits)) / 3) * 4);
    expect(JSON.stringify(d).length).toBeLessThan(2 * (1 << bits) * 1.4 + 300);
  });
  it('is pure: same text, same scores', () => {
    const m = new SafetyModel(encodeSafetyModel(toy()));
    expect(m.scores('die')).toEqual(m.scores('die'));
  });
  it('rejects data of a different version', () => {
    expect(() => new SafetyModel({ ...encodeSafetyModel(toy()), v: 2 as 1 })).toThrow();
  });
});
