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
};
