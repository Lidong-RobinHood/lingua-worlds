// ALGORITHMS §9 session builder and immersion floor (screen contexts, M2a).
import { describe, expect, it } from 'vitest';
import { buildScreenPlan, planSeconds, seededRng } from '../../src';
import type { FloorContent, RecallTask, ScreenPlanInput, SessionStep } from '../../src';

const task = (id: string, facet: 'W' | 'R', clusterId?: string): RecallTask => ({ unitId: id, facet, contextId: `${id}#1`, taskType: facet === 'W' ? 'seed-cloze' : 'seed-meaning', text: 'Abc def ghi.', cue: '', cueLang: 'en', situation: '', expected: ['x'], checkWith: facet === 'W' ? 'pack' : 'gloss', unreviewed: true, ...(clusterId ? {} : {}) });
const step = (id: string, facet: 'W' | 'R', intro = false): SessionStep => ({ task: task(id, facet), ...(intro ? { intro: { id, kind: facet === 'W' ? 'grammar' : 'lexeme', order: 0 } } : {}) });
const floor = (audio = true): FloorContent => ({
  scenes: [
    { id: 's1', text: 'Scene one is here.', gloss: { en: 'x' }, ...(audio ? { audio: { clipHash: 'a1', durMs: 4000 } } : {}) },
    { id: 's2', text: 'Scene two is a bit longer here.', gloss: { en: 'x' }, ...(audio ? { audio: { clipHash: 'a2', durMs: 7000 } } : {}) },
  ],
  natural: [
    { id: 'n1', kind: 'line', text: 'one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twentyone twentytwo twentythree twentyfour twentyfive twentysix', gloss: {}, coverageAt: 10, ...(audio ? { audio: { clipHash: 'b1', durMs: 9000 } } : {}) },
    { id: 'n2', kind: 'line', text: 'a b c d e f g h i j k l m n o p q r s t u v w x y z', gloss: {}, coverageAt: 30, ...(audio ? { audio: { clipHash: 'b2', durMs: 9000 } } : {}) },
    { id: 'n3', kind: 'passage', text: Array.from({ length: 160 }, (_, i) => `w${i}`).join(' '), gloss: {}, coverageAt: 40, ...(audio ? { audio: { clipHash: 'b3', durMs: 50000 } } : {}) },
  ],
  culture: [{ id: 'c1', kind: 'proverb', text: 'Little by little.', gloss: { en: 'x' } }],
});
const input = (over: Partial<ScreenPlanInput>): ScreenPlanInput => ({ minutes: 2, reviews: [], newSteps: [], floor: floor(), soundOff: false, firstOfDay: false, readingPosition: 50, rng: seededRng(1), ...over });
const kinds = (p: ReturnType<typeof buildScreenPlan>) => p.items.map((i) => i.kind);

