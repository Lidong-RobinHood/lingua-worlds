// ADR-0072 (owner 10 Dec 2026): listening exercises in lessons — "pick the meaning" of a heard sentence and "answer a
// question" about a heard scene (options, a short typed answer, or the question in the target language).
import { describe, expect, it } from 'vitest';
import { checkListen, listenCard, openerQuestion, pickListening, seededRng, withListening } from '../../src';
import type { CardRow, ListenContext, ListenTask, PackListen } from '../../src';

const content: PackListen = {
  meaning: [
    { contextId: 'u1#1', unitId: 'u1', wrong: [{ en: 'I do not live in Madrid.', de: 'Ich wohne nicht in Madrid.' }, { en: 'We live in Madrid.', de: 'Wir wohnen in Madrid.' }] },
    { contextId: 'u2#1', unitId: 'u2', wrong: [{ en: 'x' }, { en: 'y' }] },
  ],
  scenes: [
    {
      sceneId: 's1',
      questions: [
        { format: 'choice', q: { en: 'What is red?' }, options: [{ en: 'the tomatoes' }, { en: 'the peppers' }, { en: 'the cat' }], answer: 0 },
        { format: 'typed', q: { en: 'Which animal sleeps?' }, accept: { en: ['cat', 'a cat', 'the cat'] }, tl: ['gato', 'un gato'] },
        { format: 'tl-choice', q: '¿Qué duerme?', options: ['un perro', 'un gato', 'un pájaro'], answer: 1 },
      ],
    },
  ],
};
const contexts = new Map<string, ListenContext>([
  ['u1#1', { text: 'Vivo en Madrid.', gloss: { en: 'I live in Madrid.', de: 'Ich wohne in Madrid.' }, audio: { clipHash: 'c1', durMs: 2000 } }],
  ['u2#1', { text: 'Dos.', gloss: { en: 'Two.' }, audio: { clipHash: 'c2', durMs: 1000 } }],
]);
const scenes = [{ id: 's1', text: 'En el huerto hay tomates rojos y un gato dormido.', gloss: { en: 'x' }, audio: { clipHash: 'a1', durMs: 6000 } }];
const base = { content, contexts, scenes, metUnits: new Set(['u1']), avoidSceneIds: [] as string[], lang: 'en' };

describe('pickListening (ADR-0072)', () => {
  it('a meaning task only for a unit the learner has met: the right gloss plus the two near misses, shuffled', () => {
    const seen = new Set<number>();
    for (let seed = 0; seed < 40; seed++) {
      const t = pickListening({ ...base, scenes: [], rng: seededRng(seed) })!;
      expect(t.kind).toBe('meaning');
      if (t.kind !== 'meaning') continue;
      expect(t.unitId).toBe('u1');
      expect(t.audio.clipHash).toBe('c1');
      expect(t.options).toHaveLength(3);
      expect(t.options[t.answer]).toBe('I live in Madrid.');
      expect(new Set(t.options)).toEqual(new Set(['I live in Madrid.', 'I do not live in Madrid.', 'We live in Madrid.']));
      seen.add(t.answer);
    }
    expect(seen.size).toBe(3);
  });
  it('the app language decides the options; an item without that language is skipped', () => {
    const t = pickListening({ ...base, scenes: [], lang: 'de', rng: seededRng(1) })!;
    expect(t.kind === 'meaning' && t.options.includes('Ich wohne in Madrid.')).toBe(true);
    expect(pickListening({ ...base, scenes: [], lang: 'zh', rng: seededRng(1) })).toBeUndefined();
  });
  it('a question task on a scene with audio that the opener did not play; all three formats occur', () => {
    const formats = new Set<string>();
    for (let seed = 0; seed < 60; seed++) {
      const t = pickListening({ ...base, metUnits: new Set(), rng: seededRng(seed) })!;
      expect(t.kind).toBe('question');
      if (t.kind === 'question') formats.add(t.format);
    }
    expect(formats).toEqual(new Set(['choice', 'typed', 'tl-choice']));
    expect(pickListening({ ...base, metUnits: new Set(), avoidSceneIds: ['s1'], rng: seededRng(1) })).toBeUndefined();
  });
  it('both kinds occur when both are possible; nothing without audio', () => {
    const kinds = new Set<string>();
    for (let seed = 0; seed < 40; seed++) kinds.add(pickListening({ ...base, rng: seededRng(seed) })!.kind);
    expect(kinds).toEqual(new Set(['meaning', 'question']));
    const silent = new Map([...contexts].map(([k, v]) => [k, { text: v.text, gloss: v.gloss }]));
    expect(pickListening({ ...base, contexts: silent, scenes: scenes.map(({ audio: _a, ...s }) => s), rng: seededRng(1) })).toBeUndefined();
  });
});

