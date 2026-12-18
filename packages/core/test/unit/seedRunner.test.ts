// M1 session helpers: content-row mapping, meaning-recall check, onboarding defaults.
import { describe, expect, it } from 'vitest';
import { checkGloss, dropLeaked, frontierPick, introOf, newProfile, seedUnitOf, seededRng } from '../../src';
import type { ContentUnitRow, PackManifestLite, RecallTask } from '../../src';

const lex: ContentUnitRow = { id: 'xx.lexeme.a', kind: 'lexeme', difficulty: 70, json: { record: { lemma: 'kaba', reading: 'ka-ba', glosses: { en: 'to place an order', de: 'bestellen' }, active: true }, order: 4 } };
const gram: ContentUnitRow = { id: 'xx.gram.G1', kind: 'grammar', difficulty: 50, json: { record: { form: '~X', meaning: 'only X', glosses: { en: 'only X' }, register: { recognitionOnly: true } }, order: 1 } };

describe('seedUnitOf / introOf', () => {
  it('maps the record fields and the slice order', () => {
    expect(seedUnitOf(lex)).toEqual({ id: 'xx.lexeme.a', kind: 'lexeme', order: 4, glosses: { en: 'to place an order', de: 'bestellen' }, active: true, difficulty: 70 });
    expect(seedUnitOf(gram)).toMatchObject({ order: 1, form: '~X', meaning: 'only X', recognitionOnly: true });
  });
  it('shows the gloss in the first support language that has one', () => {
    expect(introOf(lex, ['zz', 'de'])).toEqual({ headline: 'kaba', reading: 'ka-ba', meaning: 'bestellen', meaningLang: 'de' });
    expect(introOf(gram, ['de'])).toMatchObject({ headline: '~X', meaning: 'only X', meaningLang: 'en' });
  });
  it('passes the unit example and its translation through; the translation language is the one whose gloss equals `meaning`', () => {
    const ex: ContentUnitRow = { id: 'xx.gram.G2', kind: 'grammar', difficulty: 50, json: { record: { form: 'X-po', meaning: 'only X', glosses: { yy: 'nur X', qq: 'only X' }, examplePattern: 'Tako-po bala.', exampleTranslation: 'Only octopus, please.' } } };
    expect(introOf(ex, ['yy'])).toEqual({ headline: 'X-po', notation: true, meaning: 'nur X', meaningLang: 'yy', example: 'Tako-po bala.', exampleTranslation: 'Only octopus, please.', exampleTranslationLang: 'qq' });
    // no example (or an empty one) → no example fields; a translation without an example is dropped
    expect(introOf(gram, ['de'])).not.toHaveProperty('example');
    const noEx: ContentUnitRow = { id: 'xx.gram.G3', kind: 'grammar', difficulty: 50, json: { record: { form: 'Yo', meaning: 'm', glosses: { qq: 'm' }, examplePattern: ' ', exampleTranslation: 'T' } } };
    expect(introOf(noEx, ['qq'])).toEqual({ headline: 'Yo', meaning: 'm', meaningLang: 'qq' });
    // example without a translation: shown alone
    const exOnly: ContentUnitRow = { id: 'xx.gram.G4', kind: 'grammar', difficulty: 50, json: { record: { form: 'Za', meaning: 'm', glosses: { qq: 'm' }, examplePattern: 'Zo.', exampleTranslation: null } } };
    expect(introOf(exOnly, ['qq'])).toEqual({ headline: 'Za', meaning: 'm', meaningLang: 'qq', example: 'Zo.' });
  });
  // learner check round 6 (N4): a grammar `form` that is a name in another language (the pack's `grammarFormLang`, e.g.
  // the curriculum's notes language) gives way to the short title in the app language; without one it stays and says so
  it('uses the short title in the app language when the grammar form is a name in another language', () => {
    const named: ContentUnitRow = { id: 'xx.gram.G5', kind: 'grammar', difficulty: 3, json: { record: { form: 'courtesy words (tak, pli)', meaning: 'courtesy words', glosses: { qq: 'courtesy words', yy: 'Höflichkeit' } } } };
    expect(introOf(named, ['yy', 'qq'], 'qq')).toMatchObject({ headline: 'Höflichkeit', headlineLang: 'yy', meaning: 'Höflichkeit' });
    expect(introOf(named, ['yy', 'qq'], 'qq')).not.toHaveProperty('headlineOnlyIn');
    // no short title in the app language: the name stays, marked as being in its language only
    expect(introOf(named, ['zz', 'qq'], 'qq')).toMatchObject({ headline: 'courtesy words (tak, pli)', headlineLang: 'qq', headlineOnlyIn: 'qq' });
    // the app language is the name's language: the full name stays, unmarked
    expect(introOf(named, ['qq'], 'qq')).toMatchObject({ headline: 'courtesy words (tak, pli)', headlineLang: 'qq' });
    expect(introOf(named, ['qq'], 'qq')).not.toHaveProperty('headlineOnlyIn');
    // a target-language pattern (no grammarFormLang) and words are never replaced
    expect(introOf(named, ['yy'])).toMatchObject({ headline: 'courtesy words (tak, pli)' });
    expect(introOf(named, ['yy'])).not.toHaveProperty('headlineLang');
    expect(introOf(lex, ['de'], 'en')).toMatchObject({ headline: 'kaba' });
    expect(introOf(lex, ['de'], 'en')).not.toHaveProperty('headlineLang');
  });
  // ADR-0092 (leftover 14): a target-language grammar form written as notation is flagged, so the new-item card can
  // lead with a plain gloss and keep the notation under More; names (grammarFormLang) and words are never flagged
  it('flags a grammar form that is notation', () => {
    const n: ContentUnitRow = { id: 'xx.gram.G6', kind: 'grammar', difficulty: 3, json: { record: { form: 'N1waN2da', meaning: 'X is Y', glosses: { qq: 'X is Y' } } } };
    expect(introOf(n, ['qq'])).toMatchObject({ headline: 'N1waN2da', notation: true });
    expect(introOf(gram, ['de'])).toMatchObject({ notation: true });
    expect(introOf(lex, ['de'])).not.toHaveProperty('notation');
    const named: ContentUnitRow = { id: 'xx.gram.G7', kind: 'grammar', difficulty: 3, json: { record: { form: 'V + inf', meaning: 'm', glosses: { qq: 'm', yy: 'mm' } } } };
    expect(introOf(named, ['yy'], 'qq')).not.toHaveProperty('notation');
  });
});

