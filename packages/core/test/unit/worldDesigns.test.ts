import { describe, expect, it } from 'vitest';
import { designForWorld, pickMascotLine } from '../../src/fun/worldDesigns';
import type { WorldCollectible } from '../../src/ports/world';

const set: WorldCollectible[] = [
  { id: 'a', category: 'vocab', phrase: 'p', backText: {} },
  { id: 'b', category: 'vocab', phrase: 'p', backText: {} },
  { id: 'c', category: 'listening', phrase: 'p', backText: {} },
  { id: 'd', category: 'culture', phrase: 'p', backText: {} },
];

describe('designForWorld (LANGUAGE_PACK_SPEC §3.16, ALGORITHMS §22 designFor)', () => {
  it('picks a design of the same category, stable per trigger key', () => {
    const a = designForWorld(set, 'vocab', 'mastered-words-100');
    expect(['a', 'b']).toContain(a);
    expect(designForWorld(set, 'vocab', 'mastered-words-100')).toBe(a);
    expect(designForWorld(set, 'listening', 'first-listening-session')).toBe('c');
  });
  it('spreads different trigger keys over the category designs', () => {
    const seen = new Set(Array.from({ length: 20 }, (_, i) => designForWorld(set, 'vocab', `k${i}`)));
    expect(seen).toEqual(new Set(['a', 'b']));
  });
  it('falls back to any design when the category has none, and to the trigger key when the world has none', () => {
    expect(['a', 'b', 'c', 'd']).toContain(designForWorld(set, 'speaking', 'first-conversation-10min'));
    expect(designForWorld([], 'speaking', 'x')).toBe('x');
  });
});

describe('pickMascotLine (UI_SPEC §4.4: copy from the pack per UI language)', () => {
  const copy = { greet: { en: ['Hi', 'Hello'], de: ['Hallo'] } };
  it('uses the UI language, then the fallback language; deterministic for a given draw', () => {
    expect(pickMascotLine(copy, 'greet', 'de', 'en', 0.9)).toBe('Hallo');
    expect(pickMascotLine(copy, 'greet', 'zh', 'en', 0.0)).toBe('Hi');
    expect(pickMascotLine(copy, 'greet', 'zh', 'en', 0.99)).toBe('Hello');
  });
  it('returns undefined when the pack has no line', () => {
    expect(pickMascotLine(copy, 'empty', 'en', 'en', 0.5)).toBeUndefined();
  });
});
