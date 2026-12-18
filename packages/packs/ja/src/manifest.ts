// LANGUAGE_PACK_SPEC §2 (M1 subset). Language data lives here, never in core.
import type { PackManifestLite } from '@lw/core';

export const manifest: PackManifestLite = {
  id: 'ja',
  lang: 'ja',
  bcp47: 'ja-JP',
  displayName: { en: 'Japanese', native: '日本語' },
  tier: 'full',
  supportLanguages: ['en', 'de', 'zh'],
  lexemeEntry: 'read',
  releaseSlices: [{ id: 'ja-seed', milestone: 'M1' }],
  levels: [
    { label: 'N5', cefrApprox: 'A1', d0: 12 },
    { label: 'N4', cefrApprox: 'A2', d0: 35 },
    { label: 'N3', cefrApprox: 'A2–B1', d0: 44 },
    { label: 'N2', cefrApprox: 'B1–B2', d0: 62 },
    { label: 'N1', cefrApprox: 'B2–C1', d0: 80 },
  ],
  levelsReceptionOnly: true,
  // curriculum manifest values (docs/curriculum/<lang>/manifest.json)
  frontier: { targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: { reading: 0, listening: 4, spoken_interaction: 8, spoken_production: 8, written_production: 6 }, skillOffsetOverrides: {} },
  copy: { almost: 'おしい' },
  world: { id: 'ja', mascots: ['kitsu-tan'], defaultMascot: 'kitsu-tan' },
  // ADR-0088 addendum (owner 18 Dec 2026): a true beginner starts with はじめまして / N は N です, the yes/no question
  // with か, "no, it is not" (じゃありません), polite verbs (ます, needed first) and すみませんが (the pack has no
  // こんにちは / ありがとう unit yet)
  firstUnits: ['ja.gram.GF001', 'ja.gram.GF011', 'ja.gram.GF024', 'ja.gram.GF021', 'ja.gram.GF074'],
};
