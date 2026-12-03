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
    { label: 'A1', cefrApprox: 'A1' },
    { label: 'A2', cefrApprox: 'A2' },
    { label: 'B1', cefrApprox: 'B1' },
    { label: 'B2', cefrApprox: 'B2' },
    { label: 'C1', cefrApprox: 'C1' },
    { label: 'C2', cefrApprox: 'C2' },
  ],
  copy: { almost: 'Presque' },
};
