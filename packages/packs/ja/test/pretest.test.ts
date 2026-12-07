// ALGORITHMS §26.1 guess-first pretest: every grammar/chunk unit the planner can introduce gets one. The pretest is
// the entry facet in another practice context than the entry task (§4 rotation: production asks in the unit's own
// register first), so each such unit needs a second eligible practice sentence whichever context the entry task takes.
// Uses the engine's own rotation over the shipped seed content (owner decision 7 Dec 2026: fix content, not engine).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { entryFacet, firstEncounterEnabled, rotateContext, seedUnitOf, seededRng } from '@lw/core';
import type { ContentContextRow, ContentUnitRow } from '@lw/core';

const read = <T>(f: string): T => JSON.parse(readFileSync(new URL(`../content/seed/${f}`, import.meta.url), 'utf8')) as T;
const units = read<ContentUnitRow[]>('units.json');
const contexts = read<ContentContextRow[]>('contexts.json');

/**
 * Units that still have only one practice sentence in their own register, so they get no pretest yet. Empty since the
 * owner's decision of 7 Dec 2026 (two more own-register sentences per unit). Keep it empty: a new unit without a
 * pretest fails the test.
 */
const KNOWN_GAPS: string[] = [];

/** Units with first-encounter steps where some entry context leaves no other context for the pretest. */
function withoutPretest(): string[] {
  const out: string[] = [];
  for (const row of units) {
    const u = seedUnitOf(row);
    if (!firstEncounterEnabled(u)) continue;
    const own = contexts.filter((c) => c.unitIds.includes(u.id));
    const base = { unit: { id: u.id, ...(u.register ? { register: u.register } : {}) }, facet: entryFacet(u), purpose: 'practice' as const, slang: 'recognition' as const, seen: [], ownRegisterSuccesses: 0, variantActive: false, rng: seededRng(7) };
    // the contexts the entry task can take: those the rotation accepts on their own
    const entries = own.filter((c) => rotateContext({ ...base, contexts: [c] })?.id === c.id);
    const ok = entries.length > 0 && entries.every((e) => {
      const p = rotateContext({ ...base, contexts: own, avoidId: e.id });
      return !!p && p.id !== e.id;
    });
    if (!ok) out.push(u.id);
  }
  return out;
}

describe('§26.1 every plannable grammar/chunk unit gets a guess-first pretest (ja)', () => {
  it('has a second eligible practice sentence for whichever context the entry task takes', () => {
    expect(units.some((r) => firstEncounterEnabled(seedUnitOf(r)))).toBe(true);
    expect(withoutPretest().sort()).toEqual([...KNOWN_GAPS].sort());
  });
  it('the units filled from s1-refill-02.json (owner decision 7 Dec 2026) each have two more own-register sentences', () => {
    const filled = [
    'ja.gram.G015',
    'ja.gram.G019',
    'ja.gram.G044',
    'ja.gram.G055',
    'ja.gram.G057',
    'ja.gram.G068',
    'ja.gram.G105',
    'ja.gram.G114',
    'ja.gram.G115',
    'ja.gram.G122',
    'ja.gram.G161',
    'ja.gram.G165',
    'ja.gram.G172',
    'ja.gram.G186',
    'ja.gram.G209',
    'ja.gram.G227',
    'ja.gram.G228',
    'ja.gram.G251',
    'ja.gram.GP01',
    ];
    const missing = withoutPretest();
    for (const id of filled) {
      const reg = units.find((r) => r.id === id)?.register ?? 'neutral';
      const practice = contexts.filter((c) => c.unitIds.includes(id) && !c.heldOut && (c.register ?? 'neutral') === reg);
      expect(practice.length).toBeGreaterThanOrEqual(3);
      expect(missing).not.toContain(id);
    }
  });
});
