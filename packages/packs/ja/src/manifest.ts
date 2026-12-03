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
};
