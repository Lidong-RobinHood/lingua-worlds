// PROMPTS §2 step 4 / §3.2 / ALGORITHMS §13: writing and conversation proposals go to the error bank through
// `addError` (one row per tag + normalised original; repeats count up) and propose one error cloze per new row.
import { describe, expect, it } from 'vitest';
import { errorBankWrites, packTagMap } from '../../src';
import type { ErrorBankProposal, ErrorBankRow } from '../../src';

const p = (tag: string, original: string, corrected: string, source: ErrorBankProposal['source'] = 'writing'): ErrorBankProposal => ({ tag, category: 'GR', original, corrected, explanation: `${corrected}: why`, source });

function ids() {
  let n = 0;
  return () => `id${++n}`;
}

describe('errorBankWrites', () => {
  it('adds new rows with an error cloze each and counts repeats inside one piece', () => {
    const out = errorBankWrites([p('SER-ESTAR', 'soy cansado', 'estoy cansado'), p('ACC', 'esta', 'está'), p('SER-ESTAR', 'soy  cansado', 'estoy cansado')], [], { now: 5, profileId: 'p1', newId: ids(), groupMap: { 'SER-ESTAR': 'GR', ACC: 'ACC' } });
    expect(out.added).toBe(3);
    expect(out.rows).toHaveLength(2);
    const ser = out.rows.find((r) => r.tag === 'SER-ESTAR')!;
    expect(ser.occurrences).toBe(2);
    expect(ser.category).toBe('GR');
    expect(out.rows.find((r) => r.tag === 'ACC')!.category).toBe('ACC');
    expect(out.clozes).toHaveLength(2);
    expect(out.clozes.every((c) => c.kind === 'errorCloze' && c.id.startsWith('u.') && c.profileId === 'p1')).toBe(true);
    expect(ser.errorClozeUnitId).toBe(out.clozes.find((c) => (c.json as { contexts: string[] }).contexts.includes('estoy cansado'))!.id);
  });

  it('a repeat of an existing row raises occurrences and proposes no second cloze', () => {
    const existing: ErrorBankRow = { id: 'e1', profileId: 'p1', category: 'ACC', tag: 'ACC', source: 'writing', original: 'esta', corrected: 'está', explanation: 'x', errorClozeUnitId: 'u.old', occurrences: 1, firstSeen: 1, lastSeen: 1, updatedAt: 1 };
    const out = errorBankWrites([p('ACC', 'esta', 'está', 'conversation')], [existing], { now: 9, profileId: 'p1', newId: ids(), groupMap: {} });
    expect(out.rows).toEqual([{ ...existing, occurrences: 2, lastSeen: 9, updatedAt: 9 }]);
    expect(out.clozes).toEqual([]);
  });

  it('packTagMap turns the pack taxonomy into the tag → group map', () => {
    expect(packTagMap({ tags: { ACC: { group: 'ACC', label: {} }, 'INT-FR': { group: 'INT', label: {} } } })).toEqual({ ACC: 'ACC', 'INT-FR': 'INT' });
    expect(packTagMap(undefined)).toEqual({});
  });
});
