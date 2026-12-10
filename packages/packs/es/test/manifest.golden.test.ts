// The pack's frontier parameters mirror the curriculum manifest (ALGORITHMS §0: owned by the manifest).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { varietyOf, ttsLangsOf } from '@lw/core';
import { manifest } from '../src/manifest';

const cur = JSON.parse(readFileSync(new URL('../../../../docs/curriculum/es/manifest.json', import.meta.url), 'utf8'));

describe('es manifest frontier', () => {
  it('matches docs/curriculum/es/manifest.json', () => {
    expect(manifest.frontier).toEqual({
      targetSuccess: cur.frontier.targetSuccess,
      band: cur.frontier.band,
      widenTo: cur.frontier.widenTo,
      prereqThreshold: cur.frontier.prereqThreshold,
      thetaMax: cur.frontier.thetaMax,
      skillOffsets: cur.skillOffsets,
      skillOffsetOverrides: cur.skillOffsetOverrides,
    });
  });
});

// ADR-0078: two varieties in one course, neutral content Spain Spanish; LatAm voices fall back across regional tags
describe('es varieties (ADR-0078)', () => {
  it('declares Spain (default) and Latin America', () => {
    expect(manifest.varieties?.map((v) => v.id)).toEqual(['es-ES', 'es-419']);
    expect(varietyOf(manifest)?.id).toBe('es-ES');
    expect(varietyOf(manifest, {}, { variety: 'es-419' })?.bcp47).toBe('es-419');
  });
  it('a LatAm item tries es-419, then Mexican and other American voices, then es-ES', () => {
    expect(ttsLangsOf(manifest, varietyOf(manifest, { variety: 'es-419' }))).toEqual(['es-419', 'es-MX', 'es-US', 'es-CO', 'es-AR', 'es-ES']);
  });
});
