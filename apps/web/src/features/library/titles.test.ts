// Learner check S2-3: Library titles follow the app language; untranslated data falls back with its language named.
import { describe, expect, it } from 'vitest';
import { clusterTitle, grammarTitle } from './useLibrary';

const SRC = 'en';
const UI = 'de';
const OTHER = 'zh';

describe('grammarTitle', () => {
  it('keeps a target-language pattern as the title with the meaning under it', () => {
    expect(grammarTitle({ form: 'Nは', gloss: { [SRC]: 'topic', [UI]: 'Thema' } }, {}, [UI, SRC])).toEqual({ title: { text: 'Nは' }, sub: { text: 'Thema', lang: UI } });
  });
  it('uses the app-language title of a form that carries notes-language words', () => {
    expect(grammarTitle({ form: 'Nへ (read え)', formGloss: { [SRC]: 'Nへ (read え)', [UI]: 'Nへ (gelesen え)' }, gloss: { [UI]: 'Richtung' } }, {}, [UI, SRC]).title).toEqual({ text: 'Nへ (gelesen え)', lang: UI });
  });
  it('replaces a notes-language name by the meaning in the app language', () => {
    expect(grammarTitle({ form: 'Pronouns', gloss: { [SRC]: 'pronouns', [UI]: 'Pronomen' } }, { formLang: SRC }, [UI, SRC])).toEqual({ title: { text: 'Pronomen', lang: UI } });
  });
  it('falls back to the source name, labelled, when the app language has no text', () => {
    expect(grammarTitle({ form: 'Pronouns', gloss: { [SRC]: 'pronouns', [UI]: 'Pronomen' } }, { formLang: SRC }, [OTHER, SRC])).toEqual({ title: { text: 'Pronouns', lang: SRC }, onlyIn: SRC });
  });
});

describe('clusterTitle', () => {
  it('picks the app-language name, else the source name with its language', () => {
    const c = { name: 'Pronouns and se', nameGloss: { [SRC]: 'Pronouns and se', [UI]: 'Pronomen und se' } };
    expect(clusterTitle(c, SRC, [UI, SRC], 'x')).toEqual({ text: 'Pronomen und se', lang: UI });
    expect(clusterTitle({ name: 'Pronouns and se' }, SRC, [UI, SRC], 'x')).toEqual({ text: 'Pronouns and se', lang: SRC, onlyIn: SRC });
    expect(clusterTitle({ name: 'Pronouns and se' }, SRC, [SRC], 'x')).toEqual({ text: 'Pronouns and se', lang: SRC });
  });
});
