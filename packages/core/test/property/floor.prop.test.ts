// TEST_PLAN §4.2 immersion floor (screen contexts, M2a): no plan ever misses a slot (1,000 random inputs).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { buildScreenPlan, planSeconds, seededRng } from '../../src';
import type { FloorContent, SessionStep } from '../../src';

const step = (id: string, facet: 'W' | 'R', intro: boolean): SessionStep => ({
  task: { unitId: id, facet, contextId: `${id}#1`, taskType: facet === 'W' ? 'seed-cloze' : 'seed-meaning', text: 'Abc.', cue: '', cueLang: 'en', situation: '', expected: ['x'], checkWith: facet === 'W' ? 'pack' : 'gloss', unreviewed: true },
  ...(intro ? { intro: { id, kind: facet === 'W' ? 'grammar' : 'lexeme', order: 0 } } : {}),
});
const floorArb = fc.record({ audio: fc.boolean(), nScenes: fc.integer({ min: 1, max: 4 }), nNatural: fc.integer({ min: 1, max: 6 }), nCulture: fc.integer({ min: 1, max: 3 }), dur: fc.integer({ min: 1500, max: 60000 }), words: fc.integer({ min: 3, max: 200 }) }).map(
  (f): FloorContent => ({
    scenes: Array.from({ length: f.nScenes }, (_, i) => ({ id: `s${i}`, text: 'w '.repeat(5 + i), gloss: {}, ...(f.audio ? { audio: { clipHash: `a${i}`, durMs: f.dur / 4 } } : {}) })),
    // a complete pack always has ≥ 45 s / 150 tokens of natural-speed content (LANGUAGE_PACK_SPEC §4): one passage + lines
    natural: [
      { id: 'np', kind: 'passage' as const, text: 'w '.repeat(160), gloss: {}, coverageAt: 60, ...(f.audio ? { audio: { clipHash: 'bp', durMs: 50000 } } : {}) },
      ...Array.from({ length: f.nNatural }, (_, i) => ({ id: `n${i}`, kind: 'line' as const, text: 'w '.repeat(f.words), gloss: {}, coverageAt: i * 15, ...(f.audio ? { audio: { clipHash: `b${i}`, durMs: f.dur } } : {}) })),
    ],
    culture: Array.from({ length: f.nCulture }, (_, i) => ({ id: `c${i}`, kind: 'proverb', text: 'w w w', gloss: {} })),
  }),
);

describe('immersion floor property (TEST_PLAN §4.2)', () => {
  it('every screen plan (2/5/15 min, sound on/off, any queue) has a complete floor report', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(2, 5, 15),
        fc.array(fc.tuple(fc.constantFrom('W', 'R'), fc.boolean()), { maxLength: 30 }),
        floorArb,
        fc.boolean(),
        fc.boolean(),
        fc.integer({ min: 0, max: 100 }),
        fc.integer(),
        fc.boolean(),
        (minutes, queue, floor, soundOff, firstOfDay, readingPosition, seed, onRamp) => {
          const reviews = queue.filter(([, n]) => !n).map(([f], i) => step(`r${i}`, f as 'W' | 'R', false));
          const newSteps = queue.filter(([, n]) => n).map(([f], i) => step(`n${i}`, f as 'W' | 'R', true));
          // ADR-0088 addendum: the beginner on-ramp (shortest opener, short echo line) keeps every floor slot
          const ramp = onRamp ? { onRamp: { tokens: (t: string) => t.split(/\s+/).filter(Boolean).length, maxTokens: 8 } } : {};
          const p = buildScreenPlan({ minutes, reviews, newSteps, floor, soundOff, firstOfDay, readingPosition, ...ramp, rng: seededRng(seed) });
          for (const s of ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as const) expect(p.floor.slots[s]).toBeDefined();
          expect(p.floor.output).toBe('verified');
          expect(p.items[0]!.kind).toBe('opener');
          if (soundOff) expect(p.floor.voiceFirst).toBe('text-fallback');
          expect(planSeconds(p)).toBeGreaterThan(0);
          const echo = p.items.find((x) => x.kind === 'echo');
          if (echo && echo.kind === 'echo') expect(echo.line.text.trim().length).toBeGreaterThan(0);
        },
      ),
      { numRuns: 1000 },
    );
  });
  it('a resumed lesson (any set of scenes already shown) keeps the whole floor and its opener', () => {
    fc.assert(
      fc.property(fc.constantFrom(2, 5, 15), floorArb, fc.boolean(), fc.boolean(), fc.subarray(['s0', 's1', 's2', 's3', 'unknown']), fc.integer(), (minutes, floor, soundOff, firstOfDay, sceneIds, seed) => {
        const p = buildScreenPlan({ minutes, reviews: [step('r0', 'W', false)], newSteps: [], floor, soundOff, firstOfDay, readingPosition: 50, resumed: { sceneIds }, rng: seededRng(seed) });
        for (const s of ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as const) expect(p.floor.slots[s]).toBeDefined();
        const open = p.items[0]!;
        expect(open.kind).toBe('opener');
        if (open.kind !== 'opener') return;
        expect(open.scenes).toHaveLength(1);
        // voice first whenever the pack has scene audio and sound is on
        expect(p.floor.voiceFirst).toBe(!soundOff && floor.scenes.some((x) => x.audio) ? 'audio' : 'text-fallback');
        // another scene whenever one exists
        if (floor.scenes.some((x) => !sceneIds.includes(x.id))) expect(sceneIds).not.toContain(open.scenes[0]!.id);
      }),
      { numRuns: 500 },
    );
  });
});
