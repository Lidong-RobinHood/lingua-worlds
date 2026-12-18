// LANGUAGE_PACK_SPEC §2 (M1 subset). Language data lives here, never in core.
import type { PackManifestLite } from '@lw/core';

export const manifest: PackManifestLite = {
  id: 'fr',
  lang: 'fr',
  bcp47: 'fr-FR',
  displayName: { en: 'French', native: 'français' },
  tier: 'full',
  supportLanguages: ['en', 'de', 'zh'],
  lexemeEntry: 'read',
  releaseSlices: [{ id: 'fr-seed', milestone: 'M1' }],
  levels: [
    { label: 'A1', cefrApprox: 'A1', d0: 12 },
    { label: 'A2', cefrApprox: 'A2', d0: 35 },
    { label: 'B1', cefrApprox: 'B1', d0: 53 },
    { label: 'B2', cefrApprox: 'B2', d0: 71 },
    { label: 'C1', cefrApprox: 'C1', d0: 89 },
    { label: 'C2', cefrApprox: 'C2', d0: 98 },
  ],
  levelsReceptionOnly: false,
  // curriculum manifest values (docs/curriculum/<lang>/manifest.json)
  frontier: { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.6, thetaMax: 112, skillOffsets: { reading: 0, listening: 2, spoken_interaction: 4, spoken_production: 4, written_production: 4 }, skillOffsetOverrides: { 'cluster:OR,AR,AJ': { written_production: 8 }, 'cluster:PP': { written_production: 12 } } },
  // grammar `form` values are English curriculum names (library meta `formLang`)
  grammarFormLang: 'en',
  copy: { almost: 'Presque' },
  world: { id: 'fr', mascots: ['pigeon'], defaultMascot: 'pigeon' },
  // ADR-0088 addendum (owner 18 Dec 2026): a true beginner starts with greetings and thanks, then yes/no questions and
  // oui / non / si, each after its prerequisites (word order, être/avoir, ne … pas); the pack has no single-word units
  // for bonjour / merci yet
  firstUnits: ['fr.gram.FF061', 'fr.gram.FF088', 'fr.gram.FF001', 'fr.gram.FF002', 'fr.gram.FF090', 'fr.gram.FF054', 'fr.gram.FF057'],
};
