// ADR-0047 word pieces: splitting, distractors, determinism, check and the offering rule (synthetic data).
import { describe, expect, it } from 'vitest';
import { PIECES_MAX_NEEDED, piecesFit, piecesMeaningful, buildPieces, checkPieces, wordParts, graphemes, joinPieces, makeChecker, piecesDistractorCount, piecesOffered, seededRng, splitAnswer, echoPieces } from '../../src';
import type { NormaliseResult, WordSegment } from '../../src';

const norm = (s: string): NormaliseResult => {
  const strict = s.normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim();
  return { strict, folded: strict.normalize('NFD').replace(/\p{M}/gu, '') };
};
const checker = makeChecker(norm);
const multiset = (xs: readonly string[]) => [...xs].sort();

describe('graphemes', () => {
  it('keeps combining marks, surrogate pairs, ZWJ sequences and flags together', () => {
    expect(graphemes('été')).toEqual(['é', 't', 'é']);
    expect(graphemes('a😀b')).toEqual(['a', '😀', 'b']);
    expect(graphemes('👩‍💻x')).toEqual(['👩‍💻', 'x']);
    expect(graphemes('👍🏽')).toEqual(['👍🏽']);
    expect(graphemes('🇪🇸🇫🇷')).toEqual(['🇪🇸', '🇫🇷']);
    expect(graphemes('が')).toEqual(['が']);
  });
});

describe('splitAnswer', () => {
  it('spaced text → word pieces that keep edge punctuation and rebuild the text', () => {
    expect(splitAnswer('Hola, ¿qué tal?')).toMatchObject({ pieces: ['Hola,', '¿qué', 'tal?'], join: ' ' });
  });
  it('one word without a cut stays whole, whatever its length (learner check 7 Dec 2026: no letter fragments)', () => {
    expect(splitAnswer('sí')).toMatchObject({ pieces: ['sí'], join: '', kind: 'whole' });
    expect(wordParts('canción')).toEqual(['canción']);
    expect(splitAnswer('passaient')).toMatchObject({ pieces: ['passaient'], kind: 'whole' });
    expect(splitAnswer('sometimes')).toMatchObject({ pieces: ['sometimes'], kind: 'whole' });
    expect(splitAnswer('abcdefghijklmnopqrstuvwxyz').pieces).toEqual(['abcdefghijklmnopqrstuvwxyz']);
  });
  it('hyphens and apostrophes cut first: the parts are the pieces (no "-mo" fragments)', () => {
    expect(wordParts('Envoie-le-moi')).toEqual(['Envoie', '-le', '-moi']);
    expect(wordParts("l'homme")).toEqual(["l'", 'homme']);
    expect(wordParts('aujourd’hui')).toEqual(['aujourd’', 'hui']);
    expect(splitAnswer('dímelo-tú')).toMatchObject({ pieces: ['dímelo', '-tú'], join: '' });
    expect(wordParts('-le')).toEqual(['-le']);
  });
  it('unspaced text without a pack segmenter → one whole piece; with one → its segments', () => {
    expect(splitAnswer('abcdef')).toMatchObject({ pieces: ['abcdef'], join: '' });
    const seg = (t: string): WordSegment[] => [
      { text: t.slice(0, 2), start: 0, end: 2 },
      { text: t.slice(2), start: 2, end: t.length },
    ];
    expect(splitAnswer('abcdef', seg)).toMatchObject({ pieces: ['ab', 'cdef'], join: '' });
  });
  it('spaced text with a segmenter that splits inside a word (elision) keeps space-joined pieces whole', () => {
    const seg = (): WordSegment[] => [
      { text: "l'", start: 0, end: 2 },
      { text: 'eau', start: 2, end: 5 },
      { text: 'froide', start: 6, end: 12 },
    ];
    expect(splitAnswer("l'eau froide", seg)).toMatchObject({ pieces: ["l'eau", 'froide'], join: ' ' });
  });
});

