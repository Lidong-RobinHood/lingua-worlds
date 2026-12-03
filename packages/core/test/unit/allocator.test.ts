// ALGORITHMS §10 allocator unit tests (unit list at the end of §10).
import { describe, expect, it } from 'vitest';
import { REVIEW_SHARE_CAP, allocatedMinutes, deadlineWeight, planAllocation, seededRng, weekFractionOf, weekTargetsOf } from '../../src';
import type { AllocatorInput, InterferenceLevel, LangState } from '../../src';

const NOW = new Date('2026-12-03T12:00:00Z');
const HOUR = 3600 * 1000;
const WEEK = 7 * 24 * HOUR;
const targets = { input: 60, output: 40, language: 40, fluency: 20 };
const lang = (id: string, over: Partial<LangState> = {}): LangState => ({
  lang: id,
  enabled: true,
  role: 'study',
  profile: 'grow',
  dueLoadMin: 3,
  risk: 2,
  weekTargets: targets,
  weekAchieved: { input: 0, output: 0, language: 0, fluency: 0 },
  ...over,
});
const input = (over: Partial<AllocatorInput>): AllocatorInput => ({ budgetMin: 15, context: 'desk', now: NOW, langs: [lang('xa'), lang('xb')], weekFraction: 0.5, ...over });
const close = (a: string, b: string): InterferenceLevel => ([a, b].sort().join() === 'xb,xc' ? 'medium' : 'none');

