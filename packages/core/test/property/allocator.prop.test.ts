// TEST_PLAN §4.4 allocator properties and §4.2.9 (interference separation, trial packs), §4.2 for 30/60-min deep plans.
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { REVIEW_SHARE_CAP, allocatedMinutes, buildDeepPlan, deepPlanSeconds, planAllocation, seededRng } from '../../src';
import type { FloorContent, InterferenceLevel, LangState, PickerContext, SessionStep } from '../../src';

const NOW = new Date('2026-12-03T12:00:00Z');
const HOUR = 3600 * 1000;
const IDS = ['xa', 'xb', 'xc', 'xd'];
const strandArb = fc.record({ input: fc.nat(200), output: fc.nat(200), language: fc.nat(200), fluency: fc.nat(200) });
const langArb = (id: string) =>
  fc.record({
    enabled: fc.boolean(),
    role: fc.constantFrom('study' as const, 'study' as const, 'trial' as const),
    profile: fc.constantFrom('grow' as const, 'maintain' as const, 'pause' as const),
    dueLoadMin: fc.oneof(fc.constant(0), fc.double({ min: 0, max: 120, noNaN: true })),
    risk: fc.double({ min: 0, max: 50, noNaN: true }),
    weekTargets: strandArb,
    weekAchieved: strandArb,
    deadlineWeeks: fc.option(fc.double({ min: -4, max: 30, noNaN: true })),
    lastHoursAgo: fc.option(fc.double({ min: 0, max: 48, noNaN: true })),
  }).map(
    (r): LangState => ({
      lang: id,
      enabled: r.enabled,
      role: r.role,
      profile: r.profile,
      dueLoadMin: r.dueLoadMin,
      risk: r.risk,
      weekTargets: r.weekTargets,
      weekAchieved: r.weekAchieved,
      ...(r.deadlineWeeks !== null ? { deadline: NOW.getTime() + r.deadlineWeeks * 7 * 24 * HOUR } : {}),
      ...(r.lastHoursAgo !== null ? { lastSessionAt: NOW.getTime() - r.lastHoursAgo * HOUR } : {}),
    }),
  );
const langsArb = fc.tuple(...IDS.map(langArb));
const pairArb = fc.dictionary(fc.constantFrom('xa,xb', 'xa,xc', 'xa,xd', 'xb,xc', 'xb,xd', 'xc,xd'), fc.constantFrom<InterferenceLevel>('none', 'low', 'medium', 'high'));
const screenCtx: PickerContext[] = ['transit-screen', 'home', 'desk'];
const audioCtx: PickerContext[] = ['transit-audio', 'walk', 'gym', 'car', 'home'];
const budgetCtxArb = fc.oneof(
  fc.tuple(fc.constantFrom(2, 5, 15, 30, 60), fc.constantFrom(...screenCtx), fc.constant('screen' as const)),
  fc.tuple(fc.constantFrom(10, 15, 20, 30, 45), fc.constantFrom(...audioCtx), fc.constant('audio' as const)),
);
const RANK = { none: 0, low: 1, medium: 2, high: 3 } as const;

describe('allocator properties (TEST_PLAN §4.4, §4.2.9)', () => {
  it('review cap, one language ≤ 5 min, pause/trial rules, interference separation, minutes sum', () => {
    fc.assert(
      fc.property(budgetCtxArb, langsArb, pairArb, fc.double({ min: 0, max: 1, noNaN: true }), ([budgetMin, context, mode], langs, pairs, weekFraction) => {
        const interference = (a: string, b: string): InterferenceLevel => pairs[[a, b].sort().join()] ?? 'none';
        const a = planAllocation({ budgetMin, context, mode, now: NOW, langs, weekFraction, interference });
        const byLang = new Map(langs.map((l) => [l.lang, l]));
        const review = a.blocks.reduce((s, b) => s + b.reviewMinutes, 0);
        expect(review).toBeLessThanOrEqual(REVIEW_SHARE_CAP * budgetMin + 1e-9);
        if (budgetMin <= 5) expect(a.blocks.length).toBeLessThanOrEqual(1);
        expect(new Set(a.blocks.map((b) => b.lang)).size).toBe(a.blocks.length);
        for (const b of a.blocks) {
          const l = byLang.get(b.lang)!;
          expect(l.role).toBe('study'); // trial packs never get a block unless opened explicitly
          expect(l.enabled).toBe(true);
          if (l.profile === 'pause') {
            expect(b.strands).toEqual([]);
            expect(b.newAllowed).toBe(false);
          }
          expect(b.reviewMinutes).toBeLessThanOrEqual(l.dueLoadMin + 0.1);
          if (mode === 'audio') expect(b.kind).toBe('episode');
          if (context === 'car') {
            expect(b.newAllowed).toBe(false);
            expect(b.strands.every((s) => s.strand === 'input')).toBe(true);
          }
        }
        for (const x of a.blocks) for (const y of a.blocks) if (x !== y) expect(RANK[interference(x.lang, y.lang)]).toBeLessThan(RANK.medium);
        for (const e of a.explanation) if (e.key === 'cooldown') expect(byLang.get(e.other)!.role).toBe('study');
        // block minutes = budget − floor overhead (±1), unless only pause languages (or nothing) could be planned
        if (a.unfilledMin === 0 && a.blocks.length) expect(Math.abs(allocatedMinutes(a) - (budgetMin - a.floorOverheadMin))).toBeLessThanOrEqual(1);
        else expect(allocatedMinutes(a) + a.unfilledMin).toBeLessThanOrEqual(budgetMin - a.floorOverheadMin + 1);
        expect(a.explanation.length).toBeGreaterThanOrEqual(1);
        expect(a.explanation.length).toBeLessThanOrEqual(3);
      }),
      { numRuns: 1000 },
    );
  });

  it('an explicitly opened pack (incl. trial) gives a single-language plan; trial opens start no cooldown', () => {
    fc.assert(
      fc.property(fc.constantFrom(2, 5, 15, 30, 60), langsArb, fc.constantFrom(...IDS), (budgetMin, langs, explicitLang) => {
        const a = planAllocation({ budgetMin, context: 'desk', now: NOW, langs, weekFraction: 0.5, explicitLang });
        expect(a.blocks.every((b) => b.lang === explicitLang)).toBe(true);
        expect(a.startsCooldown).toBe(langs.find((l) => l.lang === explicitLang)!.role === 'study');
      }),
      { numRuns: 300 },
    );
  });
});

