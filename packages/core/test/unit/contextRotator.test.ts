// ALGORITHMS §5 context rotation (unit tests listed there).
import { describe, expect, it } from 'vitest';
import { contextPoolStatus, rotateContext, seededRng } from '../../src';
import type { ContentContextRow, ContextSeenRow, RotationInput } from '../../src';

const ctx = (id: string, extra: Partial<ContentContextRow> = {}): ContentContextRow => ({ id, unitIds: ['u'], text: `${id} text`, register: 'neutral', situation: 's', medium: 'chat', heldOut: false, gloss: {}, review: 'unreviewed', json: {}, ...extra });
const seen = (contextId: string, at: number, count = 1, facet: ContextSeenRow['facet'] = 'R'): ContextSeenRow => ({ profileId: 'p', unitId: 'u', contextId, facet, lastShownAt: at, count, lastResult: 'ok' });
const base = (over: Partial<RotationInput>): RotationInput => ({ unit: { id: 'u', register: 'neutral' }, facet: 'R', purpose: 'practice', slang: 'recognition', contexts: [], seen: [], ownRegisterSuccesses: 0, variantActive: false, rng: seededRng(3), ...over });

describe('rotateContext (§5)', () => {
  it('practice never returns a held-out context; transfer returns only held-out or null', () => {
    const cs = [ctx('a'), ctx('h', { heldOut: true }), ctx('b', { heldOutFor: ['u'] })];
    for (let i = 0; i < 20; i++) expect(['h', 'b']).not.toContain(rotateContext(base({ contexts: cs, rng: seededRng(i) }))!.id);
    for (let i = 0; i < 20; i++) expect(['h', 'b']).toContain(rotateContext(base({ contexts: cs, purpose: 'transfer', rng: seededRng(i) }))!.id);
    expect(rotateContext(base({ contexts: [ctx('a')], purpose: 'transfer' }))).toBeNull();
    // a context held out for another unit is a normal practice context here
    expect(rotateContext(base({ contexts: [ctx('x', { heldOutFor: ['other'] })] }))!.id).toBe('x');
  });
  it('production: 1 own-register success → own register only; 2 → adjacent registers allowed', () => {
    const cs = [ctx('n'), ctx('c', { register: 'casual' }), ctx('f', { register: 'formal' }), ctx('s', { register: 'slang' })];
    for (let i = 0; i < 20; i++) expect(rotateContext(base({ contexts: cs, facet: 'W', ownRegisterSuccesses: 1, rng: seededRng(i) }))!.id).toBe('n');
    const got = new Set(Array.from({ length: 40 }, (_, i) => rotateContext(base({ contexts: cs, facet: 'W', ownRegisterSuccesses: 2, rng: seededRng(i), seen: [] }))!.id));
    expect([...got].sort()).toEqual(['c', 'f', 'n']);
  });
  it('slang "recognition": slang contexts only for R/L/D; "off": never for a non-slang unit', () => {
    const cs = [ctx('s', { register: 'slang' })];
    expect(rotateContext(base({ contexts: cs, facet: 'R' }))!.id).toBe('s');
    expect(rotateContext(base({ contexts: cs, facet: 'W', ownRegisterSuccesses: 5, unit: { id: 'u', register: 'casual' } }))).toBeNull();
    expect(rotateContext(base({ contexts: cs, facet: 'R', slang: 'off' }))).toBeNull();
    expect(rotateContext(base({ contexts: cs, facet: 'R', slang: 'off', unit: { id: 'u', register: 'slang' } }))!.id).toBe('s');
  });
  it('avoidIds (ADR-0064 "Practise these") never returns an avoided context and never relaxes; avoidId still relaxes', () => {
    const cs = ['a', 'b', 'c'].map((id) => ctx(id));
    for (let i = 0; i < 20; i++) expect(rotateContext(base({ contexts: cs, avoidIds: ['a', 'b'], rng: seededRng(i) }))!.id).toBe('c');
    expect(rotateContext(base({ contexts: cs, avoidIds: ['a', 'b', 'c'] }))).toBeNull();
    expect(rotateContext(base({ contexts: [ctx('a')], avoidId: 'a' }))!.id).toBe('a');
  });
  it('ADR-0088 on-ramp: only sentences of ≤ maxTokens when one exists, else the shortest', () => {
    const cs = [ctx('long', { text: 'uno dos tres cuatro cinco seis siete ocho nueve diez' }), ctx('mid', { text: 'uno dos tres cuatro cinco' }), ctx('tiny', { text: 'uno dos' })];
    const tokens = (t: string) => t.split(' ').length;
    for (let i = 0; i < 20; i++) expect(['mid', 'tiny']).toContain(rotateContext(base({ contexts: cs, maxTokens: 6, tokens, rng: seededRng(i) }))!.id);
    for (let i = 0; i < 10; i++) expect(rotateContext(base({ contexts: [cs[0]!, cs[1]!], maxTokens: 3, tokens, rng: seededRng(i) }))!.id).toBe('mid');
  });
  it('vulgar contexts are never used for production', () => {
    const cs = [ctx('v', { register: 'vulgar' })];
    expect(rotateContext(base({ contexts: cs, facet: 'S', slang: 'on', ownRegisterSuccesses: 9, unit: { id: 'u', register: 'vulgar' } }))).toBeNull();
    expect(rotateContext(base({ contexts: cs, facet: 'R', slang: 'on' }))!.id).toBe('v');
  });
  it('recency: the last 3 shown contexts (any facet) are excluded when alternatives exist', () => {
    const cs = ['a', 'b', 'c', 'd'].map((id) => ctx(id));
    const s = [seen('a', 30), seen('b', 20, 1, 'W'), seen('c', 10)];
    for (let i = 0; i < 10; i++) expect(rotateContext(base({ contexts: cs, seen: s, rng: seededRng(i) }))!.id).toBe('d');
    expect(rotateContext(base({ contexts: cs.slice(0, 3), seen: s }))).not.toBeNull(); // relaxed
  });
  it('prefers a different medium than the last shown and fewer showings', () => {
    const cs = [ctx('a', { medium: 'chat' }), ctx('b', { medium: 'chat' }), ctx('c', { medium: 'email' }), ctx('d', { medium: 'chat' }), ctx('e', { medium: 'chat' })];
    const s = [seen('a', 50), seen('d', 40, 3), seen('e', 30, 3)];
    expect(rotateContext(base({ contexts: cs, seen: s }))!.id).toBe('c');
  });
  it('register trap: with V active, production sometimes picks the ambiguous situation', () => {
    const cs = [ctx('n'), ctx('amb', { situation: 'ambiguous' })];
    const picks = Array.from({ length: 400 }, (_, i) => rotateContext(base({ contexts: cs, facet: 'W', variantActive: true, rng: seededRng(i) }))!.id);
    expect(picks.includes('amb')).toBe(true);
  });
  it('typed cloze prefers contexts whose gap is at most half the sentence', () => {
    const cs = [ctx('long', { text: 'abcdefghij', json: { targetSpan: [0, 8] } }), ctx('ok', { text: 'abcdefghij', json: { targetSpan: [0, 3] } })];
    for (let i = 0; i < 10; i++) expect(rotateContext(base({ contexts: cs, facet: 'W', rng: seededRng(i) }))!.id).toBe('ok');
  });
});

describe('contextPoolStatus (§5 tiers)', () => {
  it('a captured unit with 1 context is "learning"; with 3 (one held out) it is ok', () => {
    expect(contextPoolStatus({ id: 'u', kind: 'captured' }, [ctx('a')])).toBe('learning');
    expect(contextPoolStatus({ id: 'u', kind: 'captured' }, [ctx('a'), ctx('b'), ctx('c', { heldOut: true })])).toBe('ok');
  });
  it('a receptive-only lexeme with 2 own + 4 borrowed contexts incl. a borrowed held-out is ok; contextPoolShort is learning', () => {
    const own = [ctx('a'), ctx('b')];
    const borrowed = [ctx('x1', { unitIds: ['u', 'o'] }), ctx('x2', { unitIds: ['o', 'u'] }), ctx('x3', { unitIds: ['o', 'u'] }), ctx('x4', { unitIds: ['o', 'u'], heldOutFor: ['u'] })];
    expect(contextPoolStatus({ id: 'u', kind: 'lexeme' }, [...own, ...borrowed])).toBe('ok');
    expect(contextPoolStatus({ id: 'u', kind: 'lexeme', contextPoolShort: true }, own)).toBe('learning');
  });
});
