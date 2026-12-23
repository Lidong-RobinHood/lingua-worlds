// ADR-0052 (Proposed): word sheet model and reading-aid policy (UI_SPEC §3.5, LANGUAGE_PACK_SPEC §3.2, §3.7).
// Generic: every language fact (part-of-speech label, inflection notes, ruby spans) comes from the fake pack below.
import { describe, expect, it } from 'vitest';
import { aidShown, buildLexicon, indexGlossary, levelLabelFor, lookupAt, readerSegments, resolveAidMode, segmentKnown, tapSegments, wordBelowLevel, wordSheet, wordStatus } from '../../src';
import type { ContentUnitRow, LanguagePack, PackGlossary, PreToken, ReadingAids, WordDetailProvider } from '../../src';

const fold = (s: string) => s.toLowerCase();
const levels = [
  { label: 'L1', cefrApprox: 'A1', d0: 10 },
  { label: 'L2', cefrApprox: 'A2', d0: 30 },
  { label: 'L3', cefrApprox: 'B1', d0: 50 },
];
const glossary: PackGlossary = {
  entries: [
    { h: 'flowa', r: 'FLOWA', g: { en: 'to flow', de: 'fließen' }, src: 'drafted', p: 'v', l: 'L1–L2', e: [0, 1] },
    { h: 'casa', g: { en: 'house' }, src: 'curriculum', p: 'nf', d: 12, e: [1] },
    { h: 'raro', g: { en: 'rare' }, src: 'curriculum', p: 'adj', d: 55 },
  ],
  forms: { flowed: [0] },
  ex: ['t.s1', 't.s2'],
};
const gx = indexGlossary(glossary, fold);
const units: ContentUnitRow[] = [{ id: 'u.sol', kind: 'lexeme', difficulty: 20, lemmaKey: 'sol', json: { record: { lemma: 'sol', pos: 'nm', glosses: { en: 'sun' } } } } as unknown as ContentUnitRow];
const lx = buildLexicon(units, fold);
const details: WordDetailProvider = {
  describe: (q) => ({
    ...(q.pos ? { pos: { en: `POS:${q.pos}` } } : {}),
    ...(q.parts ? { parts: q.parts.split('|').map((p) => ({ text: p, note: { en: `note ${p}` } })) } : {}),
    facts: q.pos === 'nf' ? [{ en: `la ${q.headword}` }] : [],
    chars: [...q.headword].filter((c) => c === c.toUpperCase()),
  }),
};
const aids: ReadingAids = {
  modes: ['always', 'auto-known', 'never'],
  defaultMode: 'auto-known',
  annotate: (seg) => (seg.reading ? [{ start: 0, end: seg.text.length, ruby: seg.surfaceReading ?? seg.reading }] : undefined),
};
const pack = { manifest: { levels, bcp47: 'und' }, readingAids: aids } as unknown as LanguagePack;

describe('build-time tokens carry the surface reading and the parts (opaque pack data)', () => {
  it('passes the 4th and 5th token fields through to the segment', () => {
    const toks: Record<string, PreToken[]> = { t: [['flowed', 'flowa', 'FLOWA', 'FLOWED', 'flow|ed'], ['casa']] };
    const segs = readerSegments({ id: 't', text: 'flowed casa' }, toks, tapSegments);
    expect(segs[0]).toMatchObject({ text: 'flowed', lemma: 'flowa', reading: 'FLOWA', surfaceReading: 'FLOWED', parts: 'flow|ed' });
    expect(segs[1]).toEqual({ text: 'casa', start: 7, end: 11 });
  });
});

describe('reading-aid mode (UI_SPEC §3.5 toolbar: show all / smart / none)', () => {
  it('always shows, never hides, auto-known shows only words that are not known yet', () => {
    expect(aidShown('always', true)).toBe(true);
    expect(aidShown('never', false)).toBe(false);
    expect(aidShown('auto-known', false)).toBe(true);
    expect(aidShown('auto-known', true)).toBe(false);
  });
  it('uses the stored mode only when the pack offers it, else the pack default', () => {
    expect(resolveAidMode(aids, 'never')).toBe('never');
    expect(resolveAidMode(aids, 'tap')).toBe('auto-known');
    expect(resolveAidMode(aids, undefined)).toBe('auto-known');
    expect(resolveAidMode(undefined, 'always')).toBeUndefined();
  });
  it('ADR-0073: a level default applies below its level and with no estimate; a picked mode always wins', () => {
    const lv = { modes: ['always', 'auto-known', 'never'], defaultMode: 'never', levelDefault: { below: 44, mode: 'always' } };
    expect(resolveAidMode(lv, undefined, 12)).toBe('always');
    expect(resolveAidMode(lv, undefined, 43.9)).toBe('always');
    expect(resolveAidMode(lv, undefined, undefined)).toBe('always');
    expect(resolveAidMode(lv, undefined, 44)).toBe('never');
    expect(resolveAidMode(lv, undefined, 80)).toBe('never');
    expect(resolveAidMode(lv, 'auto-known', 12)).toBe('auto-known');
    expect(resolveAidMode(lv, 'always', 80)).toBe('always');
    // a level mode the pack does not offer is ignored
    expect(resolveAidMode({ ...lv, levelDefault: { below: 44, mode: 'tap' } }, undefined, 12)).toBe('never');
  });
});