describe('buildScreenPlan (§9.3–§9.5)', () => {
  it('ADR-0076: the food card of a place is the culture touch when it is in the floor, before the theme of the day', () => {
    const f = floor();
    const withFood = { ...f, culture: [...f.culture, { id: 'p.food', kind: 'capsule', text: 'Paella.', gloss: { en: 'Paella.' } }] };
    const theme = { id: 't', title: { text: 'T', gloss: {} }, sceneId: 's1', cultureId: 'c1', line: {} } as never;
    const p = buildScreenPlan(input({ floor: withFood, cultureFirst: 'p.food', theme }));
    const cul = p.items.find((x) => x.kind === 'culture');
    expect(cul && cul.kind === 'culture' && cul.item.id).toBe('p.food');
    expect(p.floor.slots.culture).toBe('culture');
    // an id the floor does not have changes nothing
    const q = buildScreenPlan(input({ cultureFirst: 'nope' }));
    const c2 = q.items.find((x) => x.kind === 'culture');
    expect(c2 && c2.kind === 'culture' && c2.item.id).toBe('c1');
  });
  it('2-min plan satisfies all 5 slots; first item is TL audio (opener)', () => {
    const p = buildScreenPlan(input({ reviews: ['a', 'b', 'c', 'd', 'e', 'f'].map((x) => step(x, 'W')) }));
    expect(p.items[0]!.kind).toBe('opener');
    expect(p.floor.voiceFirst).toBe('audio');
    for (const s of ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as const) expect(p.floor.slots[s]).toBeDefined();
    expect(p.floor.output).toBe('verified');
  });
  it('2-min all-production queue → 4–5 items, within ±10 % of 120 s; no new units', () => {
    const p = buildScreenPlan(input({ reviews: Array.from({ length: 12 }, (_, i) => step(`u${i}`, 'W')), newSteps: [step('n', 'W', true)] }));
    const items = p.items.filter((i) => i.kind === 'review' || i.kind === 'new');
    expect(items.length).toBeGreaterThanOrEqual(4);
    expect(items.length).toBeLessThanOrEqual(5);
    expect(p.items.some((i) => i.kind === 'new')).toBe(false);
    expect(Math.abs(planSeconds(p) - 120)).toBeLessThanOrEqual(12);
  });
  it('2-min plan already at the 8-item cap with no production in the queue: the echo replaces the last item (never 9)', () => {
    const p = buildScreenPlan(input({ reviews: Array.from({ length: 12 }, (_, i) => step(`u${i}`, 'R')) }));
    const core = p.items.filter((i) => i.kind === 'review' || i.kind === 'new' || i.kind === 'echo');
    expect(core.length).toBeLessThanOrEqual(8);
    expect(core.some((i) => i.kind === 'echo')).toBe(true);
    expect(p.floor.slots.output).toBe('echo');
  });
  it('2-min recognition queue → up to 8 items', () => {
    const p = buildScreenPlan(input({ reviews: Array.from({ length: 12 }, (_, i) => step(`u${i}`, 'R')) }));
    expect(p.items.filter((i) => i.kind === 'review').length).toBeLessThanOrEqual(8);
    expect(p.items.filter((i) => i.kind === 'review').length).toBeGreaterThanOrEqual(4);
  });
  it('sound off → text-first opener and a text natural moment of ≥ 25 tokens', () => {
    const p = buildScreenPlan(input({ soundOff: true, reviews: [step('a', 'W')] }));
    expect(p.floor.voiceFirst).toBe('text-fallback');
    expect(p.floor.naturalSource).toBe('text');
    const nat = p.items.find((i) => i.kind === 'natural')!;
    expect(nat.kind === 'natural' && nat.tokens).toBeGreaterThanOrEqual(25);
  });
  it('no audio in the pack (ES fixture) → text fallback, floor still complete', () => {
    const p = buildScreenPlan(input({ floor: floor(false), reviews: [step('a', 'W')] }));
    expect(p.floor.voiceFirst).toBe('text-fallback');
    expect(Object.keys(p.floor.slots)).toHaveLength(5);
  });
  it('opener ≤ 5 s after the first session of the day; 10–20 s for the first', () => {
    const later = buildScreenPlan(input({ reviews: [step('a', 'W')] }));
    const o = later.items[0]!;
    expect(o.kind === 'opener' && o.seconds).toBeLessThanOrEqual(5);
    const first = buildScreenPlan(input({ firstOfDay: true, reviews: [step('a', 'W')] }));
    const f = first.items[0]!;
    expect(f.kind === 'opener' && f.seconds).toBeLessThanOrEqual(20);
  });
  // ADR-0068 (owner 10 Dec 2026): one scene per opener — never a second, unrelated scene to fill the time
  it('first opener of the day: exactly one scene, the one closest to 10–20 s (longest within 20 s)', () => {
    for (let seed = 0; seed < 30; seed++) {
      const p = buildScreenPlan(input({ firstOfDay: true, reviews: [step('a', 'W')], rng: seededRng(seed) }));
      const o = p.items[0]!;
      expect(o.kind === 'opener' && o.scenes.map((x) => x.id)).toEqual(['s2']);
      expect(o.kind === 'opener' && o.seconds).toBe(7);
    }
    const long = { ...floor(), scenes: [...floor().scenes, { id: 's3', text: 'Three.', gloss: {}, audio: { clipHash: 'a3', durMs: 12000 } }, { id: 's4', text: 'Four.', gloss: {}, audio: { clipHash: 'a4', durMs: 30000 } }] };
    const p = buildScreenPlan(input({ firstOfDay: true, floor: long, reviews: [step('a', 'W')] }));
    expect(p.items[0]!.kind === 'opener' && (p.items[0] as { scenes: { id: string }[] }).scenes.map((x) => x.id)).toEqual(['s3']);
  });
  it('natural-speed moment meets the minimum (8 s / 15 s / 45 s) from eligible items (coverageAt ≤ position)', () => {
    for (const [minutes, min] of [[2, 8], [5, 15], [15, 45]] as const) {
      const p = buildScreenPlan(input({ minutes, readingPosition: 45, reviews: [step('a', 'W')] }));
      const nat = p.items.find((i) => i.kind === 'natural')!;
      expect(nat.kind === 'natural' && nat.seconds).toBeGreaterThanOrEqual(min);
    }
    const low = buildScreenPlan(input({ minutes: 5, readingPosition: 12, reviews: [step('a', 'W')] }));
    const nat = low.items.find((i) => i.kind === 'natural')!;
    // eligible items first; when they are too short, the next-easiest by coverageAt fill the minimum
    expect(nat.kind === 'natural' && nat.items[0]!.id).toBe('n1');
  });
  it('no production available → an echo item provides verified output', () => {
    const p = buildScreenPlan(input({ reviews: [step('a', 'R')] }));
    expect(kinds(p)).toContain('echo');
    expect(p.floor.output).toBe('verified');
  });
  it('5-min plan: ≤ 2 new, the first new after ≥ 2 reviews when reviews exist; culture before the end', () => {
    const p = buildScreenPlan(input({ minutes: 5, reviews: Array.from({ length: 6 }, (_, i) => step(`u${i}`, 'R')), newSteps: ['n1', 'n2', 'n3'].map((x) => step(x, 'W', true)) }));
    const core = p.items.filter((i) => i.kind === 'review' || i.kind === 'new');
    expect(core.filter((i) => i.kind === 'new').length).toBeLessThanOrEqual(2);
    expect(core.findIndex((i) => i.kind === 'new')).toBeGreaterThanOrEqual(2);
    expect(planSeconds(p)).toBeLessThanOrEqual(330);
  });
  it('5-min plan with no reviews (new learner) still introduces new units', () => {
    const p = buildScreenPlan(input({ minutes: 5, newSteps: ['n1', 'n2'].map((x) => step(x, 'W', true)) }));
    expect(p.items.filter((i) => i.kind === 'new').length).toBeGreaterThanOrEqual(1);
  });
  it('ADR-0036: a 2-min plan with nothing due offers exactly one new unit; with reviews due, none', () => {
    const empty = buildScreenPlan(input({ newSteps: [step('n1', 'W', true), step('n2', 'W', true)] }));
    expect(empty.items.filter((i) => i.kind === 'new').map((i) => i.id)).toEqual(['n:n1|W']);
    const due = buildScreenPlan(input({ reviews: [step('a', 'W')], newSteps: [step('n1', 'W', true)] }));
    expect(due.items.some((i) => i.kind === 'new')).toBe(false);
  });
});

