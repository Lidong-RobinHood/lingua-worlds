// ALGORITHMS §6.5 owner-profile test (binding, real data): self-rated N2 with the ja seed slice → the first
// 5- and 15-minute plans contain at least one new grammar unit. (Floor reports join with §9.)
import { describe, expect, it } from 'vitest';
import { NEW_CAP, frontierPick, planSeedSession, seedUnitOf, seededRng } from '@lw/core';
import type { ContentUnitRow } from '@lw/core';
import rows from '../content/seed/units.json';
import { manifest } from '../src/manifest';

const units = (rows as ContentUnitRow[]).map(seedUnitOf);
const now = new Date(Date.UTC(2026, 11, 3, 9));

describe('owner profile (ja, N2)', () => {
  for (const minutes of [5, 15]) {
    it(`the first ${minutes}-minute plan has ≥ 1 new grammar unit`, () => {
      const picked = frontierPick({ manifest, units, cards: [], events: [], selfRated: 'N2', n: NEW_CAP.grow, now, rng: seededRng(7), retrievability: () => 0 });
      const plan = planSeedSession({ units: picked.map((x, k) => ({ ...x.unit.seed, order: k })), cards: [], now, minutes, profile: 'grow', newToday: 0 });
      expect(plan.newUnits.some((u) => u.kind === 'grammar')).toBe(true);
    });
  }
});
