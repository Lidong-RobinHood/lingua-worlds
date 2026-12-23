// ADR-0072: the listening-data QC blocks broken items before they reach a pack.
import { describe, expect, it } from 'vitest';
import { qcListen } from '../src/listen/qc.ts';

const langs = ['en', 'de'];
const contexts = new Map([['u#1', { unitIds: ['u'], gloss: { en: 'I live here.', de: 'Ich wohne hier.' } }]]);
const sceneIds = new Set(['s1']);
const ok = { contextId: 'u#1', unitId: 'u', wrong: [{ en: 'I lived here.', de: 'Ich wohnte hier.' }, { en: 'We live here.', de: 'Wir wohnen hier.' }] };
const scene = { sceneId: 's1', questions: [{ format: 'choice' as const, q: { en: 'Who?', de: 'Wer?' }, options: [{ en: 'a', de: 'a' }, { en: 'b', de: 'b' }, { en: 'c', de: 'c' }], answer: 1 }, { format: 'typed' as const, q: { en: 'What?', de: 'Was?' }, accept: { en: ['cat'], de: ['katze'] } }, { format: 'tl-choice' as const, q: '¿Qué?', options: ['x', 'y', 'z'], answer: 0 }] };
const codes = (m: unknown[], s: unknown[] = []) => qcListen({ meaning: m as never, scenes: s as never, langs, contexts, sceneIds }).map((f) => f.code);

describe('qcListen (ADR-0072)', () => {
  it('clean data passes', () => expect(codes([ok], [scene])).toEqual([]));
  it('unknown context or unit, duplicate, missing language, a near miss equal to the right meaning or to the other', () => {
    expect(codes([{ ...ok, contextId: 'x#1' }])).toEqual(['context']);
    expect(codes([{ ...ok, unitId: 'v' }])).toEqual(['unit']);
    expect(codes([ok, ok])).toEqual(['dup']);
    expect(codes([{ ...ok, wrong: [{ en: 'x' }, { en: 'y', de: 'y' }] }])).toEqual(['lang']);
    expect(codes([{ ...ok, wrong: [{ en: 'i live here.', de: 'a' }, { en: 'b', de: 'b' }] }])).toEqual(['same-as-right']);
    expect(codes([{ ...ok, wrong: [{ en: 'b', de: 'a' }, { en: 'b', de: 'b' }] }])).toEqual(['same-options']);
  });
  it('unknown scene, answer out of range, empty accept list', () => {
    expect(codes([], [{ ...scene, sceneId: 's9' }])).toEqual(['scene']);
    expect(codes([], [{ sceneId: 's1', questions: [{ ...scene.questions[0], answer: 3 }] }])).toEqual(['answer']);
    expect(codes([], [{ sceneId: 's1', questions: [{ ...scene.questions[1], accept: { en: ['cat'], de: [] } }] }])).toEqual(['accept']);
  });
  it('target-language forms (owner 16 Dec): optional, but when present non-empty strings', () => {
    expect(codes([], [{ sceneId: 's1', questions: [{ ...scene.questions[1], tl: ['gato', 'un gato'] }] }])).toEqual([]);
    expect(codes([], [{ sceneId: 's1', questions: [{ ...scene.questions[1], tl: [] }] }])).toEqual(['tl']);
    expect(codes([], [{ sceneId: 's1', questions: [{ ...scene.questions[1], tl: ['gato', ' '] }] }])).toEqual(['tl']);
  });
});
