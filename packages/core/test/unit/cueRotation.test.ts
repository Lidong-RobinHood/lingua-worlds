// ALGORITHMS §26.6 cue rotation across support languages and modes.
import { describe, expect, it } from 'vitest';
import { chooseCue, cueLanguages, seededRng } from '../../src';
import type { CueMode } from '../../src';

describe('cueLanguages', () => {
  it('keeps support languages known at B2 or above (native included), in support order', () => {
    const repertoire = [{ lang: 'aa', level: 'native' as const }, { lang: 'bb', level: 'C1' as const }, { lang: 'cc', level: 'B2' as const }, { lang: 'dd', level: 'B1' as const }];
    expect(cueLanguages(['bb', 'dd', 'aa', 'cc'], repertoire)).toEqual(['bb', 'aa', 'cc']);
  });
});

describe('chooseCue (§26.6)', () => {
  it('three consecutive reviews use at least two cue languages when three are available', () => {
    for (let seed = 0; seed < 20; seed++) {
      const rng = seededRng(seed);
      let last: { lang: string; mode: CueMode } | undefined;
      const used = new Set<string>();
      for (let k = 0; k < 3; k++) {
        const c = chooseCue({ langs: ['aa', 'bb', 'cc'], modes: ['text'], ...(last ? { last } : {}), rng });
        used.add(c.lang);
        last = c;
      }
      expect(used.size).toBeGreaterThanOrEqual(2);
    }
  });
  it('a language outside the list (e.g. below B2) is never used; mode varies when it can', () => {
    for (let seed = 0; seed < 20; seed++) {
      const c = chooseCue({ langs: ['aa'], modes: ['text', 'audio'], last: { lang: 'aa', mode: 'text' }, rng: seededRng(seed) });
      expect(c).toEqual({ lang: 'aa', mode: 'audio' });
    }
  });
  it('returns an empty language when no cue language is available', () => {
    expect(chooseCue({ langs: [], modes: ['text'], rng: seededRng(1) }).lang).toBe('');
  });
});