// ---- §4.2 immersion floor for the 30/45/60-min deep template
const step = (id: string, facet: 'W' | 'R', intro: boolean): SessionStep => ({
  task: { unitId: id, facet, contextId: `${id}#1`, taskType: facet === 'W' ? 'seed-cloze' : 'seed-meaning', text: 'Abc.', cue: '', cueLang: 'xx', situation: '', expected: ['x'], checkWith: facet === 'W' ? 'pack' : 'gloss', unreviewed: true },
  ...(intro ? { intro: { id, kind: facet === 'W' ? 'grammar' : 'lexeme', order: 0 } } : {}),
});
const floorArb = fc.record({ audio: fc.boolean(), nScenes: fc.integer({ min: 1, max: 4 }), nNatural: fc.integer({ min: 0, max: 6 }), nCulture: fc.integer({ min: 1, max: 3 }), dur: fc.integer({ min: 1500, max: 60000 }), words: fc.integer({ min: 3, max: 200 }) }).map(
  (f): FloorContent => ({
    scenes: Array.from({ length: f.nScenes }, (_, i) => ({ id: `s${i}`, text: 'w '.repeat(5 + i), gloss: {}, ...(f.audio ? { audio: { clipHash: `a${i}`, durMs: f.dur / 4 } } : {}) })),
    // a complete pack always has ≥ 45 s / 150 tokens of natural-speed content (LANGUAGE_PACK_SPEC §4)
    natural: [
      { id: 'np', kind: 'passage' as const, text: 'w '.repeat(160), gloss: {}, coverageAt: 60, ...(f.audio ? { audio: { clipHash: 'bp', durMs: 50000 } } : {}) },
      ...Array.from({ length: f.nNatural }, (_, i) => ({ id: `n${i}`, kind: 'line' as const, text: 'w '.repeat(f.words), gloss: {}, coverageAt: i * 15, ...(f.audio ? { audio: { clipHash: `b${i}`, durMs: f.dur } } : {}) })),
    ],
    culture: Array.from({ length: f.nCulture }, (_, i) => ({ id: `c${i}`, kind: 'proverb', text: 'w w w', gloss: {} })),
  }),
);

describe('deep template floor property (TEST_PLAN §4.2, 30/45/60 min)', () => {
  it('every deep plan has a complete floor, a TL-first opener, verified output and sums to its budget (±10 %)', () => {
    fc.assert(
      fc.property(
        fc.constantFrom(30 as const, 45 as const, 60 as const),
        fc.array(fc.tuple(fc.constantFrom('W', 'R'), fc.boolean()), { maxLength: 60 }),
        floorArb,
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        fc.integer({ min: 0, max: 100 }),
        fc.integer({ min: 0, max: 3 }),
        fc.integer(),
        (minutes, queue, floor, soundOff, firstOfDay, canSpeak, secondLang, readingPosition, nTexts, seed) => {
          const reviews = queue.filter(([, n]) => !n).map(([f], i) => step(`r${i}`, f as 'W' | 'R', false));
          const newSteps = queue.filter(([, n]) => n).map(([f], i) => step(`n${i}`, f as 'W' | 'R', true));
          const inputs = Array.from({ length: nTexts }, (_, k) => ({ id: `t${k}`, kind: `g${k % 2}`, text: 'w '.repeat(200), coverageAt: k * 30, questions: [{ id: `q${k}`, prompt: '?' }] }));
          const p = buildDeepPlan({
            minutes,
            reviews,
            newSteps,
            floor,
            inputs,
            soundOff,
            firstOfDay,
            readingPosition,
            canSpeak,
            llmAvailable: false,
            rng: seededRng(seed),
            ...(minutes === 60 && secondLang ? { extension: { kind: 'secondLanguage' as const, lang: 'xb', plan: { reviews: reviews.slice(0, 10), newSteps: [], floor, soundOff, firstOfDay: false, readingPosition, rng: seededRng(seed ^ 1) } } } : {}),
          });
          for (const s of ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as const) {
            expect(p.floor.slots[s]).toBeDefined();
            expect(p.items.some((x) => x.id === p.floor.slots[s])).toBe(true);
          }
          expect(p.floor.output).toBe('verified');
          expect(p.items[0]!.kind).toBe('opener');
          if (soundOff) expect(p.floor.voiceFirst).toBe('text-fallback');
          // later sessions: ≤ 5 s whenever the pack has a short enough scene (the §9 builder's rule)
          if (!firstOfDay && floor.scenes.some((sc) => soundOff || !sc.audio || sc.audio.durMs <= 5000)) expect(p.items[0]!.seconds).toBeLessThanOrEqual(5);
          expect(Math.abs(deepPlanSeconds(p) - minutes * 60)).toBeLessThanOrEqual(minutes * 6);
          for (const b of p.blocks) expect(b.seconds).toBeGreaterThanOrEqual(0);
          if (minutes === 30) expect(p.blocks.some((b) => b.kind === 'fluency')).toBe(false);
        },
      ),
      { numRuns: 500 },
    );
  });
});