describe('resumed lesson: the opening scene is not replayed (ADR-0048 addendum 2; floor unchanged)', () => {
  const sceneOf = (p: ReturnType<typeof buildScreenPlan>) => (p.items[0]!.kind === 'opener' ? p.items[0]!.scenes.map((x) => x.id) : []);
  it('still opens with a TL voice scene, in the short form, and with a different scene when the pack has one', () => {
    for (let seed = 1; seed <= 20; seed++) {
      for (const seen of ['s1', 's2']) {
        const p = buildScreenPlan(input({ firstOfDay: true, resumed: { sceneIds: [seen] }, floor: { ...floor(), scenes: [...floor().scenes, { id: 's3', text: 'Three.', gloss: {}, audio: { clipHash: 'a3', durMs: 3000 } }] }, rng: seededRng(seed) }));
        expect(p.items[0]!.kind).toBe('opener');
        expect(p.floor.voiceFirst).toBe('audio');
        expect(sceneOf(p)).toHaveLength(1);
        expect(sceneOf(p)).not.toContain(seen);
        expect(p.items[0]!.seconds).toBeLessThanOrEqual(5);
      }
    }
  });
  it('the theme scene does not lead again when it was the one already shown', () => {
    const theme = { id: 't1', sceneId: 's1', cultureId: 'c1', title: {}, note: {}, output: {} } as unknown as NonNullable<ScreenPlanInput['theme']>;
    const p = buildScreenPlan(input({ soundOff: true, theme, resumed: { sceneIds: ['s1'] } }));
    expect(sceneOf(p)).toEqual(['s2']);
    expect(p.theme).toMatchObject({ scene: false });
  });
  it('a pack with only the seen scene keeps it: the floor never loses its opener', () => {
    const one = { ...floor(), scenes: floor().scenes.slice(0, 1) };
    const p = buildScreenPlan(input({ floor: one, resumed: { sceneIds: ['s1'] } }));
    expect(sceneOf(p)).toEqual(['s1']);
  });
});

