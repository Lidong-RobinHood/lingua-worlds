// ALGORITHMS §6.4a minimal placement probe (ADR-0037 bisection).
import { describe, expect, it } from 'vitest';
import { bracketed, nextProbe } from '../../src';
import type { ProbeAnswer, ProbeUnit } from '../../src';

const units: ProbeUnit[] = [60, 64, 68, 72, 76, 80, 84, 88].map((d) => ({ id: `u${d}`, dEff: d }));
const p0 = (u: ProbeUnit) => 1 / (1 + Math.exp((u.dEff - 70) / 5));
const ans = (d: number, c: 'S' | 'u' | 'x'): ProbeAnswer => ({ unitId: `u${d}`, dEff: d, correct: c !== 'x', sure: c === 'S' });

describe('nextProbe', () => {
  it('starts at p ≈ 0.5, then bisects between the hardest correct-and-sure and the easiest harder miss', () => {
    expect(nextProbe({ units, history: [], p0 })!.id).toBe('u68');
    expect(nextProbe({ units, history: [ans(68, 'S')], p0 })!.id).toBe('u80');
    expect(nextProbe({ units, history: [ans(68, 'S'), ans(80, 'u')], p0 })!.id).toBe('u76');
    expect(nextProbe({ units, history: [ans(68, 'x')], p0 })!.id).toBe('u64');
  });
  it('confirms a pinned upper bound once, then stops; stops at the budget', () => {
    const h = [ans(68, 'S'), ans(80, 'u'), ans(76, 'S')];
    expect(nextProbe({ units, history: h, p0 })!.id).toBe('u84');
    expect(nextProbe({ units, history: [...h, ans(84, 'x')], p0 })).toBeUndefined();
    expect(nextProbe({ units, history: [ans(68, 'S'), ans(72, 'S')], p0, budget: 2 })).toBeUndefined();
  });
  it('bracket = correct-and-sure plus a harder not-sure-or-wrong answer ≤ 8 above', () => {
    expect(bracketed([ans(68, 'S'), ans(76, 'u')])).toBe(true);
    expect(bracketed([ans(68, 'S'), ans(80, 'x')])).toBe(false);
    expect(bracketed([ans(68, 'u'), ans(72, 'x')])).toBe(false);
  });
});
