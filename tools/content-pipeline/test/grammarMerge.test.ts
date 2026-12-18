// ADR-0078: authored grammar drafts are merged into the curriculum after review — new items appended, reviewed field
// fixes applied (old text must match), dropped duplicates removed and every reference to them redirected.
import { describe, expect, it } from 'vitest';
import { mergeGrammar, notesByItem, type GItem } from '../src/grammar/merge.ts';

const it0 = (id: string, extra: Partial<GItem> = {}): GItem => ({ id, examplePattern: `ex ${id}`, prereqs: [], spiralOf: null, confusedWith: null, variety: 'es-ES', ...extra });

describe('mergeGrammar', () => {
  it('appends, applies fixes and variety, drops duplicates and redirects references', () => {
    const base = [it0('a'), it0('b')];
    const r = mergeGrammar(base, [[it0('c', { prereqs: ['a', 'd'] }), it0('d'), it0('e', { confusedWith: 'd' })]], {
      variety: { a: 'both' },
      fixes: [{ itemId: 'b', field: 'examplePattern', old: 'ex b', new: 'better b' }],
      overlaps: [{ keep: 'c', drop: 'd' }, { keep: 'c', spiralOf: 'a' }],
    });
    expect(r.errors).toEqual([]);
    expect(r.items.map((x) => x.id)).toEqual(['a', 'b', 'c', 'e']);
    expect(r.items[0]!.variety).toBe('both');
    expect(r.items[1]!.examplePattern).toBe('better b');
    expect(r.items[2]!.prereqs).toEqual(['a']);
    expect(r.items[2]!.spiralOf).toBe('a');
    expect(r.items[3]!.confusedWith).toBe('c');
  });
  it('fixes nested fields and list fields given as JSON text', () => {
    const r = mergeGrammar([it0('a', { glosses: { en: 'x' } }), it0('b')], [], { fixes: [{ itemId: 'a', field: 'glosses.en', new: 'y' }, { itemId: 'b', field: 'prereqs', new: '["a"]' }] });
    expect(r.errors).toEqual([]);
    expect((r.items[0]!.glosses as { en: string }).en).toBe('y');
    expect(r.items[1]!.prereqs).toEqual(['a']);
  });
  it('reports a fix whose old text no longer matches, and duplicate ids', () => {
    const r = mergeGrammar([it0('a')], [[it0('a')]], { fixes: [{ itemId: 'a', field: 'examplePattern', old: 'nope', new: 'x' }] });
    expect(r.errors.length).toBe(2);
  });
  it('groups notes by item, skipping dropped items', () => {
    expect(notesByItem([{ itemId: 'a', variety: 'v', text: 't' }, { itemId: 'd', variety: 'v', text: 'u' }], new Set(['d']))).toEqual({ a: [{ variety: 'v', text: 't' }] });
  });
});