describe('buildPieces', () => {
  const pool = [{ text: 'adiós amigo', near: true }, { text: 'buenas noches' }, { text: 'hola' }];
  it('options = answer pieces + 2–3 distractors, none equal to a needed piece', () => {
    const p = buildPieces({ answer: 'hola amigo', pool, rng: seededRng(1) });
    expect(p.answer).toEqual(['hola', 'amigo']);
    expect(p.options).toHaveLength(2 + piecesDistractorCount(2));
    const distractors = [...p.options];
    for (const a of p.answer) distractors.splice(distractors.indexOf(a), 1);
    for (const d of distractors) expect(['hola', 'amigo']).not.toContain(d.toLowerCase());
    expect(distractors).toContain('adiós'); // near-miss first
  });
  it('is deterministic for a seed and differs across seeds', () => {
    const a = buildPieces({ answer: 'uno dos tres cuatro', pool, rng: seededRng(7) });
    expect(buildPieces({ answer: 'uno dos tres cuatro', pool, rng: seededRng(7) })).toEqual(a);
    const orders = new Set([1, 2, 3, 4, 5].map((s) => buildPieces({ answer: 'uno dos tres cuatro', pool, rng: seededRng(s) }).options.join('|')));
    expect(orders.size).toBeGreaterThan(1);
  });
  it('never shows the answer already in order', () => {
    for (let s = 0; s < 50; s++) {
      const p = buildPieces({ answer: 'a b', pool: [], rng: seededRng(s) });
      expect(p.options).toEqual(['b', 'a']);
    }
  });
  it('distractors are whole words or tokens of other answers: no letter chunks, no punctuation fragments', () => {
    const p = buildPieces({ answer: 'je lui réponds', pool: [{ text: '«un', near: true }, { text: 'co-locataire' }, { text: 'passaient.' }, { text: '…' }], rng: seededRng(3), n: 4 });
    const d = p.options.filter((o) => !p.answer.includes(o));
    expect(multiset(d)).toEqual(multiset(['un', 'co', '-locataire', 'passaient']));
    for (const x of d) {
      expect(x).toMatch(/[\p{L}\p{N}]/u);
      expect(x).not.toMatch(/^[^\p{L}\p{N}'’-]|[^\p{L}\p{N}'’-]$/u);
    }
  });
  it('unspaced answers with a tokeniser take token distractors (never single letters)', () => {
    const seg = (t: string): WordSegment[] => (t.length > 2 ? [{ text: t.slice(0, 1), start: 0, end: 1 }, { text: t.slice(1), start: 1, end: t.length }] : [{ text: t, start: 0, end: t.length }]);
    const p = buildPieces({ answer: 'に限って', tokenize: seg, pool: [{ text: 'を食べて', near: true }, { text: 'まで' }], rng: seededRng(5), n: 3 });
    expect(p.answer).toEqual(['に', '限って']);
    expect(multiset(p.options)).toEqual(multiset(['に', '限って', 'を', '食べて', 'まで']));
  });
  it('a duplicate word in the answer stays twice in the options', () => {
    const p = buildPieces({ answer: 'no no', pool: [], rng: seededRng(2), n: 0 });
    expect(p.options).toEqual(['no', 'no']);
  });
});

describe('checkPieces', () => {
  const check = (answer: string, mode: 'strict' | 'lenient') => checker.check(answer, { forms: ['Hola, ¿qué tal?'], unitId: 'u', facet: 'W' }, { mode });
  it('the right order passes the pack check; a wrong order or a distractor fails', () => {
    expect(checkPieces({ chosen: ['Hola,', '¿qué', 'tal?'], join: ' ', check }).correct).toBe(true);
    expect(checkPieces({ chosen: ['¿qué', 'Hola,', 'tal?'], join: ' ', check }).correct).toBe(false);
    expect(joinPieces(['s', 'í'], '')).toBe('sí');
  });
  it('uses lenient mode', () => {
    let seen = '';
    checkPieces({ chosen: ['x'], join: '', check: (_a, m) => ((seen = m), { correct: false, partial: null, errorTags: [] }) });
    expect(seen).toBe('lenient');
  });
});