describe('segmentKnown (smart default: hide aids for known words)', () => {
  const base = { lexicon: lx, fold, glossary: gx, levels, unitKnown: () => false };
  const seg = (text: string, lemma?: string) => ({ text, start: 0, end: text.length, ...(lemma ? { lemma } : {}) });
  it('a pack unit follows the learner evidence', () => {
    expect(segmentKnown(seg('sol'), { ...base, unitKnown: (id) => id === 'u.sol' })).toBe(true);
    expect(segmentKnown(seg('sol'), base)).toBe(false);
  });
  it('a glossary word below the learner level counts as known, at or above it does not', () => {
    expect(segmentKnown(seg('casa'), { ...base, selfRated: 'L2' })).toBe(true); // d 12 < d0 30
    expect(segmentKnown(seg('raro'), { ...base, selfRated: 'L3' })).toBe(false); // d 55 ≥ d0 50
    expect(segmentKnown(seg('flowed', 'flowa'), { ...base, selfRated: 'L3' })).toBe(true); // text level L1–L2 lies below L3
    expect(segmentKnown(seg('flowed', 'flowa'), { ...base, selfRated: 'L2' })).toBe(false);
  });
  it('without a level, or for a word nobody lists, nothing is assumed', () => {
    expect(segmentKnown(seg('casa'), base)).toBe(false);
    expect(segmentKnown(seg('zzz'), { ...base, selfRated: 'L3' })).toBe(false);
  });
});

describe('levelLabelFor', () => {
  it('names the pack level a difficulty falls in, or keeps the text level label', () => {
    expect(levelLabelFor({ d: 12 }, levels)).toBe('L1');
    expect(levelLabelFor({ d: 55 }, levels)).toBe('L3');
    expect(levelLabelFor({ l: 'L1–L2' }, levels)).toBe('L1–L2');
    expect(levelLabelFor({}, levels)).toBeUndefined();
  });
});

describe('wordSheet (view model of the word detail sheet)', () => {
  const text = 'flowed casa sol zzz';
  const toks: Record<string, PreToken[]> = { t: [['flowed', 'flowa', 'FLOWA', 'FLOWED', 'flow|ed'], ['casa'], ['sol'], ['zzz']] };
  const segs = readerSegments({ id: 't', text }, toks, tapSegments);
  const sheet = (k: number) => wordSheet(lookupAt(text, segs, k, lx, { fold, glossary: gx }), segs[k]!, pack, gx, details);
  it('an inflected glossary word: dictionary form, reading, part of speech, parts, level, examples, ruby', () => {
    const s = sheet(0);
    expect(s).toMatchObject({ surface: 'flowed', headword: 'flowa', reading: 'FLOWA', inflected: true, drafted: true });
    expect(s.senses[0]).toMatchObject({ headword: 'flowa', glosses: { en: 'to flow', de: 'fließen' }, pos: { en: 'POS:v' }, level: 'L1–L2' });
    expect(s.parts?.map((p) => p.text)).toEqual(['flow', 'ed']);
    expect(s.exampleIds).toEqual(['t.s1', 't.s2']);
    expect(s.surfaceRuby).toEqual([{ start: 0, end: 6, ruby: 'FLOWED' }]);
    expect(s.chars).toEqual([]);
  });
  it('a curriculum glossary word is not labelled drafted and carries the pack facts', () => {
    const s = sheet(1);
    expect(s).toMatchObject({ headword: 'casa', inflected: false, drafted: false });
    expect(s.senses[0]).toMatchObject({ pos: { en: 'POS:nf' }, level: 'L1' });
    expect(s.facts).toEqual([{ en: 'la casa' }]);
  });
  it('a pack unit keeps its unit id (for status) and its part of speech', () => {
    const s = sheet(2);
    expect(s.senses[0]).toMatchObject({ unitId: 'u.sol', pos: { en: 'POS:nm' }, level: 'L1' });
  });
  it('an unknown word has no senses and nothing invented', () => {
    const s = sheet(3);
    expect(s).toMatchObject({ surface: 'zzz', headword: 'zzz', senses: [], exampleIds: [] });
  });
});

describe('wordStatus (new / learning / known)', () => {
  it('follows the evidence only', () => {
    expect(wordStatus({ r: undefined, k: undefined, captured: false })).toBe('new');
    expect(wordStatus({ r: undefined, k: undefined, captured: true })).toBe('learning');
    expect(wordStatus({ r: 0.5, k: undefined, captured: false })).toBe('learning');
    expect(wordStatus({ r: 0.95, k: undefined, captured: false })).toBe('known');
    expect(wordStatus({ r: undefined, k: 0.95, captured: false })).toBe('known');
  });
});