describe('checkGloss (meaning recall)', () => {
  const alts = ['place an order', 'order'];
  it('accepts an alternative, ignoring case, articles, punctuation and accents', () => {
    expect(checkGloss('Order!', alts, 'en').correct).toBe(true);
    expect(checkGloss('to place an order', alts, 'en').correct).toBe(true);
    expect(checkGloss('ordér', alts, 'en').correct).toBe(true);
  });
  it('the whole answer must be an alternative: a longer answer or a fragment is a miss (ADR-0063)', () => {
    expect(checkGloss('an order for parts', alts, 'en').correct).toBe(false);
    expect(checkGloss('ordering', alts, 'en').correct).toBe(false);
    expect(checkGloss('', alts, 'en').correct).toBe(false);
  });
});

describe('onboarding defaults', () => {
  const m = (lang: string, support: string[]): PackManifestLite => ({ id: lang, lang, bcp47: lang, displayName: {}, tier: 'full', supportLanguages: support, lexemeEntry: 'read', releaseSlices: [], levels: [], levelsReceptionOnly: false, frontier: { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: { reading: 0, written_production: 6 }, skillOffsetOverrides: {} },  copy: { almost: '' } });
  it('creates one profile-language row per pack with the role and level', () => {
    const { profile, langs } = newProfile({ id: 'p1', now: 5, uiLang: 'aa', repertoire: [], packs: [{ manifest: m('xx', ['aa']), role: 'study', selfRatedLevel: 'L2' }, { manifest: m('yy', ['aa']), role: 'trial' }] });
    expect(profile.uiLang).toBe('aa');
    expect(langs.map((l) => [l.lang, l.role, l.selfRatedLevel ?? null, l.accentStrictness])).toEqual([['xx', 'study', 'L2', 'lenient'], ['yy', 'trial', null, 'lenient']]);
  });
});

describe('dropLeaked (§4 leakage)', () => {
  it('drops a later step whose answer appears in an earlier sentence; keeps other units', () => {
    const task = (unitId: string, text: string, blank: [number, number]) => ({ task: { unitId, facet: 'W', contextId: unitId, taskType: 'seed-cloze', text, blank, cue: '', cueLang: 'en', situation: '', expected: [text.slice(...blank)], checkWith: 'pack', unreviewed: true } as RecallTask });
    const a = task('a', 'Le colis arrive demain.', [3, 8]);
    const b = task('b', 'Il part demain.', [8, 14]);
    const c = task('c', 'Elle chante bien.', [5, 11]);
    expect(dropLeaked([a, b, c]).map((s) => s.task.unitId)).toEqual(['a', 'c']);
  });
});

describe('frontierPick prerequisites (§6.2 with §6.3a: units below the wide band are not taught)', () => {
  const manifest: PackManifestLite = { id: 'xx', lang: 'xx', bcp47: 'xx', displayName: {}, tier: 'full', supportLanguages: [], lexemeEntry: 'read', releaseSlices: [], levels: [{ label: 'L2', cefrApprox: 'B1–B2', d0: 62 }], levelsReceptionOnly: true, frontier: { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: { reading: 0, written_production: 6 }, skillOffsetOverrides: {} }, copy: { almost: '' } };
  const g = (id: string, difficulty: number, prereqs: string[] = []) => ({ id, kind: 'grammar', order: difficulty, difficulty, prereqs });
  const pick = (units: ReturnType<typeof g>[]) => frontierPick({ manifest, units, cards: [], events: [], selfRated: 'L2', n: 3, now: new Date(0), rng: seededRng(1), retrievability: () => 1 }).map((x) => x.unit.id);
  it('a prerequisite far below the learner (below the wide band) does not block a unit at the frontier', () => {
    expect(pick([g('low', 5), g('mid', 15, ['low']), g('front', 58, ['mid'])])).toContain('front');
  });
  it('a prerequisite inside the learner\'s reach still blocks until it is known', () => {
    expect(pick([g('near', 56), g('front', 60, ['near'])])).not.toContain('front');
  });
});