describe('piecesOffered (ADR-0047 §2)', () => {
  const on = { enabled: true, mode: 'screen' as const, context: 'home' as const };
  it('new items and re-asks on screen; reviews only below 21 days of stability (owner 16 Dec: pieces first until learned)', () => {
    expect(piecesOffered({ ...on, kind: 'new' })).toBe(true);
    expect(piecesOffered({ ...on, kind: 'reask', stability: 30 })).toBe(true);
    expect(piecesOffered({ ...on, kind: 'review', stability: 20.9 })).toBe(true);
    expect(piecesOffered({ ...on, kind: 'review', stability: 21 })).toBe(false);
  });
  it('never in audio, car or commute contexts, never with the setting off', () => {
    expect(piecesOffered({ ...on, kind: 'new', mode: 'audio' })).toBe(false);
    for (const context of ['car', 'transit-audio', 'walk', 'gym'] as const) expect(piecesOffered({ ...on, context, kind: 'new' })).toBe(false);
    expect(piecesOffered({ ...on, kind: 'new', enabled: false })).toBe(false);
  });
});

describe('pieces cap (comfort: no wall of pieces)', () => {
  it('an answer needing more than PIECES_MAX_NEEDED pieces gets no pieces (stays typed)', () => {
    const long = 'uno dos tres cuatro cinco seis siete ocho nueve';
    expect(piecesFit(long)).toBe(false);
    expect(piecesFit('uno dos tres cuatro cinco seis siete ocho')).toBe(true);
    expect(PIECES_MAX_NEEDED).toBe(8);
  });
});


describe('no letter fragments for any single word (ADR-0047 addenda 2 and 3)', () => {
  const seg2 = (t: string): WordSegment[] => [
    { text: t.slice(0, 1), start: 0, end: 1 },
    { text: t.slice(1), start: 1, end: t.length },
  ];
  const seg1 = (t: string): WordSegment[] => [{ text: t, start: 0, end: t.length }];
  it('a single word that neither the tokeniser nor a hyphen/apostrophe cut splits gets no pieces, whatever its length', () => {
    for (const w of ['matcha', 'sí', 'hola', 'canción', '食べる', 'abcdefgh', 'passaient', 'sometimes', 'ありがとうございます', 'abcdefge\u0301']) expect(piecesMeaningful(w)).toBe(false);
    expect(piecesMeaningful('食べる', seg1)).toBe(false);
    expect(piecesMeaningful('')).toBe(false);
  });
  it('word pieces stay: several words, the pack tokeniser giving two or more, hyphen and apostrophe parts', () => {
    expect(piecesMeaningful('green tea')).toBe(true);
    expect(piecesMeaningful('に限って', seg2)).toBe(true);
    expect(piecesMeaningful("l'homme")).toBe(true);
    expect(piecesMeaningful('dis-moi')).toBe(true);
  });
  it('splitAnswer says which kind of pieces it made', () => {
    expect(splitAnswer('green tea').kind).toBe('words');
    expect(splitAnswer("l'homme").kind).toBe('parts');
    expect(splitAnswer('matcha').kind).toBe('whole');
  });
});

describe('echoPieces (ADR-0088: the copy-typed line built from its own pieces)', () => {
  it('the pieces in line order rebuild the line; at most PIECES_MAX_NEEDED, merged runs for a long line', () => {
    const line = 'uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece';
    const set = echoPieces(line)!;
    expect(set.answer.length).toBeLessThanOrEqual(PIECES_MAX_NEEDED);
    expect(joinPieces(set.answer, set.join)).toBe(line);
    expect([...set.options].sort()).toEqual([...set.answer].sort());
    const short = echoPieces('Hola, buenos días.')!;
    expect(short.answer).toEqual(['Hola,', 'buenos', 'días.']);
  });
  it('is deterministic for a line and never starts in order', () => {
    const a = echoPieces('one two three four')!;
    expect(echoPieces('one two three four')).toEqual(a);
    expect(a.options).not.toEqual(a.answer);
  });
  it('uses the pack segmenter for unspaced text; one piece only → none', () => {
    const seg = (t: string) => [...t].map((ch, k) => ({ text: ch, start: k, end: k + 1 }));
    const set = echoPieces('あいう', seg)!;
    expect(joinPieces(set.answer, set.join)).toBe('あいう');
    expect(echoPieces('word')).toBeUndefined();
  });
});
