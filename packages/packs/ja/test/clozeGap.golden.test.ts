// Cloze gaps are the unit's target form (word, chunk or grammar form), never a clause or the whole sentence
// (learner verification 2026-12-03; LANGUAGE_PACK_SPEC §3.13a `typedShort`; CONTENT_PIPELINE §4 Q3).
// Same caps as the pipeline's Q3 gap check: ≤ 30 characters, ≤ 5 space-separated words, ≤ 60 % of the sentence.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

interface Ctx { id: string; text: string; json?: { targetSpan?: [number, number] } }
const contexts: Ctx[] = JSON.parse(readFileSync(new URL('../content/seed/contexts.json', import.meta.url), 'utf8'));

/** Context ids whose target genuinely is a longer phrase, each with the reason. Keep it empty unless justified. */
const ALLOW: Record<string, string> = {};

const len = (s: string) => [...s].length;
const gaps = contexts.flatMap((c) => (c.json?.targetSpan ? [{ id: c.id, text: c.text, gap: c.text.slice(...c.json.targetSpan) }] : []));

describe('cloze gap length', () => {
  it('covers the seed contexts', () => expect(gaps.length).toBe(contexts.length));
  it.each(gaps.filter((g) => !ALLOW[g.id]).map((g) => [g.id, g] as const))('%s', (_id, g) => {
    expect(g.gap.trim()).toBe(g.gap);
    expect(len(g.gap)).toBeGreaterThan(0);
    expect(len(g.gap)).toBeLessThanOrEqual(30);
    expect(g.gap.split(/\s+/).length).toBeLessThanOrEqual(5);
    expect(len(g.gap)).toBeLessThanOrEqual(0.6 * len(g.text));
  });
  it('allowlist entries exist and carry a reason', () => {
    for (const [id, why] of Object.entries(ALLOW)) {
      expect(gaps.some((g) => g.id === id)).toBe(true);
      expect(why.length).toBeGreaterThan(10);
    }
  });
});