describe('checkListen', () => {
  it('choice formats: the right index; typed: any accepted answer, case/article/punctuation-insensitive, one slip forgiven', () => {
    const m = pickListening({ ...base, scenes: [], rng: seededRng(3) })!;
    expect(checkListen(m, m.kind === 'meaning' ? m.answer : 0)).toBe(true);
    expect(checkListen(m, m.kind === 'meaning' ? (m.answer + 1) % 3 : 0)).toBe(false);
    const typed = { kind: 'question', id: 'q', sceneId: 's1', text: '', audio: { clipHash: 'a1', durMs: 1 }, format: 'typed', q: 'Which animal sleeps?', qLang: 'en', accept: ['cat', 'a cat', 'the cat'] } as const;
    expect(checkListen(typed, 'The cat!')).toBe(true);
    expect(checkListen(typed, 'cta')).toBe(false); // 3 letters: too short for a slip
    expect(checkListen({ ...typed, accept: ['tomatoes'] }, 'tomatos')).toBe(true);
    expect(checkListen(typed, 'dog')).toBe(false);
  });
});

describe('typed answers in the target language (owner 16 Dec: 神戸 for "Kobe")', () => {
  it('the target-language forms count in every app language; the shown answer stays in the app language', () => {
    for (let seed = 0; seed < 40; seed++) {
      const t = openerQuestion({ content, scene: scenes[0]!, lang: 'en', rng: seededRng(seed) })!;
      if (t.kind !== 'question' || t.format !== 'typed') continue;
      expect(t.accept[0]).toBe('cat');
      expect(checkListen(t, 'gato')).toBe(true);
      expect(checkListen(t, 'Un gato.')).toBe(true);
      expect(checkListen(t, 'perro')).toBe(false);
      return;
    }
    throw new Error('no typed question drawn');
  });
});

describe('listenCard', () => {
  const card = (facet: 'R' | 'W', status = 'active'): CardRow => ({ profileId: 'p', unitId: 'u1', facet, status } as unknown as CardRow);
  it('the unit\'s R card receives the evidence, else W; never a suspended card', () => {
    expect(listenCard([card('W'), card('R')], 'u1')?.facet).toBe('R');
    expect(listenCard([card('W')], 'u1')?.facet).toBe('W');
    expect(listenCard([card('R', 'suspended')], 'u1')).toBeUndefined();
  });
});

describe('withListening (one per lesson, ADR-0072)', () => {
  type It = { kind: string; id: string; seconds: number };
  const plan: It[] = [
    { kind: 'opener', id: 'o', seconds: 10 },
    { kind: 'review', id: 'r1', seconds: 20 },
    { kind: 'review', id: 'r2', seconds: 20 },
    { kind: 'new', id: 'n1', seconds: 40 },
    { kind: 'review', id: 'r3', seconds: 20 },
    { kind: 'natural', id: 'nat', seconds: 15 },
    { kind: 'culture', id: 'c', seconds: 8 },
  ];
  const task = { kind: 'question', id: 'listen.s1.0' } as unknown as ListenTask;
  it('goes after half of the learning items, never before the opener or after the floor close', () => {
    const out = withListening(plan as never, task, 25) as unknown as It[];
    expect(out.map((x) => x.id)).toEqual(['o', 'r1', 'r2', 'listen.s1.0', 'n1', 'r3', 'nat', 'c']);
    expect(out.find((x) => x.kind === 'listen')!.seconds).toBe(25);
  });
  it('a plan without learning items gets it after the opener', () => {
    const out = withListening([plan[0]!, plan[5]!] as never, task, 25) as unknown as It[];
    expect(out.map((x) => x.kind)).toEqual(['opener', 'listen', 'natural']);
  });
});

describe('openerQuestion (ADR-0072 addendum: the opener is "listen, then answer")', () => {
  const scene = scenes[0]!;
  it('asks about the opener scene in the app language only (options or typed, never the target-language question)', () => {
    const formats = new Set<string>();
    for (let seed = 0; seed < 40; seed++) {
      const t = openerQuestion({ content, scene, lang: 'en', rng: seededRng(seed) })!;
      expect(t.kind).toBe('question');
      if (t.kind !== 'question') continue;
      expect(t.sceneId).toBe('s1');
      expect(t.audio.clipHash).toBe('a1');
      expect(t.qLang).toBe('en');
      formats.add(t.format);
      if (t.format === 'choice') expect(t.options[t.answer]).toBe('the tomatoes');
    }
    expect([...formats].sort()).toEqual(['choice', 'typed']);
  });
  it('taps only (the first lesson): always the options question', () => {
    for (let seed = 0; seed < 20; seed++) expect((openerQuestion({ content, scene, lang: 'en', tapsOnly: true, rng: seededRng(seed) }) as { format: string }).format).toBe('choice');
  });
  it('none without audio, without data for the scene, or without the app language', () => {
    expect(openerQuestion({ content, scene: { id: 's1', text: 'x' }, lang: 'en', rng: seededRng(1) })).toBeUndefined();
    expect(openerQuestion({ content, scene: { ...scene, id: 's9' }, lang: 'en', rng: seededRng(1) })).toBeUndefined();
    expect(openerQuestion({ content, scene, lang: 'zh', rng: seededRng(1) })).toBeUndefined();
  });
  it('prefer "meaning" keeps the lesson item off a second scene question when a meaning task exists', () => {
    for (let seed = 0; seed < 20; seed++) expect(pickListening({ ...base, prefer: 'meaning', rng: seededRng(seed) })!.kind).toBe('meaning');
  });
});
