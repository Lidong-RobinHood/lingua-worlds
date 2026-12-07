// ADR-0058: one help language — the profile's app language is the only source; defaults and the profile migration.
import { describe, expect, it } from 'vitest';
import { helpLangs, migrateAppLanguage, newProfile, pickAppLanguage } from '../../src';

describe('app language (ADR-0058)', () => {
  it('default: the first device language that has a catalog, else the fallback', () => {
    expect(pickAppLanguage(['bb-XX', 'aa'], ['aa', 'bb'], 'aa')).toBe('bb');
    expect(pickAppLanguage(['qq', 'AA-yy'], ['aa', 'bb'], 'bb')).toBe('aa');
    expect(pickAppLanguage(['qq'], ['aa', 'bb'], 'aa')).toBe('aa');
    expect(pickAppLanguage([], ['aa'], 'aa')).toBe('aa');
  });
  it('help text is looked up in the app language only', () => {
    expect(helpLangs({ uiLang: 'bb' })).toEqual(['bb']);
    expect(helpLangs(undefined)).toEqual([]);
  });
  it('a new profile stores no second gloss-language list', () => {
    const { profile } = newProfile({ id: 'p', now: 1, uiLang: 'bb', repertoire: [], packs: [] });
    expect(profile.uiLang).toBe('bb');
    expect('supportLangs' in profile).toBe(false);
  });
  it('migration: the former first gloss language becomes the app language; the list is dropped', () => {
    const old = { id: 'p', uiLang: 'aa', supportLangs: ['bb', 'aa'], displayName: '', updatedAt: 1 };
    const m = migrateAppLanguage(old);
    expect(m).toEqual({ id: 'p', uiLang: 'bb', displayName: '', updatedAt: 1 });
    expect(migrateAppLanguage(m)).toBe(m); // idempotent
  });
  it('migration keeps the app language when the old list was empty', () => {
    expect(migrateAppLanguage({ uiLang: 'aa', supportLangs: [] })).toEqual({ uiLang: 'aa' });
  });
});
