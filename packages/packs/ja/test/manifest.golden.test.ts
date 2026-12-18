// The pack's frontier parameters mirror the curriculum manifest (ALGORITHMS §0: owned by the manifest).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { manifest } from '../src/manifest';

const cur = JSON.parse(readFileSync(new URL('../../../../docs/curriculum/ja/manifest.json', import.meta.url), 'utf8'));

describe('ja manifest frontier', () => {
  it('matches docs/curriculum/ja/manifest.json', () => {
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

// ADR-0088 addendum (owner 18 Dec 2026): a true beginner meets greetings, courtesy and yes/no first
describe('ja first units (on-ramp)', () => {
  it('are installed seed units inside the first level band (≤ the second level d0), without duplicates', () => {
    const units = JSON.parse(readFileSync(new URL('../content/seed/units.json', import.meta.url), 'utf8')) as { id: string; difficulty: number }[];
    const byId = new Map(units.map((u) => [u.id, u]));
    const first = manifest.firstUnits ?? [];
    expect(first.length).toBeGreaterThanOrEqual(3);
    expect(new Set(first).size).toBe(first.length);
    for (const id of first) {
      expect(byId.has(id), id).toBe(true);
      expect(byId.get(id)!.difficulty, id).toBeLessThanOrEqual(manifest.levels[1]!.d0);
    }
  });
});
