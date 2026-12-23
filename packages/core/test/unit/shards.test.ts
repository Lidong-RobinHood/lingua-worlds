// ADR-0097: the layout of the hosted sentence pieces (pure).
import { describe, expect, it } from 'vitest';
import { buildShards, unitOfContextId } from '../../src';
import type { ContentContextRow } from '../../src';

const ctx = (id: string, unitIds: string[], over: Partial<ContentContextRow> = {}): ContentContextRow => ({ id, unitIds, text: `text ${id}`, register: 'neutral', situation: '', medium: 'speech', heldOut: false, gloss: { en: `en ${id}`, de: `de ${id}` }, review: 'approved', json: null, ...over });
const units = Array.from({ length: 40 }, (_, i) => ({ id: `x.u${String(i).padStart(2, '0')}`, difficulty: (i * 7) % 40 }));
const contexts = units.flatMap((u, i) => [ctx(`${u.id}#1`, [u.id]), ctx(`${u.id}#2`, [u.id], { heldOut: i % 5 === 0 }), ...(i === 3 ? [ctx(`${u.id}#3`, [u.id, units[9]!.id], { review: 'unreviewed' })] : [])]);

describe('buildShards', () => {
  const b = buildShards({ units, contexts, ver: 'v', targetBytes: 1500 });
  it('puts every unit in one piece, and every sentence of a unit in its piece', () => {
    expect(Object.keys(b.index.unit).sort()).toEqual(units.map((u) => u.id).sort());
    for (const c of contexts) for (const u of c.unitIds) expect(b.shards[b.index.unit[u]!]!.some((r) => r.id === c.id)).toBe(true);
    expect(b.index.shards).toBe(b.shards.length);
    expect(b.shards.length).toBeGreaterThan(3);
  });
  it('keeps pieces near the target and units in difficulty order', () => {
    const order = [...units].sort((a, c) => a.difficulty - c.difficulty || a.id.localeCompare(c.id)).map((u) => b.index.unit[u.id]!);
    expect(order).toEqual([...order].sort((a, c) => a - c));
    for (const s of b.shards) expect(JSON.stringify(s).length).toBeLessThan(1500 * 3);
  });
  it('counts and leaves held-out sentences out of the search files', () => {
    expect(b.index.contexts).toBe(contexts.length);
    expect(b.index.unreviewed).toBe(1);
    expect(b.search.en!.ids.length).toBe(contexts.filter((c) => !c.heldOut).length);
    expect(b.search.de!.gloss[0]).toBe(`de ${b.search.de!.ids[0]}`);
  });
  it('is deterministic and ids name their unit', () => {
    expect(buildShards({ units, contexts, ver: 'v', targetBytes: 1500 })).toEqual(b);
    expect(unitOfContextId('es.gram.ES147#12')).toBe('es.gram.ES147');
  });
});
