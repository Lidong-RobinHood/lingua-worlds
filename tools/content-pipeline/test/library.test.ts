import { describe, expect, it } from 'vitest';
import { cleanNote, levelBandsFor, trimCanDo, trimGrammar, trimWord } from '../src/library/trim.ts';

describe('library trimmer (ADR-0049)', () => {
  it('level bands come from the most specific curriculum framework of the language', () => {
    const milestones = {
      frameworks: [
        { id: 'WIDE', langs: ['xx', 'yy'], labels: [{ code: 'Wide', point: 50 }] },
        { id: 'EXAM', langs: ['xx'], labels: [{ code: 'E2', point: 44 }, { code: 'E1', point: 24 }] },
      ],
    };
    expect(levelBandsFor(milestones, 'xx')).toEqual([
      { label: 'E1', upTo: 24 },
      { label: 'E2', upTo: 44 },
    ]);
    expect(levelBandsFor(milestones, 'yy')).toEqual([{ label: 'Wide', upTo: 50 }]);
    expect(() => levelBandsFor(milestones, 'zz')).toThrow();
  });

  it('cleanNote drops research references and the default-off contrast module', () => {
    expect(cleanNote('false friends for EN/DE learners (W17 §3.3)')).toBe('false friends for EN/DE learners');
    expect(cleanNote('vs ese/aquel: near vs far — FR<->ES (optional module, default off): FR has two')).toBe('vs ese/aquel: near vs far');
    expect(cleanNote('FR<->ES (optional module, default off): only module')).toBeUndefined();
    expect(cleanNote(null)).toBeUndefined();
    expect(cleanNote('  ')).toBeUndefined();
  });

  it('cleanNote turns internal learner-group tags into plain words; phonetic brackets stay', () => {
    expect(cleanNote('[all] tries to produce subjunctive forms after espero que')).toBe('Tries to produce subjunctive forms after espero que');
    expect(cleanNote('[EN/DE] pronounces the final consonant of six [sis]')).toBe('English and German speakers: pronounces the final consonant of six [sis]');
    expect(cleanNote('[EN] confuses e / i; [DE] says [eː] for é')).toBe('English speakers: confuses e / i; German speakers: says [eː] for é');
    expect(cleanNote('[ZH/EN] drops the article; [all] mixes du/de la')).toBe('Chinese and English speakers: drops the article; mixes du/de la');
    expect(cleanNote('[EN/DE/ZH] x')).toBe('English, German and Chinese speakers: x');
    expect(cleanNote('vs EN/DE: no preposition with écouter')).toBe('vs English and German: no preposition with écouter');
    expect(cleanNote("gerund in EN: *j'aime dansant* (EN)")).toBe("gerund in English: *j'aime dansant*");
    expect(cleanNote('~つつある (W9)')).toBe('~つつある');
    expect(cleanNote('bikago in W9 K-A')).toBe('bikago');
  });

  it('trimGrammar keeps only the shown fields; English translation keyed by the notes language', () => {
    const g = trimGrammar(
      {
        id: 'xx.gram.1', lang: 'xx', kind: 'grammar', clusterId: 'xx.cl.A', form: 'f', meaning: 'm', glosses: { en: 'm', de: 'md' },
        examplePattern: 'Ex.', exampleTranslation: 'Tr.', commonError: '[EN] err', contrastNote: null, confusedWith: null,
        difficulty: 12, prereqs: ['xx.gram.0'], spiralOf: null, register: { value: 'neutral' }, verification: { status: 'ai-drafted' },
        sources: [{ file: 'W1.md' }], fieldSources: { meaning: 'ai-drafted' }, taskTypes: ['t'],
      },
      'en',
    );
    expect(g).toEqual({ id: 'xx.gram.1', clusterId: 'xx.cl.A', form: 'f', gloss: { en: 'm', de: 'md' }, d: 12, example: 'Ex.', exampleGloss: { en: 'Tr.' }, error: 'English speakers: err', prereqs: ['xx.gram.0'], review: 'ai-drafted' });
    expect(trimGrammar({ id: 'a', clusterId: 'c', form: 'f', meaning: 'm', difficulty: 1, prereqs: [], register: { value: 'formal' } }, 'en')).toEqual({ id: 'a', clusterId: 'c', form: 'f', gloss: { en: 'm' }, d: 1, prereqs: [], register: 'formal' });
  });

  it('trimWord: reading only when it differs, false friends per support language, domain cleaned', () => {
    const w = trimWord({
      id: 'xx.lexeme.a', lemma: 'a', reading: 'a', pos: 'n', glosses: { en: 'A' }, domain: 'faux amis (W6 B2)', difficulty: 9,
      frequencyBand: { bandId: 'xx.vocab.B01' }, register: { value: 'neutral', flags: [] }, l1Transfer: { en: 'false-friend', de: 'none' }, active: true, seed: false,
      verification: { status: 'ai-drafted' },
    });
    expect(w).toEqual({ id: 'xx.lexeme.a', lemma: 'a', pos: 'n', gloss: { en: 'A' }, domain: 'faux amis', band: 'xx.vocab.B01', d: 9, active: true, falseFriendFor: ['en'], review: 'ai-drafted' });
    expect(trimWord({ id: 'b', lemma: '漢', reading: 'かん', pos: 'n', glosses: {}, domain: 'd', difficulty: 1, frequencyBand: { bandId: 'B' }, register: { value: 'formal' }, active: false }).reading).toBe('かん');
  });

  it('trimCanDo keeps text, level, skill and required grammar', () => {
    expect(trimCanDo({ id: 'c1', level: 'A1', skill: 'reading', text: { en: 'Reads.' }, difficulty: 24, requires: {}, sources: [] })).toEqual({ id: 'c1', level: 'A1', skill: 'reading', text: { en: 'Reads.' }, d: 24, grammar: [] });
  });
});
