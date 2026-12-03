// ALGORITHMS §7 known-word coverage. Data is generic (lemma keys are opaque strings, as from any pack).
import { describe, expect, it } from 'vitest';
import { coverage, coverageBand, createCoverageCache, isKnown, type CoverageDeps } from '../../src';

/** Lemmas `k0..k(n-1)` are known via an R card ≥ 0.90; `u*` lemmas have units but nothing known. */
function deps(extra: Partial<CoverageDeps> = {}): CoverageDeps {
  return {
    alwaysKnown: (l) => l === '.' || l === '42',
    unitByLemma: (l) => (l.startsWith('k') || l.startsWith('u') || l.startsWith('t') ? `unit:${l}` : undefined),
    cardR: (unitId, facet) => (unitId.startsWith('unit:k') ? (facet === 'R' ? 0.95 : 0.91) : undefined),
    knowledgeK: () => undefined,
    grammarK: () => 1,
    ...extra,
  };
}

const text = (counts: Record<string, number>, grammarIds?: string[]) => ({ lemmaCounts: counts, ...(grammarIds ? { grammarIds } : {}) });

describe('isKnown (§7)', () => {
  it('always-known lemmas count without a unit', () => {
    expect(isKnown('.', 'read', deps())).toBe(true);
  });
  it('a lemma without a unit is unknown', () => {
    expect(isKnown('zzz', 'read', deps())).toBe(false);
  });
  it('an active card decides by R ≥ 0.90 and wins over K', () => {
    const d = deps({ cardR: () => 0.89, knowledgeK: () => 0.99 });
    expect(isKnown('k1', 'read', d)).toBe(false);
    expect(isKnown('k1', 'read', deps())).toBe(true);
  });
  it('reading uses facet R and skill reading; listening uses facet L and skill listening', () => {
    const facets: string[] = [];
    const skills: string[] = [];
    const d = deps({ cardR: (_, f) => (facets.push(f), undefined), knowledgeK: (_, s) => (skills.push(s), undefined) });
    isKnown('u1', 'read', d);
    isKnown('u1', 'listen', d);
    expect(facets).toEqual(['R', 'L']);
    expect(skills).toEqual(['reading', 'listening']);
  });
  it('an unknown lemma with inferred K 0.92 counts', () => {
    expect(isKnown('u1', 'read', deps({ knowledgeK: () => 0.92 }))).toBe(true);
    expect(isKnown('u1', 'read', deps({ knowledgeK: () => 0.89 }))).toBe(false);
  });
  it('listening ignores reading-only transfer (shared-script meaning)', () => {
    const readingOnly = (_: string, channel: 'read' | 'listen') => channel === 'read';
    const d = deps({ transferKnown: readingOnly });
    expect(isKnown('t1', 'read', d)).toBe(true);
    expect(isKnown('t1', 'listen', d)).toBe(false);
  });
});

describe('coverage (§7)', () => {
  it('empty text → 1, comfort, 0 new per 100', () => {
    expect(coverage(text({}), 'read', deps())).toEqual({ lexical: 1, grammar: 1, newPer100: 0, band: 'comfort' });
  });
  it('100 tokens with 95 known → 0.95 standard, 5 new per 100', () => {
    const counts: Record<string, number> = { k0: 90, '.': 5, u1: 3, u2: 2 };
    const c = coverage(text(counts), 'read', deps());
    expect(c.lexical).toBeCloseTo(0.95, 10);
    expect(c.newPer100).toBeCloseTo(5, 10);
    expect(c.band).toBe('standard');
  });
  it('accepts a Map of lemma counts', () => {
    const c = coverage({ lemmaCounts: new Map([['k0', 99], ['u1', 1]]) }, 'read', deps());
    expect(c.lexical).toBeCloseTo(0.99, 10);
    expect(c.band).toBe('comfort');
  });
  it('bands: ≥0.98 comfort, ≥0.95 standard, ≥0.90 intensive, else challenging', () => {
    expect(coverageBand(0.98)).toBe('comfort');
    expect(coverageBand(0.979)).toBe('standard');
    expect(coverageBand(0.95)).toBe('standard');
    expect(coverageBand(0.9)).toBe('intensive');
    expect(coverageBand(0.899)).toBe('challenging');
  });
  it('grammar coverage caps the band (eff = min(lexical, grammar + 0.05))', () => {
    const g = ['g1', 'g2', 'g3', 'g4'];
    const d = deps({ grammarK: (id) => (id === 'g4' ? 0.2 : 0.8) });
    const c = coverage(text({ k0: 100 }, g), 'read', d);
    expect(c.lexical).toBe(1);
    expect(c.grammar).toBeCloseTo(0.75, 10);
    expect(c.band).toBe('challenging'); // 0.80 < 0.90
    const c2 = coverage(text({ k0: 100 }, g), 'read', deps({ grammarK: (id) => (id === 'g4' ? 0.6 : 0.8) }));
    expect(c2.grammar).toBe(1);
    expect(c2.band).toBe('comfort');
  });
  it('grammar uses the skill for the channel; unknown grammar K counts as not known', () => {
    const asked: string[] = [];
    const c = coverage(text({ k0: 10 }, ['g1']), 'listen', deps({ grammarK: (_, s) => (asked.push(s), undefined) }));
    expect(asked).toEqual(['listening']);
    expect(c.grammar).toBe(0);
  });
  it('cache returns the same result per (text, channel, dayKey) without recomputing', () => {
    const cache = createCoverageCache();
    let calls = 0;
    const d = deps({ alwaysKnown: () => (calls++, true) });
    const t = text({ a: 1 });
    const a = cache.get('text-1', 'read', '2026-01-01', () => coverage(t, 'read', d));
    const b = cache.get('text-1', 'read', '2026-01-01', () => coverage(t, 'read', d));
    expect(b).toBe(a);
    expect(calls).toBe(1);
    cache.get('text-1', 'read', '2026-01-02', () => coverage(t, 'read', d));
    cache.get('text-1', 'listen', '2026-01-02', () => coverage(t, 'listen', d));
    expect(calls).toBe(3);
  });
});
