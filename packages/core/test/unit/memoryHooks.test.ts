// ADR-0053 memory hooks and session themes (LANGUAGE_PACK_SPEC §3.17c; ALGORITHMS §9.7, §14).
import { describe, expect, it } from 'vitest';
import { MEMORY_HOOKS_SHOWN, buildScreenPlan, hookMoment, hooksFor, mnemonicSuggestions, poolFromHooks, seededRng, themeOfDay } from '../../src';
import type { FloorContent, PackHook, RecallTask, ScreenPlanInput, SessionStep, SessionTheme } from '../../src';

const hook = (n: number, over: Partial<PackHook> = {}): PackHook => ({ id: `u1#h${n}`, unitId: 'u1', kind: 'mnemonic', text: { en: `hook ${n}`, de: `Haken ${n}` }, review: 'unreviewed', ...over });

describe('hooksFor (pack memory hooks)', () => {
  const hooks = [hook(1), hook(2, { kind: 'media' }), hook(3, { kind: 'scene' }), hook(4, { unitId: 'u2' }), hook(5, { text: { zh: '钩子' } })];
  it('returns at most MEMORY_HOOKS_SHOWN hooks of the unit, in pack order, in the first support language that has a text', () => {
    const got = hooksFor(hooks, 'u1', ['de', 'en']);
    expect(got).toHaveLength(MEMORY_HOOKS_SHOWN);
    expect(got.map((h) => h.id)).toEqual(['u1#h1', 'u1#h2']);
    expect(got[0]).toMatchObject({ kind: 'mnemonic', text: 'Haken 1', lang: 'de', unreviewed: true });
  });
  it('skips hooks without a text in any support language (never another language as a silent fallback)', () => {
    expect(hooksFor(hooks, 'u1', ['zh']).map((h) => h.id)).toEqual(['u1#h5']);
    expect(hooksFor(hooks, 'u1', ['fr'])).toEqual([]);
  });
  it('returns nothing for a unit without hooks or a pack without the capability', () => {
    expect(hooksFor(hooks, 'nope', ['en'])).toEqual([]);
    expect(hooksFor(undefined, 'u1', ['en'])).toEqual([]);
  });
  it('carries the TL anchor, the named work and the "not re-checked" mark through', () => {
    const [h] = hooksFor([hook(1, { kind: 'media', tl: 'casa', work: { title: 'T', medium: 'film', year: 1999 }, factCheck: 'not-rechecked' })], 'u1', ['en']);
    expect(h).toMatchObject({ tl: 'casa', work: { title: 'T', medium: 'film', year: 1999 }, notRechecked: true });
  });
});

describe('hookMoment (honest mastery: never before a recall answer)', () => {
  it('shows hooks on the new-item card, after a miss or an "almost", and in the Library — never while a recall is open', () => {
    expect(hookMoment({ phase: 'intro' })).toBe(true);
    expect(hookMoment({ phase: 'feedback', correct: false, partial: null })).toBe(true);
    expect(hookMoment({ phase: 'feedback', correct: true, partial: 'accent' })).toBe(true);
    expect(hookMoment({ phase: 'feedback', correct: true, partial: null })).toBe(false);
    expect(hookMoment({ phase: 'library' })).toBe(true);
    for (const phase of ['ask', 'pretest', 'notice', 'cleanrun'] as const) expect(hookMoment({ phase })).toBe(false);
  });
});

describe('poolFromHooks (§14 rescue suggestions)', () => {
  it('offers mnemonics as keyword hooks and scenes as image hooks; other kinds are not suggestions', () => {
    const pool = poolFromHooks([hook(1), hook(2, { kind: 'media' }), hook(3, { kind: 'scene' }), hook(4, { kind: 'contrast' })]);
    expect(pool.map((p) => p.type)).toEqual(['keyword', 'image']);
    expect(pool.every((p) => p.status === 'suggested')).toBe(true);
    expect(mnemonicSuggestions(pool, 'u1', ['en']).map((s) => s.text)).toEqual(['hook 1', 'hook 3']);
  });
});

const theme = (n: number, over: Partial<SessionTheme> = {}): SessionTheme => ({ id: `t${n}`, title: { text: `T${n}`, gloss: { en: `t${n}` } }, sceneId: 's2', cultureId: 'c2', thread: { en: 'thread' }, output: { en: 'say it' }, review: 'unreviewed', ...over });

describe('themeOfDay', () => {
  const themes = [theme(1), theme(2), theme(3)];
  it('is stable within a local day and moves on the next day', () => {
    expect(themeOfDay(themes, '2026-12-04')).toBe(themeOfDay(themes, '2026-12-04'));
    expect(themeOfDay(themes, '2026-12-05')!.id).not.toBe(themeOfDay(themes, '2026-12-04')!.id);
  });
  it('visits every theme once per cycle, also across a month end', () => {
    const seen = new Set(['2026-12-30', '2026-12-31', '2027-01-01'].map((d) => themeOfDay(themes, d)!.id));
    expect(seen.size).toBe(3);
  });
  it('returns undefined without themes', () => {
    expect(themeOfDay([], '2026-12-04')).toBeUndefined();
    expect(themeOfDay(undefined, '2026-12-04')).toBeUndefined();
  });
});

