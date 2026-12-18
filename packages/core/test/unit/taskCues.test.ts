// ADR-0059: task cues in the app language only — the pack cue first, then a cleaned gloss; never a meta label.
import { describe, expect, it } from 'vitest';
import { cueForm, equivalentAnswers, findPattern, isNotation, plainGloss, taskCueFor, type PackTaskCues } from '../../src';

const cues: PackTaskCues = { kind: 'means', items: { 'xx.g1': { p: '〜aa', m: { aa: 'just when', bb: 'ausgerechnet dann' } } } };

describe('plainGloss', () => {
  it('drops bracket notes, placeholders and edge ellipses; keeps the first alternative', () => {
    expect(plainGloss('ausgerechnet X (Pech/Vertrauen)')).toBe('ausgerechnet');
    expect(plainGloss('tends to (bad tendency)')).toBe('tends to');
    expect(plainGloss('偏偏……；唯独……不会')).toBe('偏偏');
    expect(plainGloss('容易……（坏倾向）')).toBe('容易');
    expect(plainGloss('um … herum (Streit)')).toBe('um … herum');
    expect(plainGloss('general truth; nostalgic')).toBe('general truth');
    expect(plainGloss('despite')).toBe('despite');
  });
});

describe('taskCueFor', () => {
  it('uses the pack cue in the app language, with the pattern', () => {
    expect(taskCueFor({ unitId: 'xx.g1', cues, glosses: { bb: 'ausgerechnet X (Pech)' }, langs: ['bb'] })).toEqual({ pattern: '〜aa', meaning: 'ausgerechnet dann', meaningLang: 'bb', kind: 'means' });
  });
  it('falls back to the cleaned gloss in the app language (no cue for the unit)', () => {
    expect(taskCueFor({ unitId: 'xx.g2', cues, glosses: { aa: 'tends to (bad)', bb: 'neigt zu (schlecht)' }, langs: ['bb'] })).toEqual({ meaning: 'neigt zu', meaningLang: 'bb', kind: 'means' });
  });
  it('a cue kind comes from the pack file', () => {
    expect(taskCueFor({ unitId: 'xx.g1', cues: { ...cues, kind: 'shows' }, langs: ['aa'] })?.kind).toBe('shows');
  });
  it('no text in the app language: the cue in another language, labelled with its language', () => {
    expect(taskCueFor({ unitId: 'xx.g1', cues, langs: ['cc'] })).toMatchObject({ meaning: 'just when', meaningLang: 'aa' });
    expect(taskCueFor({ unitId: 'xx.g3', glosses: { aa: 'despite' }, langs: ['cc'] })).toEqual({ meaning: 'despite', meaningLang: 'aa', kind: 'means' });
  });
  // ADR-0092 (Fable pass 2, item 18): a cue whose meaning describes the grammar ("i-adjective, describes a noun") is
  // marked `find` by the pack; the notice step then asks to find the pattern instead of quoting the description
  it('a cue marked find names the pattern (bracketed Latin notes dropped); without a pattern it stays a meaning', () => {
    const f: PackTaskCues = { kind: 'means', items: { 'xx.g8': { p: '〜aa (adj.)', m: { aa: 'aa-word, describes a thing' }, find: true } } };
    expect(taskCueFor({ unitId: 'xx.g8', cues: f, langs: ['aa'] })).toEqual({ pattern: '〜aa (adj.)', meaning: 'aa-word, describes a thing', meaningLang: 'aa', kind: 'find' });
    expect(findPattern('〜aa (adj.)')).toBe('〜aa');
    expect(findPattern('辞書形（行く・食べる）')).toBe('辞書形（行く・食べる）');
    expect(findPattern('Vられる (honorific)')).toBe('Vられる');
    const noP: PackTaskCues = { kind: 'means', items: { 'xx.g9': { p: '', m: { aa: 'describes' }, find: true } } };
    expect(taskCueFor({ unitId: 'xx.g9', cues: noP, langs: ['aa'] })?.kind).toBe('means');
  });
  it('nothing usable → undefined', () => {
    expect(taskCueFor({ unitId: 'xx.g3', glosses: { aa: '(note)' }, langs: ['aa'] })).toBeUndefined();
  });
});

