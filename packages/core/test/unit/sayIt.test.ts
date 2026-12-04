// ADR-0055 addendum: the optional "Say it" moment of a screen session — where it is offered and on which line.
import { describe, expect, it } from 'vitest';
import { SAY_IT, sayItOffer } from '../../src';
import type { DeepItem, FloorNatural, FloorScene, PlanItem } from '../../src';

const scene = (id: string, durMs?: number): FloorScene => ({ id, text: `scene ${id}`, gloss: { en: 'g' }, ...(durMs ? { audio: { clipHash: `h-${id}`, durMs } } : {}) });
const nat = (id: string, durMs: number | undefined, text = 'a short line'): FloorNatural => ({ id, kind: 'line', text, gloss: {}, coverageAt: 0, ...(durMs ? { audio: { clipHash: `h-${id}`, durMs } } : {}) });
const opener = (scenes: FloorScene[]): PlanItem => ({ kind: 'opener', id: 'o', scenes, textFirst: false, seconds: 5 });
const natural = (items: FloorNatural[]): PlanItem => ({ kind: 'natural', id: 'n', items, textFirst: false, seconds: 10, tokens: 0 });
const culture: PlanItem = { kind: 'culture', id: 'c', item: { id: 'c1', kind: 'proverb', text: 'x', gloss: {} }, seconds: 5 };
const on = { context: 'home', soundOff: false, microphone: true } as const;

describe('sayItOffer', () => {
  const items = [opener([scene('s1', 3000)]), natural([nat('n1', 4000)]), culture];
  it('offers the natural-speed line the learner just heard, on its own screen', () => {
    expect(sayItOffer({ ...on, items })).toEqual({ at: 1, line: { id: 'n1', text: 'a short line', clipHash: 'h-n1' } });
    expect(sayItOffer({ ...on, context: 'desk', items })?.at).toBe(1);
  });
  it('a line that is too long to repeat is skipped: the next short one, else the opening scene line', () => {
    const long = nat('n0', SAY_IT.maxMs + 1);
    expect(sayItOffer({ ...on, items: [opener([scene('s1', 3000)]), natural([long, nat('n1', 4000)])] })?.line.id).toBe('n1');
    expect(sayItOffer({ ...on, items: [opener([scene('s1', 3000)]), natural([long])] })).toEqual({ at: 0, line: { id: 's1', text: 'scene s1', clipHash: 'h-s1' } });
    const wordy = nat('n2', 4000, Array.from({ length: SAY_IT.maxTokens + 1 }, () => 'w').join(' '));
    expect(sayItOffer({ ...on, items: [natural([wordy])] })).toBeUndefined();
  });
  it('needs a model clip: lines without audio are never offered', () => {
    expect(sayItOffer({ ...on, items: [opener([scene('s1')]), natural([nat('n1', undefined)])] })).toBeUndefined();
  });
  it('a clip the device does not have is not a model: the next line that can be played', () => {
    expect(sayItOffer({ ...on, items, playable: (h) => h !== 'h-n1' })?.line.id).toBe('s1');
    expect(sayItOffer({ ...on, items, playable: () => false })).toBeUndefined();
  });
  it('at most one offer per session', () => {
    const twice = [...items, natural([nat('n9', 2000)])];
    expect(sayItOffer({ ...on, items: twice })?.at).toBe(1);
  });
  it('never with sound off, without a microphone, or where speaking aloud does not fit (transit, audio contexts, car)', () => {
    expect(sayItOffer({ ...on, soundOff: true, items })).toBeUndefined();
    expect(sayItOffer({ ...on, microphone: false, items })).toBeUndefined();
    for (const context of ['transit-screen', 'transit-audio', 'walk', 'gym', 'car'] as const) expect(sayItOffer({ ...on, context, items })).toBeUndefined();
  });
  it('ignores review and deep-only items', () => {
    const capture: DeepItem = { kind: 'capture', id: 'x', seconds: 1 };
    expect(sayItOffer({ ...on, items: [culture, capture] })).toBeUndefined();
  });
});
