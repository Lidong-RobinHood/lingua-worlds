// ADR-0047 word pieces: splitting, distractors, determinism, check and the offering rule (synthetic data).
import { describe, expect, it } from 'vitest';
import { PIECES_MAX_NEEDED, PIECES_WHOLE_WORD_MAX, piecesFit, piecesMeaningful, buildPieces, checkPieces, chunkWord, graphemes, joinPieces, makeChecker, piecesDistractorCount, piecesOffered, seededRng, splitAnswer } from '../../src';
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
  it('one token → grapheme chunks (single graphemes up to 4, then pairs, at most 6 chunks)', () => {
    expect(splitAnswer('sí')).toMatchObject({ pieces: ['s', 'í'], join: '' });
    expect(chunkWord('canción')).toEqual(['ca', 'nc', 'ió', 'n']);
    expect(chunkWord('abcdefghijklmnopqrstuvwxyz').length).toBeLessThanOrEqual(6);
  });
  it('hyphens and apostrophes cut first: the parts are the pieces (no "-mo" fragments)', () => {
    expect(chunkWord('Envoie-le-moi')).toEqual(['Envoie', '-le', '-moi']);
    expect(chunkWord("l'homme")).toEqual(["l'", 'homme']);
    expect(chunkWord('aujourd’hui')).toEqual(['aujourd’', 'hui']);
    expect(splitAnswer('dímelo-tú')).toMatchObject({ pieces: ['dímelo', '-tú'], join: '' });
    expect(chunkWord('-le')).toEqual(['-', 'l', 'e']);
  });
  it('unspaced text without a pack segmenter → chunks; with one → its segments', () => {
    expect(splitAnswer('abcdef').join).toBe('');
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
  it('chunk answers take chunk distractors', () => {
    const p = buildPieces({ answer: 'sol', pool: [{ text: 'mar', near: true }], rng: seededRng(3) });
    expect(multiset(p.options)).toEqual(multiset(['s', 'o', 'l', 'm', 'a', 'r']));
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
  it('new items and re-asks on screen; reviews only below 2 days of stability', () => {
    expect(piecesOffered({ ...on, kind: 'new' })).toBe(true);
    expect(piecesOffered({ ...on, kind: 'reask', stability: 30 })).toBe(true);
    expect(piecesOffered({ ...on, kind: 'review', stability: 1.9 })).toBe(true);
    expect(piecesOffered({ ...on, kind: 'review', stability: 2 })).toBe(false);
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


describe('no letter fragments for a short single word (ADR-0047 addendum 2)', () => {
  const seg2 = (t: string): WordSegment[] => [
    { text: t.slice(0, 1), start: 0, end: 1 },
    { text: t.slice(1), start: 1, end: t.length },
  ];
  const seg1 = (t: string): WordSegment[] => [{ text: t, start: 0, end: t.length }];
  it('a single word of up to PIECES_WHOLE_WORD_MAX graphemes that would be cut into letter chunks gets no pieces', () => {
    expect(PIECES_WHOLE_WORD_MAX).toBe(8);
    for (const w of ['matcha', 'sí', 'hola', 'canción', '食べる', 'abcdefgh']) expect(piecesMeaningful(w)).toBe(false);
    expect(piecesMeaningful('食べる', seg1)).toBe(false);
    expect(piecesMeaningful('')).toBe(false);
  });
  it('combining marks count as one grapheme', () => {
    expect(piecesMeaningful('abcdefge\u0301')).toBe(false); // 9 code points, 8 graphemes
  });
  it('word pieces stay: several words, the pack tokeniser giving two or more, hyphen and apostrophe parts', () => {
    expect(piecesMeaningful('green tea')).toBe(true);
    expect(piecesMeaningful('に限って', seg2)).toBe(true);
    expect(piecesMeaningful("l'homme")).toBe(true);
    expect(piecesMeaningful('dis-moi')).toBe(true);
  });
  it('a longer single word keeps its chunks', () => {
    expect(piecesMeaningful('ありがとうございます')).toBe(true);
    expect(piecesMeaningful('abcdefghi')).toBe(true);
  });
  it('splitAnswer says which kind of pieces it made', () => {
    expect(splitAnswer('green tea').kind).toBe('words');
    expect(splitAnswer("l'homme").kind).toBe('parts');
    expect(splitAnswer('matcha').kind).toBe('chunks');
  });
});
