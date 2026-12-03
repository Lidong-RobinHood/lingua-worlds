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
    { label: 'N5', cefrApprox: 'A1' },
    { label: 'N4', cefrApprox: 'A2' },
    { label: 'N3', cefrApprox: 'A2–B1' },
    { label: 'N2', cefrApprox: 'B1–B2' },
    { label: 'N1', cefrApprox: 'B2–C1' },
  ],
  copy: { almost: 'おしい' },
};
