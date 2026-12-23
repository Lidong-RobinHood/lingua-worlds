// Learner check round 6 (N4): the pack's `grammarFormLang` agrees with its Library's `formLang`, so the new-item card,
// the Trip and the Library name a grammar unit the same way. Runs over every pack (ES is the proof, golden rule 2).
import { describe, expect, it } from 'vitest';
import type { LanguagePack } from '@lw/core';
import * as es from '@lw/pack-es';
import * as fr from '@lw/pack-fr';
import * as ja from '@lw/pack-ja';

const PACKS: LanguagePack[] = [ja.pack, fr.pack, es.pack];

describe.each(PACKS.map((p) => [p.manifest.id, p] as const))('pack %s', (_id, pack) => {
  it('declares the language of its grammar names exactly as its Library does', async () => {
    const lib = await pack.library!.load();
    expect(pack.manifest.grammarFormLang).toBe(lib.formLang);
    if (pack.manifest.grammarFormLang) expect(pack.manifest.supportLanguages).toContain(pack.manifest.grammarFormLang);
  });
});
