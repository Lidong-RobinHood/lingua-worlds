// The pack's frontier parameters mirror the curriculum manifest (ALGORITHMS §0: owned by the manifest).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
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