const task = (id: string, facet: 'W' | 'R'): RecallTask => ({ unitId: id, facet, contextId: `${id}#1`, taskType: facet === 'W' ? 'seed-cloze' : 'seed-meaning', text: 'Abc def ghi.', cue: '', cueLang: 'en', situation: '', expected: ['x'], checkWith: facet === 'W' ? 'pack' : 'gloss', unreviewed: true });
const step = (id: string, facet: 'W' | 'R'): SessionStep => ({ task: task(id, facet) });
const floor = (): FloorContent => ({
  scenes: [
    { id: 's1', text: 'Scene one is here.', gloss: { en: 'x' }, audio: { clipHash: 'a1', durMs: 4000 } },
    { id: 's2', text: 'Scene two is here too.', gloss: { en: 'x' }, audio: { clipHash: 'a2', durMs: 4500 } },
    { id: 's3', text: 'Scene three is a long one, far too long for a later opener.', gloss: { en: 'x' }, audio: { clipHash: 'a3', durMs: 9000 } },
    { id: 's4', text: 'Scene four.', gloss: { en: 'x' }, audio: { clipHash: 'a4', durMs: 4000 } },
  ],
  natural: [{ id: 'n1', kind: 'passage', text: Array.from({ length: 160 }, (_, i) => `w${i}`).join(' '), gloss: {}, coverageAt: 10, audio: { clipHash: 'b1', durMs: 50000 } }],
  culture: [
    { id: 'c1', kind: 'proverb', text: 'Little by little.', gloss: { en: 'x' } },
    { id: 'c2', kind: 'capsule', text: 'Markets open early.', gloss: { en: 'x' } },
    { id: 'c3', kind: 'proverb', text: 'Better late.', gloss: { en: 'x' } },
  ],
});
const input = (over: Partial<ScreenPlanInput>): ScreenPlanInput => ({ minutes: 5, reviews: [], newSteps: [], floor: floor(), soundOff: false, firstOfDay: false, readingPosition: 50, rng: seededRng(1), ...over });
const SLOTS = ['voiceFirst', 'scene', 'natural', 'culture', 'output'] as const;

describe('buildScreenPlan with a session theme (§9.7)', () => {
  it('opens with the theme scene, takes the theme culture touch and reports the theme, for any seed', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const p = buildScreenPlan(input({ theme: theme(1), reviews: ['a', 'b', 'c'].map((x) => step(x, 'W')), rng: seededRng(seed) }));
      const open = p.items[0]!;
      expect(open.kind === 'opener' && open.scenes[0]!.id).toBe('s2');
      const cul = p.items.find((x) => x.kind === 'culture')!;
      expect(cul.kind === 'culture' && cul.item.id).toBe('c2');
      expect(p.theme).toEqual({ id: 't1', scene: true, culture: true });
      for (const s of SLOTS) expect(p.floor.slots[s]).toBeDefined();
    }
  });
  it('first session of the day: the theme scene leads and the opener still fills 10–20 s', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const p = buildScreenPlan(input({ theme: theme(1), firstOfDay: true, reviews: [step('a', 'W')], rng: seededRng(seed) }));
      const open = p.items[0]!;
      if (open.kind !== 'opener') throw new Error('no opener');
      expect(open.scenes[0]!.id).toBe('s2');
      expect(open.seconds).toBeGreaterThanOrEqual(10);
      expect(open.seconds).toBeLessThanOrEqual(20);
    }
  });
  it('a later opener stays ≤ 5 s: a theme scene that is too long is not forced in (theme reported as not applied to the scene)', () => {
    const p = buildScreenPlan(input({ theme: theme(1, { sceneId: 's3' }), reviews: [step('a', 'W')] }));
    const open = p.items[0]!;
    expect(open.kind === 'opener' && open.seconds).toBeLessThanOrEqual(5);
    expect(p.theme).toEqual({ id: 't1', scene: false, culture: true });
  });
  it('ids the pack does not have fall back to the normal picks; the floor still holds', () => {
    const p = buildScreenPlan(input({ theme: theme(1, { sceneId: 'gone', cultureId: 'gone' }), reviews: [step('a', 'W')] }));
    expect(p.theme).toEqual({ id: 't1', scene: false, culture: false });
    for (const s of SLOTS) expect(p.floor.slots[s]).toBeDefined();
  });
  it('the echo output of a themed plan copies the theme scene line and carries the playful prompt (still verified, no evidence)', () => {
    const p = buildScreenPlan(input({ theme: theme(1), reviews: ['a', 'b'].map((x) => step(x, 'R')) }));
    const echo = p.items.find((x) => x.kind === 'echo')!;
    expect(echo.kind === 'echo' && echo.line.id).toBe('s2');
    expect(echo.kind === 'echo' && echo.prompt).toEqual({ en: 'say it' });
    expect(p.floor.output).toBe('verified');
  });
  it('a production item in the queue stays the output: the theme never replaces a graded recall', () => {
    const p = buildScreenPlan(input({ theme: theme(1), reviews: ['a', 'b'].map((x) => step(x, 'W')) }));
    expect(p.items.some((x) => x.kind === 'echo')).toBe(false);
    expect(p.floor.slots.output!.startsWith('r:')).toBe(true);
  });
  it('sound off: the theme scene is the text-first opener', () => {
    const p = buildScreenPlan(input({ theme: theme(1), soundOff: true, reviews: [step('a', 'W')] }));
    const open = p.items[0]!;
    expect(open.kind === 'opener' && open.textFirst && open.scenes[0]!.id).toBe('s2');
  });
  it('without a theme the plan has no theme report and is deterministic for a seed', () => {
    const a = buildScreenPlan(input({ reviews: [step('a', 'W')], rng: seededRng(7) }));
    const b = buildScreenPlan(input({ reviews: [step('a', 'W')], rng: seededRng(7) }));
    expect(a).toEqual(b);
    expect(a.theme).toBeUndefined();
  });
});
