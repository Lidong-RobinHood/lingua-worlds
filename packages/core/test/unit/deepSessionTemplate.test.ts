// ALGORITHMS §11 deep-session template (30/45/60-min screen sessions) with the §9 immersion floor.
import { describe, expect, it } from 'vitest';
import { DEEP_TEMPLATE_MIN, FloorViolation, buildDeepPlan, deepInputTokens, deepPlanSeconds, seededRng } from '../../src';
import type { DeepInputText, DeepTemplateInput, FloorContent, SessionStep } from '../../src';

const step = (id: string, facet: 'W' | 'R', intro = false): SessionStep => ({
  task: { unitId: id, facet, contextId: `${id}#1`, taskType: facet === 'W' ? 'seed-cloze' : 'seed-meaning', text: 'Abc def.', cue: '', cueLang: 'xx', situation: '', expected: ['x'], checkWith: facet === 'W' ? 'pack' : 'gloss', unreviewed: true },
  ...(intro ? { intro: { id, kind: facet === 'W' ? 'grammar' : 'lexeme', order: 0 } } : {}),
});
const words = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ');
const floor = (audio = true): FloorContent => ({
  scenes: [{ id: 's1', text: 'Scene one here.', gloss: {}, ...(audio ? { audio: { clipHash: 'a1', durMs: 4000 } } : {}) }],
  natural: [
    { id: 'np', kind: 'passage', text: words(160), gloss: {}, coverageAt: 20, ...(audio ? { audio: { clipHash: 'b0', durMs: 50000 } } : {}) },
    { id: 'n1', kind: 'line', text: words(30), gloss: {}, coverageAt: 10, ...(audio ? { audio: { clipHash: 'b1', durMs: 9000 } } : {}) },
    { id: 'n2', kind: 'line', text: words(30), gloss: {}, coverageAt: 15 },
  ],
  culture: [
    { id: 'c1', kind: 'proverb', text: 'Little by little.', gloss: {} },
    { id: 'c2', kind: 'capsule', text: 'A short note.', gloss: {} },
  ],
});
const text = (id: string, kind: string, coverageAt: number, q = 4): DeepInputText => ({ id, kind, text: words(300), coverageAt, questions: Array.from({ length: q }, (_, k) => ({ id: `${id}q${k}`, prompt: 'Q?' })) });
const input = (over: Partial<DeepTemplateInput>): DeepTemplateInput => ({
  minutes: 45,
  reviews: [...Array.from({ length: 30 }, (_, k) => step(`r${k}`, k % 3 ? 'R' : 'W'))],
  newSteps: [step('g1', 'W', true), step('g2', 'W', true), step('l1', 'R', true)],
  floor: floor(),
  inputs: [text('t1', 'story', 30), text('t2', 'dialogue', 45), text('t3', 'article', 90)],
  outputPrompts: [{ id: 'p1', text: 'Describe your weekend.', model: 'Model.' }],
  soundOff: false,
  firstOfDay: false,
  readingPosition: 50,
  canSpeak: false,
  llmAvailable: false,
  rng: seededRng(3),
  ...over,
});
const blockKinds = (p: ReturnType<typeof buildDeepPlan>) => p.blocks.map((b) => b.kind);