describe('word sheet without a firm entry (ADR-0052 addendum)', () => {
  it('a word nobody lists still shows the dictionary form and reading its build-time token carries', () => {
    const seg = { text: 'limited', start: 0, end: 7, lemma: 'limit', reading: 'LIMIT', surfaceReading: 'LIMITED', parts: 'limit|ed' };
    const sheet = wordSheet(lookupAt('limited', [seg], 0, lx, { fold, glossary: gx }), seg, pack, gx, details);
    expect(sheet).toMatchObject({ via: 'none', headword: 'limit', reading: 'LIMIT', inflected: true, senses: [] });
    // the pieces are explained against the dictionary form, not against the tapped form itself
    expect(sheet.parts?.map((x) => x.text)).toEqual(['limit', 'ed']);
    expect(sheet.base).toBeUndefined();
  });
  it('a guess from the ending names the possible base form and its facts, and keeps the tapped form as the headword', () => {
    const seg = { text: 'casas', start: 0, end: 5 };
    const hit = lookupAt('casas', [seg], 0, lx, { fold, glossary: gx, lemmaCandidates: (x) => [x, x.replace(/s$/, '')] });
    const sheet = wordSheet(hit, seg, pack, gx, details);
    expect(sheet).toMatchObject({ via: 'glossary', guessed: true, headword: 'casas', base: 'casa', facts: [{ en: 'la casa' }] });
    expect(sheet.exampleIds).toEqual([]);
  });
});

describe('wordBelowLevel: a word with no evidence that lies below the learner’s level is "basic", not "new"', () => {
  it('compares the sense level with the self-rated level', () => {
    expect(wordBelowLevel({ level: 'L1', levels, selfRated: 'L3' })).toBe(true);
    expect(wordBelowLevel({ level: 'L1–L2', levels, selfRated: 'L3' })).toBe(true);
    expect(wordBelowLevel({ level: 'L2–L3', levels, selfRated: 'L3' })).toBe(false);
    expect(wordBelowLevel({ level: 'L3', levels, selfRated: 'L3' })).toBe(false);
  });
  it('a closed-class word is basic for anyone above the first level, never for a beginner', () => {
    expect(wordBelowLevel({ closed: true, levels, selfRated: 'L2' })).toBe(true);
    expect(wordBelowLevel({ closed: true, levels, selfRated: 'L1' })).toBe(false);
  });
  it('without a self-rated level or without level data nothing is assumed', () => {
    expect(wordBelowLevel({ level: 'L1', levels })).toBe(false);
    expect(wordBelowLevel({ levels, selfRated: 'L3' })).toBe(false);
  });
});

describe('word sheet with licensed dictionary senses (ADR-0052 addendum 2)', () => {
  const dg: PackGlossary = {
    credit: 'Dict X (CC BY-SA 4.0)',
    entries: [
      { h: 'kasa', g: { zh: 'umbrella-zh' }, src: 'drafted', p: 'n', s: { en: [['umbrella; parasol', 'n'], ['shade'], ['halo', 'n sfx']], de: [['Schirm', 'n']] }, c: 1 },
      { h: 'yama', g: {}, src: 'dictionary', s: { en: [['mountain']] } },
    ],
    forms: {},
  };
  const dx = indexGlossary(dg, fold);
  const text = 'kasa yama';
  const segs = readerSegments({ id: 't', text }, { t: [['kasa'], ['yama']] }, tapSegments);
  const sheet = (k: number) => wordSheet(lookupAt(text, segs, k, lx, { fold, glossary: dx }), segs[k]!, pack, dx, details);
  it('carries the senses per language with a part-of-speech label only where the codes change, the common mark and the credit', () => {
    const s = sheet(0);
    expect(s.credit).toBe('Dict X (CC BY-SA 4.0)');
    expect(s.senses[0]).toMatchObject({ common: true, drafted: true, glosses: { zh: 'umbrella-zh' }, posCode: 'n' });
    expect(s.senses[0]!.dict).toEqual({
      en: [{ text: 'umbrella; parasol', pos: { en: 'POS:n' } }, { text: 'shade' }, { text: 'halo', pos: { en: 'POS:n, POS:sfx' } }],
      de: [{ text: 'Schirm', pos: { en: 'POS:n' } }],
    });
    expect(s.drafted).toBe(true);
  });
  it('a dictionary-only entry is not AI-drafted', () => {
    const s = sheet(1);
    expect(s).toMatchObject({ drafted: false, credit: 'Dict X (CC BY-SA 4.0)' });
    expect(s.senses[0]).toMatchObject({ drafted: false, dict: { en: [{ text: 'mountain' }] } });
    expect(s.senses[0]!.common).toBeUndefined();
  });
  it('no credit when no sense comes from the dictionary', () => {
    const plain = indexGlossary({ entries: [{ h: 'kasa', g: { en: 'umbrella' }, src: 'drafted' }], forms: {}, credit: 'Dict X' }, fold);
    const s = wordSheet(lookupAt(text, segs, 0, lx, { fold, glossary: plain }), segs[0]!, pack, plain, details);
    expect(s.credit).toBeUndefined();
  });
});