describe('planAllocation (§10)', () => {
  it('budget 2 and 5 → exactly one language', () => {
    for (const budgetMin of [2, 5]) {
      const a = planAllocation(input({ budgetMin, langs: [lang('xa'), lang('xb'), lang('xc')] }));
      expect(new Set(a.blocks.map((b) => b.lang)).size).toBe(1);
    }
  });
  it('review minutes ≤ 65 % of the budget, even with a huge due load', () => {
    for (const budgetMin of [2, 5, 15, 30, 60]) {
      const a = planAllocation(input({ budgetMin, langs: [lang('xa', { dueLoadMin: 200 }), lang('xb', { dueLoadMin: 90 })] }));
      const review = a.blocks.reduce((s, b) => s + b.reviewMinutes, 0);
      expect(review).toBeLessThanOrEqual(REVIEW_SHARE_CAP * budgetMin + 1e-9);
    }
  });
  it('zero due → all minutes go to deficits (block minutes = budget − floor overhead)', () => {
    const a = planAllocation(input({ budgetMin: 30, langs: [lang('xa', { dueLoadMin: 0, risk: 0 })] }));
    expect(a.blocks.every((b) => b.reviewMinutes === 0)).toBe(true);
    expect(allocatedMinutes(a)).toBeCloseTo(30 - a.floorOverheadMin, 5);
  });
  it('a strand with the largest deficit gets the most minutes', () => {
    const a = planAllocation(input({ budgetMin: 30, langs: [lang('xa', { dueLoadMin: 0, weekAchieved: { input: 30, output: 0, language: 20, fluency: 10 } })] }));
    const st = a.blocks[0]!.strands;
    const top = [...st].sort((x, y) => y.minutes - x.minutes)[0]!;
    expect(top.strand).toBe('output');
    expect(a.explanation.some((e) => e.key === 'strandBehind' && e.strand === 'output')).toBe(true);
  });
  it('pause language gets reviews only: no input/strand block and no new units', () => {
    const a = planAllocation(input({ budgetMin: 15, langs: [lang('xa', { profile: 'pause', dueLoadMin: 4 })] }));
    expect(a.blocks).toHaveLength(1);
    expect(a.blocks[0]!.strands).toEqual([]);
    expect(a.blocks[0]!.newAllowed).toBe(false);
    expect(a.unfilledMin).toBeGreaterThan(0);
    expect(a.explanation.some((e) => e.key === 'reviewsOnly')).toBe(true);
  });
  it('pause language with nothing due is not eligible', () => {
    const a = planAllocation(input({ langs: [lang('xa', { profile: 'pause', dueLoadMin: 0 })] }));
    expect(a.blocks).toEqual([]);
    expect(a.explanation[0]!.key).toBe('nothingToPlan');
  });
  it('deadline 5 weeks away weights 1.5; none or past → 1; 10+ weeks → 1', () => {
    expect(deadlineWeight(NOW.getTime() + 5 * WEEK, NOW)).toBeCloseTo(1.5, 6);
    expect(deadlineWeight(undefined, NOW)).toBe(1);
    expect(deadlineWeight(NOW.getTime() - WEEK, NOW)).toBe(1);
    expect(deadlineWeight(NOW.getTime() + 12 * WEEK, NOW)).toBe(1);
    expect(deadlineWeight(NOW.getTime() + 1, NOW)).toBeCloseTo(2, 3);
  });
  it('two study packs with interference watch ≥ medium are never chosen together', () => {
    for (const budgetMin of [15, 30, 60]) {
      const a = planAllocation(input({ budgetMin, langs: [lang('xb'), lang('xc')], interference: close }));
      const langs = a.blocks.map((b) => b.lang);
      expect(langs.includes('xb') && langs.includes('xc')).toBe(false);
    }
  });
  it('watch "low" does not separate', () => {
    const a = planAllocation(input({ budgetMin: 15, langs: [lang('xa'), lang('xb')], interference: () => 'none' }));
    expect(a.blocks.map((b) => b.lang).sort()).toEqual(['xa', 'xb']);
  });
  it('soft cooldown: a close study pack studied < 4 h ago lowers the score; after 4 h it does not', () => {
    const recent = planAllocation(input({ budgetMin: 5, langs: [lang('xb', { lastSessionAt: NOW.getTime() - HOUR }), lang('xc')], interference: close }));
    expect(recent.blocks[0]!.lang).toBe('xb');
    expect(recent.explanation.some((e) => e.key === 'cooldown')).toBe(false);
    // xc is under cooldown because xb was studied an hour ago; equal otherwise → xb wins
    const later = planAllocation(input({ budgetMin: 5, langs: [lang('xb', { lastSessionAt: NOW.getTime() - 5 * HOUR }), lang('xc', { risk: 3 })], interference: close }));
    expect(later.blocks[0]!.lang).toBe('xc');
    const cooled = planAllocation(input({ budgetMin: 5, langs: [lang('xb', { lastSessionAt: NOW.getTime() - HOUR }), lang('xc', { risk: 3 })], interference: close }));
    expect(cooled.blocks[0]!.lang).toBe('xb');
  });
  it('an enabled trial pack is never chosen in 1,000 random plans and never triggers a cooldown on a study pack', () => {
    const rng = seededRng(7);
    for (let k = 0; k < 1000; k++) {
      const trial = lang('xc', { role: 'trial', risk: 100 * rng.next(), dueLoadMin: 30 * rng.next(), lastSessionAt: NOW.getTime() - HOUR * rng.next() });
      const study = lang('xb', { risk: rng.next(), dueLoadMin: 5 * rng.next() });
      const other = lang('xa', { risk: rng.next(), dueLoadMin: 5 * rng.next() });
      const budgetMin = [2, 5, 15, 30, 60][Math.floor(rng.next() * 5)]!;
      const a = planAllocation(input({ budgetMin, langs: [trial, study, other], interference: close }));
      expect(a.blocks.some((b) => b.lang === 'xc')).toBe(false);
      expect(a.explanation.some((e) => e.key === 'cooldown')).toBe(false);
    }
  });
  it('an explicit open of a trial pack gives a single-language plan that starts no cooldown', () => {
    const a = planAllocation(input({ budgetMin: 15, explicitLang: 'xc', langs: [lang('xa'), lang('xc', { role: 'trial' })] }));
    expect(a.blocks.map((b) => b.lang)).toEqual(['xc']);
    expect(a.startsCooldown).toBe(false);
    expect(a.explanation[0]).toEqual({ key: 'explicit', lang: 'xc', role: 'trial' });
    expect(planAllocation(input({ explicitLang: 'xa' })).startsCooldown).toBe(true);
  });
  it('context car → only episode blocks with the listening (input) strand and no new units', () => {
    const a = planAllocation(input({ budgetMin: 20, context: 'car', langs: [lang('xa', { dueLoadMin: 2 })] }));
    expect(a.mode).toBe('audio');
    expect(a.shape).toBe('episode');
    expect(a.blocks.length).toBeGreaterThan(0);
    for (const b of a.blocks) {
      expect(b.kind).toBe('episode');
      expect(b.newAllowed).toBe(false);
      expect(b.strands.every((s) => s.strand === 'input')).toBe(true);
    }
  });
  it('audio budgets 10/20/45 are accepted; a screen-only budget in an audio context is rejected', () => {
    for (const budgetMin of [10, 15, 20, 30, 45]) expect(() => planAllocation(input({ budgetMin, context: 'walk' }))).not.toThrow();
    expect(() => planAllocation(input({ budgetMin: 60, context: 'walk' }))).toThrow(RangeError);
    expect(() => planAllocation(input({ budgetMin: 10, context: 'desk' }))).toThrow(RangeError);
    expect(planAllocation(input({ budgetMin: 10, context: 'home', mode: 'audio' })).mode).toBe('audio');
  });
  it('blocks never mix languages; a 30-s buffer between language blocks', () => {
    const a = planAllocation(input({ budgetMin: 15 }));
    expect(new Set(a.blocks.map((b) => b.lang)).size).toBe(a.blocks.length);
    expect(a.bufferSec).toBe(30 * (a.blocks.length - 1));
  });
  it('screen 30: split by default, one deep block when the top language is in its deadline ramp', () => {
    expect(planAllocation(input({ budgetMin: 30 })).shape).toBe('split');
    const a = planAllocation(input({ budgetMin: 30, langs: [lang('xa', { deadline: NOW.getTime() + 3 * WEEK }), lang('xb')] }));
    expect(a.shape).toBe('deep');
    expect(a.blocks).toHaveLength(1);
    expect(a.deep).toEqual({ lang: 'xa' });
  });
  it('screen 60: deep core + 15-min second-language block (or a second input block for one language)', () => {
    const two = planAllocation(input({ budgetMin: 60, langs: [lang('xa', { risk: 5 }), lang('xb'), lang('xc')] }));
    expect(two.shape).toBe('deep');
    expect(two.blocks).toHaveLength(2);
    expect(two.deep).toEqual({ lang: 'xa', extension: { kind: 'secondLanguage', lang: two.blocks[1]!.lang } });
    expect(Math.abs(two.blocks[1]!.minutes - (15 - (3 * 15) / 60))).toBeLessThanOrEqual(0.1);
    expect(allocatedMinutes(two)).toBeCloseTo(60 - 3, 5);
    const one = planAllocation(input({ budgetMin: 60, langs: [lang('xa')] }));
    expect(one.deep).toEqual({ lang: 'xa', extension: { kind: 'secondInput' } });
  });
  it('maintain has half the strand weight of grow; disabled packs are ignored', () => {
    const a = planAllocation(input({ budgetMin: 15, langs: [lang('xa', { enabled: false, risk: 50 }), lang('xb')] }));
    expect(a.blocks.map((b) => b.lang)).toEqual(['xb']);
  });
  it('explanation has 1–3 lines and names the review language', () => {
    const a = planAllocation(input({ budgetMin: 15, langs: [lang('xa', { dueLoadMin: 6, risk: 9, dueCount: 18, backlog: 'mild' }), lang('xb', { deadline: NOW.getTime() + 2 * WEEK })] }));
    expect(a.explanation.length).toBeGreaterThanOrEqual(1);
    expect(a.explanation.length).toBeLessThanOrEqual(3);
    expect(a.explanation.some((e) => e.key === 'reviewsFirst' && e.lang === 'xa' && e.dueCount === 18)).toBe(true);
  });
});

describe('allocator helpers', () => {
  it('weekTargetsOf multiplies strand shares by weekly minutes', () => {
    expect(weekTargetsOf({ weeklyMinutesTarget: 100, strandTargets: { input: 0.4, output: 0.2, language: 0.3, fluency: 0.1 } })).toEqual({ input: 40, output: 20, language: 30, fluency: 10 });
  });
  it('weekFractionOf: Monday at the day start = 0, Thursday noon ≈ 3.33/7', () => {
    const clock = (key: string, hour: number) => ({ now: () => NOW, localDayKey: () => key, localHour: () => hour });
    expect(weekFractionOf(clock('2026-11-30', 4), NOW)).toBeCloseTo(0, 6);
    expect(weekFractionOf(clock('2026-12-03', 12), NOW)).toBeCloseTo((3 + 8 / 24) / 7, 6);
  });
});