describe('buildDeepPlan (§11)', () => {
  it('45 min: template blocks in order, floor complete, first item is the TL opener, total = budget', () => {
    const p = buildDeepPlan(input({}));
    expect(blockKinds(p)).toEqual(['opener', 'warmup', 'input', 'language', 'output', 'fluency', 'close']);
    for (const s of ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as const) expect(p.floor.slots[s]).toBeDefined();
    expect(p.items[0]!.kind).toBe('opener');
    expect(p.floor.voiceFirst).toBe('audio');
    expect(p.floor.output).toBe('verified');
    expect(deepPlanSeconds(p)).toBe(45 * 60);
  });
  it('warm-up fits its 4-min box and contains a verified production; language block ≤ 10 min with new units', () => {
    const p = buildDeepPlan(input({}));
    const warm = p.blocks.find((b) => b.kind === 'warmup')!;
    expect(warm.seconds).toBeLessThanOrEqual(DEEP_TEMPLATE_MIN[45].warmup * 60);
    expect(warm.items.some((x) => x.id === p.floor.slots.output)).toBe(true);
    const lang = p.blocks.find((b) => b.kind === 'language')!;
    expect(lang.seconds).toBeLessThanOrEqual(600);
    expect(lang.items.some((x) => x.kind === 'new')).toBe(true);
    // the first new item comes after ≥ 2 reviews
    const firstNew = lang.items.findIndex((x) => x.kind === 'new');
    expect(lang.items.slice(0, firstNew).filter((x) => x.kind === 'review').length).toBeGreaterThanOrEqual(2);
    // no item is asked twice
    const ids = p.items.filter((x) => x.kind === 'review' || x.kind === 'new').map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('input block: natural-speed moment ≥ 45 s + one standard-band text (highest eligible label) with 1–3 questions', () => {
    const p = buildDeepPlan(input({}));
    const b = p.blocks.find((x) => x.kind === 'input')!;
    const nat = b.items.find((x) => x.kind === 'natural')!;
    expect(nat.kind === 'natural' && nat.seconds).toBeGreaterThanOrEqual(45);
    const inp = b.items.find((x) => x.kind === 'input')!;
    expect(inp.kind === 'input' && inp.text?.id).toBe('t2');
    expect(inp.kind === 'input' && inp.questions.length).toBe(3);
    expect(deepInputTokens(p)).toBeGreaterThan(0);
  });
  it('output block: written 120–200 words with self-review without an LLM; spoken 3–4 min with the ladder when allowed', () => {
    const w = buildDeepPlan(input({})).items.find((x) => x.kind === 'output')!;
    expect(w.kind === 'output' && w.mode).toBe('write');
    expect(w.kind === 'output' && w.words).toEqual([120, 200]);
    expect(w.kind === 'output' && w.feedback).toBe('self-review');
    expect(w.kind === 'output' && w.rewriteWorst).toBe(2);
    const s = buildDeepPlan(input({ canSpeak: true, llmAvailable: true })).items.find((x) => x.kind === 'output')!;
    expect(s.kind === 'output' && s.mode).toBe('speak');
    expect(s.kind === 'output' && s.speakMinutes).toEqual([3, 4]);
    expect(s.kind === 'output' && s.feedback).toBe('ladder');
  });
  it('30 min: no fluency block, input box 10 min nominal, total = budget, floor complete', () => {
    const p = buildDeepPlan(input({ minutes: 30 }));
    expect(blockKinds(p)).toEqual(['opener', 'warmup', 'input', 'language', 'output', 'close']);
    expect(deepPlanSeconds(p)).toBe(30 * 60);
    expect(Object.keys(p.floor.slots)).toHaveLength(5);
  });
  it('60 min: second input block of a different genre by default', () => {
    const p = buildDeepPlan(input({ minutes: 60 }));
    expect(blockKinds(p)).toEqual(['opener', 'warmup', 'input', 'language', 'output', 'fluency', 'close', 'secondInput']);
    const first = p.blocks.find((b) => b.kind === 'input')!.items.find((x) => x.kind === 'input')!;
    const second = p.blocks.find((b) => b.kind === 'secondInput')!.items[0]!;
    expect(first.kind === 'input' && second.kind === 'input' && first.text!.kind !== second.text!.kind).toBe(true);
    expect(deepPlanSeconds(p)).toBe(3600);
  });
  it('60 min: a 15-min second-language block carries its own complete floor; ids do not collide', () => {
    const p = buildDeepPlan(input({ minutes: 60, extension: { kind: 'secondLanguage', lang: 'xb', plan: { reviews: Array.from({ length: 40 }, (_, k) => step(`b${k}`, 'R')), newSteps: [], floor: floor(false), soundOff: false, firstOfDay: false, readingPosition: 50, rng: seededRng(9) } } }));
    const b = p.blocks.find((x) => x.kind === 'secondLanguage')!;
    expect(b.lang).toBe('xb');
    expect(Object.keys(b.plan!.floor.slots)).toHaveLength(5);
    expect(b.items.every((x) => x.id.startsWith('l2:'))).toBe(true);
    const ids = p.items.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(deepPlanSeconds(p)).toBe(3600);
  });
  it('sound off: text-first opener and text natural moment; fluency becomes a timed re-read', () => {
    const p = buildDeepPlan(input({ soundOff: true, canSpeak: true }));
    expect(p.floor.voiceFirst).toBe('text-fallback');
    expect(p.floor.naturalSource).toBe('text');
    const f = p.items.find((x) => x.kind === 'fluency')!;
    expect(f.kind === 'fluency' && f.activity).toBe('reread-timed');
    expect(p.items.find((x) => x.kind === 'output')!.kind === 'output').toBe(true);
  });
  it('empty queue and no input texts: still a complete 45-min plan (echo output, natural lines as reading)', () => {
    const p = buildDeepPlan(input({ reviews: [], newSteps: [], inputs: [] }));
    expect(Object.keys(p.floor.slots)).toHaveLength(5);
    expect(p.items.some((x) => x.kind === 'echo')).toBe(true);
    expect(deepPlanSeconds(p)).toBe(2700);
    const inp = p.items.find((x) => x.kind === 'input')!;
    expect(inp.kind === 'input' && inp.extra.length).toBeGreaterThan(0);
  });
  it('soft break prompt at 25 min', () => {
    expect(buildDeepPlan(input({})).breakPromptAtSec).toBe(1500);
  });
  it('incomplete pack (no culture) → FloorViolation', () => {
    expect(() => buildDeepPlan(input({ floor: { ...floor(), culture: [] } }))).toThrow(FloorViolation);
  });
  it('deterministic for the same seed', () => {
    const a = buildDeepPlan(input({ rng: seededRng(11) }));
    const b = buildDeepPlan(input({ rng: seededRng(11) }));
    expect(a.items.map((x) => x.id)).toEqual(b.items.map((x) => x.id));
  });
});
