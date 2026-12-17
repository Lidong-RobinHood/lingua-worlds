// TEST_PLAN §4.2 / ADR-0084: after "Can't listen now" at any step, the rest of the lesson still meets the immersion floor
// in its sound-off form (TL text first, natural-speed moment as text ≥ the §9.1 minimum) and has no step that needs sound.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { NATURAL_MOMENT_MIN, buildScreenPlan, cantListen, cantSpeak, countTokens, floorAfterSwitch, needsSound, needsSpeaking, seededRng } from '../../src';
import type { FloorContent, FloorSlot, SessionStep } from '../../src';

const step = (id: string, facet: 'W' | 'R', intro: boolean): SessionStep => ({
  task: { unitId: id, facet, contextId: `${id}#1`, taskType: facet === 'W' ? 'seed-cloze' : 'seed-meaning', text: 'Abc.', cue: '', cueLang: 'en', situation: '', expected: ['x'], checkWith: facet === 'W' ? 'pack' : 'gloss', unreviewed: true },
  ...(intro ? { intro: { id, kind: facet === 'W' ? 'grammar' : 'lexeme', order: 0 } } : {}),
});
const floorArb = fc.record({ nScenes: fc.integer({ min: 1, max: 4 }), nNatural: fc.integer({ min: 1, max: 6 }), dur: fc.integer({ min: 1500, max: 60000 }), words: fc.integer({ min: 3, max: 200 }) }).map(
  (f): FloorContent => ({
    scenes: Array.from({ length: f.nScenes }, (_, i) => ({ id: `s${i}`, text: 'w '.repeat(5 + i), gloss: {}, audio: { clipHash: `a${i}`, durMs: f.dur / 4 } })),
    // a complete pack always has ≥ 45 s / 150 tokens of natural-speed content (LANGUAGE_PACK_SPEC §4)
    natural: [
      { id: 'np', kind: 'passage' as const, text: 'w '.repeat(160), gloss: {}, coverageAt: 60, audio: { clipHash: 'bp', durMs: 50000 } },
      ...Array.from({ length: f.nNatural }, (_, i) => ({ id: `n${i}`, kind: 'line' as const, text: 'w '.repeat(f.words), gloss: {}, coverageAt: i * 15, audio: { clipHash: `b${i}`, durMs: f.dur } })),
    ],
    culture: [{ id: 'c0', kind: 'proverb', text: 'w w w', gloss: {}, audio: { clipHash: 'c', durMs: 3000 } }],
  }),
);

describe("can't listen / can't speak property (ADR-0084)", () => {
  it('a switch at any step keeps every floor slot and leaves no sound step ahead', () => {
    fc.assert(
      fc.property(fc.constantFrom(2, 5, 15), fc.array(fc.tuple(fc.constantFrom('W', 'R'), fc.boolean()), { maxLength: 20 }), floorArb, fc.boolean(), fc.integer({ min: 0, max: 100 }), fc.integer(), fc.nat(), (minutes, queue, floor, firstOfDay, readingPosition, seed, tap) => {
        const reviews = queue.filter(([, n]) => !n).map(([f], i) => step(`r${i}`, f as 'W' | 'R', false));
        const newSteps = queue.filter(([, n]) => n).map(([f], i) => step(`n${i}`, f as 'W' | 'R', true));
        const p = buildScreenPlan({ minutes, reviews, newSteps, floor, soundOff: false, firstOfDay, readingPosition, rng: seededRng(seed) });
        const at = tap % p.items.length;
        const after = cantListen(p.items, at);
        const report = floorAfterSwitch(p.floor, p.items, at, 'listen');
        // same steps, every slot still in the plan
        expect(after.map((x) => x.id)).toEqual(p.items.map((x) => x.id));
        for (const s of ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as FloorSlot[]) expect(after.some((x) => x.id === report.slots[s])).toBe(true);
        expect(after[0]!.kind).toBe('opener');
        expect(report.output).toBe('verified');
        // nothing ahead needs sound
        expect(after.slice(at).some(needsSound)).toBe(false);
        expect(after.slice(at).some(needsSpeaking)).toBe(false);
        // the opener ahead → TL text first; the natural moment ahead → TL text of at least the §9.1 minimum
        const key = minutes <= 2 ? 2 : minutes <= 5 ? 5 : 'long';
        const nk = after.findIndex((x) => x.kind === 'natural');
        const nat = after[nk]!;
        if (nk >= at && nat.kind === 'natural') {
          expect(nat.textFirst).toBe(true);
          expect(nat.items.reduce((s, n) => s + countTokens(n.text), 0)).toBeGreaterThanOrEqual(NATURAL_MOMENT_MIN.textTokens[key]);
          expect(report.naturalSource).toBe('text');
        }
        if (at === 0) expect(report.voiceFirst).toBe('text-fallback');
        else expect(report.voiceFirst).toBe(p.floor.voiceFirst);
        // can't speak never touches the floor slots
        const quiet = cantSpeak(after, at);
        expect(quiet.map((x) => x.id)).toEqual(p.items.map((x) => x.id));
      }),
      { numRuns: 1000 },
    );
  });
});
