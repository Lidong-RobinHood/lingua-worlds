// ALGORITHMS §6.1 learner model and §6.5 seeds/ruler (unit tests listed in §6.5).
import { describe, expect, it } from 'vitest';
import { LearnerModel, bandWindow, frontierDelta, inBand, rulerLabel, seedThetas } from '../../src';
import type { FrontierParams } from '../../src';

const P: FrontierParams = {
  targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108,
  skillOffsets: { reading: 0, listening: 4, spoken_interaction: 8, spoken_production: 8, written_production: 6 },
  skillOffsetOverrides: { 'cluster:PP,QQ': { written_production: 12 } },
};
const unit = (d: number, clusterId?: string) => ({ id: `u${d}`, difficulty: d, ...(clusterId ? { clusterId } : {}) });

describe('LearnerModel (§6.1)', () => {
  it('δ = 13.5 at the defaults', () => {
    expect(frontierDelta(P)).toBeCloseTo(13.5, 1);
  });
  it('predict at θ = d_eff (typed) → 0.85 ± 0.005; at θ = d_eff − 13.4 → ≈ 0.50', () => {
    const m = new LearnerModel(P);
    m.seedSkill('written_production', 66);
    expect(m.predict(unit(60), 'W', 'typed')).toBeCloseTo(0.85, 2);
    m.seedSkill('written_production', 66 - 13.4);
    expect(Math.abs(m.predict(unit(60), 'W', 'typed') - 0.5)).toBeLessThan(0.02);
  });
  it('band windows match the table (±0.2)', () => {
    const [lo, hi] = bandWindow(P, P.band);
    expect(lo).toBeCloseTo(-4.2, 0);
    expect(Math.abs(lo + 4.2)).toBeLessThanOrEqual(0.2);
    expect(Math.abs(hi - 2.9)).toBeLessThanOrEqual(0.2);
    const [wlo, whi] = bandWindow(P, P.widenTo);
    expect(Math.abs(wlo + 13.4)).toBeLessThanOrEqual(0.2);
    expect(Math.abs(whi - 7.0)).toBeLessThanOrEqual(0.2);
    expect(inBand(0.85, P.band)).toBe(true);
    expect(inBand(0.79, P.band)).toBe(false);
  });
  it('cluster overrides change the offset; a unit without override uses the pack skill offset', () => {
    const m = new LearnerModel(P);
    expect(m.dEff(unit(50, 'PP'), 'W')).toBe(62);
    expect(m.dEff(unit(50, 'XX'), 'W')).toBe(56);
    expect(m.dEff({ ...unit(50), skillOffsets: { written_production: 1 } }, 'W')).toBe(51);
  });
  it('update moves θ toward the outcome and k shrinks after 10 responses', () => {
    const m = new LearnerModel(P);
    m.seedSkill('reading', 50);
    const u = unit(50);
    const before = m.theta('skill:reading');
    m.update(u, 'R', 'typed', 1, 1);
    const step1 = m.theta('skill:reading') - before;
    expect(step1).toBeGreaterThan(0);
    for (let i = 0; i < 12; i++) m.update(u, 'R', 'typed', 0, 1);
    const t0 = m.theta('skill:reading');
    m.update(u, 'R', 'typed', 1, 1);
    const late = m.theta('skill:reading') - t0;
    expect(late).toBeGreaterThan(0);
    expect(late / (1 - m.predictAt(t0, u, 'R', 'typed'))).toBeCloseTo(2, 5);
    expect(m.cell('skill:reading')!.n).toBe(14);
  });
  it('θ never exceeds thetaMax or drops below 0', () => {
    const m = new LearnerModel(P);
    m.seedSkill('reading', 107);
    for (let i = 0; i < 50; i++) m.update(unit(108), 'R', 'typed', 1, 1);
    expect(m.theta('skill:reading')).toBeLessThanOrEqual(108);
    m.seedSkill('reading', 1);
    for (let i = 0; i < 50; i++) m.update(unit(1), 'R', 'typed', 0, 1);
    expect(m.theta('skill:reading')).toBeGreaterThanOrEqual(0);
  });
  it('cluster units update their cluster cell; the global cell is the n-weighted mean', () => {
    const m = new LearnerModel(P);
    m.seedSkill('written_production', 60);
    m.update(unit(54, 'AA'), 'W', 'typed', 1, 1);
    const c = m.cell('cluster:AA|written_production')!;
    expect(c.n).toBe(1);
    expect(c.theta).toBeGreaterThan(60);
    expect(m.theta('skill:written_production')).toBeCloseTo(c.theta, 6);
    expect(m.thetaFor(unit(54, 'AA'), 'W')).toBe(c.theta);
    expect(m.thetaFor(unit(54, 'BB'), 'W')).toBe(m.theta('skill:written_production'));
  });
});

describe('seeds and ruler (§6.5)', () => {
  it('self-rated JLPT N2 → reading 62; written 62 + 6 − 10 (reception-only framework)', () => {
    const s = seedThetas(62, P.skillOffsets, true);
    expect(s.reading).toBe(62);
    expect(s.written_production).toBe(58);
    expect(s.listening).toBe(66);
    expect(s.spoken_production).toBe(60);
  });
  it('a CEFR rating gets no productive discount', () => {
    expect(seedThetas(53, { ...P.skillOffsets, written_production: 4 }, false).written_production).toBe(57);
  });
  it('ruler tick label carries the official range', () => {
    expect(rulerLabel({ label: 'N2', cefrApprox: 'B1–B2' })).toBe('≈ N2 (B1–B2)');
    expect(rulerLabel({ label: 'B1', cefrApprox: 'B1' })).toBe('≈ B1');
  });
});
