// TEST_PLAN §4.2 items 1–5, 8 and 10 on this pack's real seed slice and floor starter set (screen contexts, M2a):
// random budgets, queue shapes (incl. empty and all-production), sound on/off, first or later session of the day.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { NATURAL_MOMENT_MIN, buildScreenPlan, contentForOpenPlaces, countTokens, planSeconds, seededRng, themeOfDay } from '@lw/core';
import type { FloorContent, PackThemes, SessionStep } from '@lw/core';
import scenes from '../content/floor/scenes.json';
import natural from '../content/floor/natural.json';
import culture from '../content/floor/culture.json';
import themesData from '../content/hooks/themes.json';
import { manifest } from '../src/manifest';

const floor = { scenes, natural, culture } as unknown as FloorContent;
// ALGORITHMS §9.7 (ADR-0053): with or without the pack's theme of the day, every floor rule below still holds
const { themes } = themesData as PackThemes;
const step = (id: string, facet: 'W' | 'R', intro: boolean): SessionStep => ({
  task: { unitId: id, facet, contextId: `${id}#1`, taskType: facet === 'W' ? 'seed-cloze' : 'seed-meaning', text: 'x', cue: '', cueLang: 'en', situation: '', expected: ['x'], checkWith: facet === 'W' ? 'pack' : 'gloss', unreviewed: true },
  ...(intro ? { intro: { id, kind: facet === 'W' ? 'grammar' : 'lexeme', order: 0 } } : {}),
});
const queueArb = fc.oneof(
  fc.constant<['W' | 'R', boolean][]>([]),
  fc.array(fc.tuple(fc.constant<'W' | 'R'>('W'), fc.boolean()), { minLength: 1, maxLength: 60 }), // all-production
  fc.array(fc.tuple(fc.constantFrom<'W' | 'R'>('W', 'R'), fc.boolean()), { maxLength: 60 }),
);

describe(`immersion floor on the ${manifest.id} floor starter set (TEST_PLAN §4.2)`, () => {
  it('complete report, voice/text first, ±10 % (time-fit), opener ≤ 5 s later in the day, natural minimum, starter items', () => {
    fc.assert(
      fc.property(fc.constantFrom(2, 5, 15), queueArb, fc.boolean(), fc.boolean(), fc.integer({ min: 0, max: 100 }), fc.integer(), fc.option(fc.nat(), { nil: undefined }), (minutes, queue, soundOff, firstOfDay, readingPosition, seed, themeIdx) => {
        const reviews = queue.filter(([, n]) => !n).map(([f], k) => step(`r${k}`, f, false));
        const newSteps = queue.filter(([, n]) => n).map(([f], k) => step(`n${k}`, f, true));
        const theme = themeIdx === undefined ? undefined : themes[themeIdx % themes.length];
        const p = buildScreenPlan({ minutes, reviews, newSteps, floor, soundOff, firstOfDay, readingPosition, rng: seededRng(seed), ...(theme ? { theme } : {}) });
        // 1. all five slots
        for (const s of ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as const) expect(p.floor.slots[s]).toBeDefined();
        expect(p.floor.output).toBe('verified');
        // 2. first perceivable content: TL audio, or TL text with 'text-fallback'
        const open = p.items[0]!;
        expect(open.kind).toBe('opener');
        if (open.kind !== 'opener') return;
        const audioPossible = !soundOff && floor.scenes.some((s) => s.audio);
        expect(p.floor.voiceFirst).toBe(audioPossible ? 'audio' : 'text-fallback');
        // 3. ±10 % when the queue can fill the budget; 2-min plans hold 4–8 items (time-fit and the cap govern)
        const target = minutes * 60;
        const core = p.items.filter((x) => x.kind === 'review' || x.kind === 'new' || x.kind === 'echo').length;
        expect(planSeconds(p)).toBeLessThanOrEqual(target * 1.1 + 20); // + the one forced output swap/echo
        if (reviews.length >= 60 && !(minutes === 2 && core === 8)) expect(planSeconds(p)).toBeGreaterThanOrEqual(target * 0.9);
        if (minutes === 2 && reviews.length >= 8) expect(core).toBeGreaterThanOrEqual(4);
        if (minutes === 2) expect(core).toBeLessThanOrEqual(8);
        // 4. later sessions: opener ≤ 5 s
        if (!firstOfDay && p.floor.voiceFirst === 'audio') expect(open.seconds).toBeLessThanOrEqual(5);
        // 5. natural moment meets NATURAL_MOMENT_MIN
        const nat = p.items.find((x) => x.kind === 'natural')!;
        if (nat.kind !== 'natural') return;
        const key = minutes <= 2 ? 2 : minutes <= 5 ? 5 : 'long';
        if (nat.textFirst) expect(nat.items.reduce((s, n) => s + countTokens(n.text), 0)).toBeGreaterThanOrEqual(NATURAL_MOMENT_MIN.textTokens[key]);
        else expect(nat.items.reduce((s, n) => s + n.audio!.durMs / 1000, 0)).toBeGreaterThanOrEqual(NATURAL_MOMENT_MIN.audioSec[key]);
        // 8. ≥ 5 min: natural-speed and culture from different items
        const cul = p.items.find((x) => x.kind === 'culture')!;
        if (cul.kind !== 'culture') return;
        if (minutes >= 5) expect(nat.items.map((n) => n.id)).not.toContain(cul.item.id);
        // 10. scene, natural-speed and culture slots come from the floor starter set
        for (const s of open.scenes) expect(floor.scenes.map((x) => x.id)).toContain(s.id);
        for (const n of nat.items) expect(floor.natural.map((x) => x.id)).toContain(n.id);
        expect(floor.culture.map((x) => x.id)).toContain(cul.item.id);
      }),
      { numRuns: 200 },
    );
  });
  it('level + visits (ADR-0062 §5): holding back the scenes and culture of places not open yet never breaks the floor', () => {
    // the pack's themes spread over trip places, any subset of them open (the filter is the one the runner applies)
    const placesArb = fc.array(fc.subarray(themes.map((t) => t.id), { minLength: 1 }), { minLength: 1, maxLength: 6 }).map((xs) => xs.map((themeIds, k) => ({ id: `${manifest.lang}.place.p${k}`, themeIds })));
    fc.assert(
      fc.property(placesArb.chain((ps) => fc.tuple(fc.constant(ps), fc.subarray(ps.map((p) => p.id)))), fc.constantFrom(2, 5, 15), fc.boolean(), fc.integer({ min: 0, max: 100 }), fc.integer(), fc.integer({ min: 1, max: 28 }), ([places, openIds], minutes, soundOff, readingPosition, seed, day) => {
        const placed = contentForOpenPlaces({ floor, themes, places, open: new Set(openIds) });
        expect(placed.floor.scenes.length).toBeGreaterThan(0);
        expect(placed.floor.culture.length).toBeGreaterThan(0);
        const theme = themeOfDay(placed.themes, `2026-12-${String(day).padStart(2, '0')}`);
        const p = buildScreenPlan({ minutes, reviews: [step('r0', 'W', false)], newSteps: [], floor: placed.floor, soundOff, firstOfDay: true, readingPosition, rng: seededRng(seed), ...(theme ? { theme } : {}) });
        for (const s of ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as const) expect(p.floor.slots[s]).toBeDefined();
      }),
      { numRuns: 100 },
    );
  });
});