describe('buildScreenPlan on the beginner on-ramp (ADR-0088 addendum, owner 18 Dec 2026)', () => {
  const words = (t: string) => t.split(/\s+/).filter(Boolean).length;
  const long = { id: 's3', text: 'Es por la mañana y el mercado ya está abierto; hay fruta, pan y mucha gente.', gloss: { en: 'x' }, audio: { clipHash: 'a3', durMs: 5000 } };
  const f = (): FloorContent => {
    const base = floor();
    return { ...base, scenes: [long, ...base.scenes.slice().reverse()] };
  };
  it('the opener takes the shortest scene when no theme scene leads (any seed)', () => {
    for (let seed = 0; seed < 10; seed++) {
      for (const firstOfDay of [true, false]) {
        const p = buildScreenPlan(input({ floor: f(), firstOfDay, onRamp: { tokens: words, maxTokens: 8 }, rng: seededRng(seed) }));
        const o = p.items[0]!;
        expect(o.kind === 'opener' && o.scenes[0]!.id).toBe('s1');
      }
    }
  });
  it('the theme scene still leads (the visited place), and the echo copies its first clause', () => {
    const theme = { id: 't', title: { text: 'T', gloss: {} }, sceneId: 's3', cultureId: 'c1', line: {} } as never;
    const p = buildScreenPlan(input({ floor: f(), firstOfDay: true, theme, onRamp: { tokens: words, maxTokens: 8 } }));
    const o = p.items[0]!;
    expect(o.kind === 'opener' && o.scenes[0]!.id).toBe('s3');
    const echo = p.items.find((x) => x.kind === 'echo');
    expect(echo && echo.kind === 'echo' && echo.line).toEqual({ id: 's3', text: 'Es por la mañana y el mercado ya está abierto' });
    expect(p.floor.slots.output).toBe('echo');
  });
  it('a short sentence the lesson already showed is copied before a clause of a long scene', () => {
    const theme = { id: 't', title: { text: 'T', gloss: {} }, sceneId: 's3', cultureId: 'c1', line: {} } as never;
    const p = buildScreenPlan(input({ floor: f(), firstOfDay: true, theme, reviews: Array.from({ length: 3 }, (_, i) => step(`u${i}`, 'R')), onRamp: { tokens: words, maxTokens: 8 } }));
    const echo = p.items.find((x) => x.kind === 'echo');
    expect(echo && echo.kind === 'echo' && echo.line).toEqual({ id: 'u0#1', text: 'Abc def ghi.' });
    // the shortest one when several are short
    const long2 = step('u0', 'R');
    const p2 = buildScreenPlan(input({ floor: f(), firstOfDay: true, theme, reviews: [{ ...long2, task: { ...long2.task, text: 'Uno dos tres cuatro cinco seis.' } }, step('u1', 'R'), step('u2', 'R')], onRamp: { tokens: words, maxTokens: 8 } }));
    const e2 = p2.items.find((x) => x.kind === 'echo');
    expect(e2 && e2.kind === 'echo' && e2.line).toEqual({ id: 'u1#1', text: 'Abc def ghi.' });
    // the echo comes after the item it copies
    expect(p.items.findIndex((x) => x.kind === 'echo')).toBeGreaterThan(p.items.findIndex((x) => x.kind === 'review' && x.step.task.contextId === 'u0#1'));
  });
});
