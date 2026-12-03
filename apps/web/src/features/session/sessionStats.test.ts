// ADR-0047: word-pieces answers never count as retrievals on the finish screen.
import { describe, expect, it } from 'vitest';
import { countAnswer, emptyStats } from './sessionStats';

describe('finish-screen counters', () => {
  it('typed answers are retrievals; pieces answers are counted apart, never as retrievals', () => {
    let s = emptyStats();
    s = countAnswer(s, { format: 'typed', isNew: true });
    s = countAnswer(s, { format: 'pieces', isNew: true });
    s = countAnswer(s, { format: 'pieces', isNew: false });
    expect(s).toEqual({ retrievals: 1, fresh: 2, pieces: 2 });
  });
});
