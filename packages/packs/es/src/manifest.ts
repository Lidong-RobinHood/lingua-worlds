// LANGUAGE_PACK_SPEC §2 (M1 subset). Language data lives here, never in core.
import type { PackManifestLite } from '@lw/core';

export const manifest: PackManifestLite = {
  id: 'es',
  lang: 'es',
  bcp47: 'es-ES',
  displayName: { en: 'Spanish', native: 'español' },
  tier: 'pilot',
  supportLanguages: ['en', 'de', 'zh'],
  lexemeEntry: 'read',
  releaseSlices: [{ id: 'es-fixture', milestone: 'M1' }],
  levels: [
    { label: 'A1', cefrApprox: 'A1' },
    { label: 'A2', cefrApprox: 'A2' },
    { label: 'B1', cefrApprox: 'B1' },
    { label: 'B2', cefrApprox: 'B2' },
    { label: 'C1', cefrApprox: 'C1' },
    { label: 'C2', cefrApprox: 'C2' },
  ],
  copy: { almost: 'Casi' },
};
