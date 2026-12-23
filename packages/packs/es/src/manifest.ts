// LANGUAGE_PACK_SPEC §2 (M1 subset). Language data lives here, never in core.
import type { PackManifestLite } from '@lw/core';

export const manifest: PackManifestLite = {
  id: 'es',
  lang: 'es',
  bcp47: 'es-ES',
  displayName: { en: 'Spanish', native: 'español' },
  // ADR-0078/0079: the full course (grammar A1–C1, words 1–4,000) — no Pilot badge (owner 10 Dec 2026)
  tier: 'full',
  supportLanguages: ['en', 'de', 'zh'],
  lexemeEntry: 'read',
  // §9.1: es-fixture (M1) is superseded by es-pilot (M7): grammar d ≤ 62 + active lexemes (ADR-0045 Proposed)
  releaseSlices: [{ id: 'es-pilot', milestone: 'M7' }],
  // §9.4: honest coverage claim shown in pack settings
  contentCeiling: { label: '≈ C1 (A1–C1)', d: 100, note: 'Grammar A1–C1 and the 4,000 most frequent words, Spain and Latin American Spanish mixed by theme.' },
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
  frontier: { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: { reading: 0, listening: 4, spoken_interaction: 8, spoken_production: 8, written_production: 6 }, skillOffsetOverrides: {} },
  // grammar `form` values are English curriculum names (library meta `formLang`)
  grammarFormLang: 'en',
  copy: { almost: 'Casi' },
  world: { id: 'es', mascots: ['lola'], defaultMascot: 'lola' },
  // ADR-0078: one course, Spain and Latin America mixed by theme; neutral content is Spain Spanish
  varieties: [
    { id: 'es-ES', bcp47: 'es-ES', label: { en: 'Spain', de: 'Spanien', zh: '西班牙' } },
    { id: 'es-419', bcp47: 'es-419', label: { en: 'Latin America', de: 'Lateinamerika', zh: '拉丁美洲' }, ttsFallback: ['es-MX', 'es-US', 'es-CO', 'es-AR'] },
  ],
  defaultVariety: 'es-ES',
  // ADR-0088 addendum (owner 18 Dec 2026): a true beginner's first words — hello, thank you, yes, no, please, bye…,
  // then the greetings-and-courtesy grammar unit that ties them together
  firstUnits: ['es.lexeme.hola', 'es.lexeme.gracias', 'es.lexeme.sí', 'es.lexeme.no', 'es.lexeme.por favor', 'es.lexeme.adiós', 'es.lexeme.buenos días', 'es.lexeme.de nada', 'es.lexeme.perdón', 'es.gram.ES148'],
};