// learner check S2-4: a unit that teaches several forms ("~わけがない / ~はずがない") names the one the context's answer uses,
// and — only when the pack marks them interchangeable — the checker accepts either form in the same slot.
const multi: PackTaskCues = {
  kind: 'means',
  items: {
    'xx.g4': { p: '〜aaz', m: { aa: 'no way' }, same: true, forms: [{ p: '〜aaz', keys: ['aa'] }, { p: '〜bbz', keys: ['bb'] }] },
    'xx.g5': { p: '〜ccz', m: { aa: 'is doing' }, forms: [{ p: '〜ccz', keys: ['cc'] }, { p: '〜ddz', keys: ['dd', 'de'], m: { aa: 'in advance' } }] },
    'xx.g6': { p: '〜eezz', m: { aa: 'because' }, same: true, forms: [{ p: '〜eezz', keys: ['eezz', 'eeyyzz'] }, { p: '〜ee', keys: ['ee'] }] },
    // learner check 9 Dec 2026: a polite form is its own entry (the tip names it), swapped in the slot of its first key
    'xx.g7': { p: '〜ffz', m: { aa: 'no way' }, same: true, forms: [{ p: '〜ffz', keys: ['ff'] }, { p: '〜ggz', keys: ['gg'] }, { p: '〜ffzw', keys: ['ff', 'ffzw'] }] },
  },
};

describe('taskCueFor with several forms', () => {
  it('names the form the answer uses', () => {
    expect(taskCueFor({ unitId: 'xx.g4', cues: multi, langs: ['aa'], answer: 'bbzq' })).toMatchObject({ pattern: '〜bbz', meaning: 'no way' });
    expect(taskCueFor({ unitId: 'xx.g4', cues: multi, langs: ['aa'], answer: 'aazq' })).toMatchObject({ pattern: '〜aaz' });
  });
  it('a form with its own meaning brings it', () => {
    expect(taskCueFor({ unitId: 'xx.g5', cues: multi, langs: ['aa'], answer: 'xdeq' })).toMatchObject({ pattern: '〜ddz', meaning: 'in advance' });
  });
  it('no answer, or no form found in it: the main pattern', () => {
    expect(taskCueFor({ unitId: 'xx.g4', cues: multi, langs: ['aa'] })).toMatchObject({ pattern: '〜aaz' });
    expect(taskCueFor({ unitId: 'xx.g4', cues: multi, langs: ['aa'], answer: 'qq' })).toMatchObject({ pattern: '〜aaz' });
  });
  it('the longest matching key wins (a short key inside a long one does not)', () => {
    expect(taskCueFor({ unitId: 'xx.g6', cues: multi, langs: ['aa'], answer: 'eeyyzz' })).toMatchObject({ pattern: '〜eezz' });
    expect(cueForm(multi.items['xx.g6'], 'xeeq')?.p).toBe('〜ee');
  });
});

describe('equivalentAnswers', () => {
  it('interchangeable forms: the other form in the same slot is accepted too', () => {
    expect(equivalentAnswers(['bbzyy'], multi.items['xx.g4'])).toEqual(['bbzyy', 'aazyy']);
    expect(equivalentAnswers(['eeyyzz'], multi.items['xx.g6'])).toEqual(['eeyyzz', 'ee']);
  });
  it('a form found by a longer key is swapped in the slot of its first key (the polite ending stays)', () => {
    expect(equivalentAnswers(['ffzw'], multi.items['xx.g7'])).toEqual(['ffzw', 'ggzw']);
    expect(taskCueFor({ unitId: 'xx.g7', cues: multi, langs: ['aa'], answer: 'qffzw' })).toMatchObject({ pattern: '〜ffzw' });
  });
  it('forms that are not interchangeable (or no cue): only the expected answer', () => {
    expect(equivalentAnswers(['ddq'], multi.items['xx.g5'])).toEqual(['ddq']);
    expect(equivalentAnswers(['ddq'], undefined)).toEqual(['ddq']);
  });
});

// ADR-0092 (leftover 14): a grammar form written as notation (placeholders like N1, A-, V, or a "+") is not a headline
describe('isNotation', () => {
  it('finds standalone capital placeholders and plus signs', () => {
    for (const x of ['N1はN2です', 'A-い + です / A-い+N', 'Nは', 'V-stem as noun', 'plain form + 名詞', 'X-po']) expect(isNotation(x), x).toBe(true);
  });
  it('words, abbreviations and plain target-language forms are not notation', () => {
    for (const x of ['〜ばかり', 'courtesy words (tak, pli)', 'OK です', 'Ahora', '〜に限って', 'el problema']) expect(isNotation(x), x).toBe(false);
  });
});
