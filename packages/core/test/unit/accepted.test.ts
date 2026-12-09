// Pack-owned accepted answers (content/seed/accept.json, ADR-0062): per-context gap alternatives (readings, politeness
// and optional parts) and per-context / per-unit meanings join the task's expected answers.
import { describe, expect, it } from 'vitest';
import { acceptedOf, buildRecallTask, withAccepted } from '../../src';
import type { ContentContextRow, PackAccept, SeedUnit } from '../../src';

const ctx = (id: string, unit: string, text: string, span: [number, number]): ContentContextRow => ({ id, unitIds: [unit], text, register: 'neutral', situation: 's', medium: 'chat', heldOut: false, gloss: { aa: 'The friends arrive.', bb: 'Die Freunde kommen.' }, review: 'unreviewed', json: { targetSpan: span } });
const gram: SeedUnit = { id: 'xx.g1', kind: 'grammar', order: 1 };
const lex: SeedUnit = { id: 'xx.l1', kind: 'lexeme', order: 2, glosses: { aa: 'friend', bb: 'Freund' } };
const data: PackAccept = {
  gap: { 'xx.g1#1': ['KANA-FORM', 'POLITE FORM'] },
  meaning: { 'xx.l1#1': { aa: ['pal'] } },
  unitMeaning: { 'xx.l1': { aa: ['mate'], bb: ['Kumpel'] } },
};

describe('withAccepted', () => {
  it('copies gap alternatives and meanings into the context json, keeping the rest', () => {
    const [a, b] = withAccepted([ctx('xx.g1#1', 'xx.g1', 'one TWO three', [4, 7]), ctx('xx.l1#1', 'xx.l1', 'los amigos', [4, 10])], data);
    expect(a!.json).toEqual({ targetSpan: [4, 7], accept: ['KANA-FORM', 'POLITE FORM'] });
    expect(acceptedOf(b!)).toEqual({ meaning: { aa: ['pal', 'mate'], bb: ['Kumpel'] } });
    expect(acceptedOf(a!)).toEqual({ accept: ['KANA-FORM', 'POLITE FORM'] });
  });
  it('no data, malformed json or other contexts: unchanged', () => {
    const c = ctx('xx.g1#2', 'xx.g1', 'one TWO', [4, 7]);
    expect(withAccepted([c], undefined)[0]).toBe(c);
    expect(withAccepted([c], data)[0]).toBe(c);
    expect(acceptedOf({ json: null })).toEqual({});
    expect(acceptedOf({ json: { accept: [1, 'x'], meaning: { aa: 'nope' } } })).toEqual({ accept: ['x'] });
  });
});

describe('buildRecallTask with accepted answers', () => {
  it('a gap accepts its own text first, then the listed alternatives (no duplicates)', () => {
    const [c] = withAccepted([ctx('xx.g1#1', 'xx.g1', 'one TWO three', [4, 7])], { gap: { 'xx.g1#1': ['TWO', 'two-kana'] } });
    expect(buildRecallTask(gram, 'W', c!, ['aa']).expected).toEqual(['TWO', 'two-kana']);
  });
  it('a meaning recall accepts the unit gloss, then the context and unit meanings in the gloss language', () => {
    const [c] = withAccepted([ctx('xx.l1#1', 'xx.l1', 'los amigos', [4, 10])], data);
    expect(buildRecallTask(lex, 'R', c!, ['aa']).expected).toEqual(['friend', 'pal', 'mate']);
    expect(buildRecallTask(lex, 'R', c!, ['bb']).expected).toEqual(['Freund', 'Kumpel']);
    expect(buildRecallTask(lex, 'R', c!, ['bb']).expectedLang).toBe('bb');
  });
});
