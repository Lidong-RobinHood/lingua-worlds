// ADR-0104 call screen: the pure face, the subtitle rule, the help clock and the short end of a call (toy data, no language).
import { describe, expect, it } from 'vitest';
import { FaceMotion, callClock, pickVoice, callEnd, callSubtitles, helpClockRunning, lid, rhythm } from '../../src/tutor';
import type { ChatEntry, ChatReport, TutorText } from '../../src/tutor';

const L = (text: string, gloss = text): TutorText => ({ text, gloss: gloss ? { en: gloss } : {} });
const base = { speaking: false, drag: 0, still: false };

describe('FaceMotion', () => {
  it('a still portrait never moves, blinks or opens its mouth', () => {
    const f = new FaceMotion();
    for (let t = 0; t < 20; t += 0.1) {
      const r = f.step({ t, speaking: true, level: 1, drag: 1, still: true });
      expect(r).toEqual({ v: [0, 0, 0], w: [0, 0, 0, 0], br: 0, mouth: 0 });
    }
  });
  it('the mouth follows a measured level and closes when she is quiet', () => {
    const f = new FaceMotion();
    let r = f.step({ ...base, t: 1, speaking: true, level: 0.9 });
    for (let k = 0; k < 30; k++) r = f.step({ ...base, t: 1 + k / 30, speaking: true, level: 0.9 });
    expect(r.mouth).toBeGreaterThan(0.85);
    expect(r.w[2]).toBe(1);
    for (let k = 0; k < 40; k++) r = f.step({ ...base, t: 3 + k / 30, speaking: false });
    expect(r.mouth).toBeLessThan(0.01);
    expect(r.w[1]).toBe(0);
    expect(r.w[2]).toBe(0);
  });
  it('without a measured level a plausible rhythm moves the mouth while she speaks', () => {
    const f = new FaceMotion();
    const seen = new Set<number>();
    for (let k = 0; k < 90; k++) seen.add(Math.round(f.step({ ...base, t: k / 30, speaking: true }).mouth * 10));
    expect(seen.size).toBeGreaterThan(3);
    for (let t = 0; t < 20; t += 0.05) expect(rhythm(t)).toBeGreaterThanOrEqual(0);
  });
  it('blinks once in a while and is open otherwise', () => {
    expect(lid(0)).toBe(1);
    expect(lid(0.09)).toBeCloseTo(0, 5);
    expect(lid(2)).toBe(1);
    expect(lid(4.3 + 0.09)).toBeCloseTo(0, 5);
  });
  it('turns the head a little towards the pointer, and is idle after a while without speech or touch', () => {
    const f = new FaceMotion();
    expect(f.step({ ...base, t: 1, drag: 1 }).v[0] - f.step({ ...base, t: 1, drag: -1 }).v[0]).toBeCloseTo(0.06, 5);
    f.wake(1);
    expect(f.idle(3)).toBe(false);
    expect(f.idle(8)).toBe(true);
    f.step({ ...base, t: 9, speaking: true });
    expect(f.idle(10)).toBe(false);
    f.nudge(20);
    expect(f.idle(21)).toBe(false);
  });
});

describe('callSubtitles', () => {
  it('are off at first, on a tap, on by themselves without sound, and always for a danger line', () => {
    expect(callSubtitles({ sound: true, wanted: false })).toEqual({ text: false, auto: false });
    expect(callSubtitles({ sound: true, wanted: true })).toEqual({ text: true, auto: false });
    expect(callSubtitles({ sound: false, wanted: false })).toEqual({ text: true, auto: true });
    expect(callSubtitles({ sound: true, wanted: false, danger: true }).text).toBe(true);
  });
});

describe('helpClockRunning', () => {
  it('runs only while the learner is silent and she is neither speaking nor thinking', () => {
    expect(helpClockRunning({ speaking: false, thinking: false, listening: false, ended: false })).toBe(true);
    for (const k of ['speaking', 'thinking', 'listening', 'ended'] as const) expect(helpClockRunning({ speaking: false, thinking: false, listening: false, ended: false, [k]: true })).toBe(false);
  });
});

it('callClock formats minutes and seconds', () => {
  expect(callClock(0)).toBe('0:00');
  expect(callClock(7.9)).toBe('0:07');
  expect(callClock(723)).toBe('12:03');
});

describe('callEnd', () => {
  const rep = (transcript: ChatEntry[]): ChatReport => ({ turns: 3, said: 2, helped: 1, transcript });
  const P = (line: TutorText, source: 'prepared' | 'model' = 'prepared'): ChatEntry => ({ speaker: 'partner', line, source });
  const Y = (t: string, helped = false): ChatEntry => ({ speaker: 'learner', line: { text: t, gloss: {} }, ...(helped ? { helped: true } : {}) });
  const Li = (text: string, gloss: string, id: string): TutorText => ({ ...L(text, gloss), id }) as TutorText;
  it('keeps at most three glossed statements of hers that answer the learner: the ones before a helped reply first, each once, never model lines, unglossed lines, questions, greetings or stock lines', () => {
    const r = rep([
      P(Li('¡Hola! Soy Carmen todos los días', 'hello', 'x.chat.general.start.1')),
      P(L('¿Cómo te llamas y de dónde eres?', 'name?')),
      Y('hola'),
      P(Li('Encantada, Pedro, qué bien conocerte hoy', 'nice', 'x.chat.general.nameKnown.1')),
      P(L('Qué bien, a mí también me gusta la música', 'me too')),
      P(L('Qué bien, a mí también me gusta la música', 'me too')),
      P(L('¿Desde cuándo te gusta la música?', 'since when')),
      Y('bien'),
      P(L('Los domingos voy al mercado con mi hermana', 'sundays')),
      Y('berlín', true),
      P(L('Es una ciudad muy grande y bonita', 'big city')),
      P(L('sin glosa pero con muchas palabras', '')),
      P(L('modelo largo largo largo largo', 'x'), 'model'),
      Y('adiós'),
      P(Li('Adiós, hasta luego amigo mío', 'bye', 'x.chat.general.bye.1')),
    ]);
    const e = callEnd(r, ['food', 'food', 'city']);
    expect(e.keep.map((l) => l.text)).toEqual(['Los domingos voy al mercado con mi hermana', 'Es una ciudad muy grande y bonita', 'Qué bien, a mí también me gusta la música']);
    expect(e.keep).toHaveLength(3);
    expect(e.topics).toEqual(['food', 'food', 'city']);
  });
  it('shows nothing when there is nothing good: only greetings, names and stock questions', () => {
    const r = rep([P(Li('¡Hola! Soy Carmen todos los días', 'hello', 'x.chat.general.start.1')), Y('hola'), P(Li('Encantada, Pedro, qué bien conocerte', 'nice', 'x.chat.general.nameKnown.1')), P(L('¿Y tú?', 'and you?')), Y('bien'), P(L('¿Dónde vives tú ahora?', 'where'))]);
    expect(callEnd(r).keep).toEqual([]);
  });
  it('an empty call keeps nothing', () => {
    expect(callEnd(rep([]))).toEqual({ topics: [], keep: [] });
  });
});

describe('pickVoice', () => {
  const v = [{ id: 'a', label: 'Voice One (male)' }, { id: 'b', label: 'Ana (Female)' }, { id: 'c', label: 'Mia' }];
  it('takes the first voice that holds the best hint, else none', () => {
    expect(pickVoice(v, ['mia', 'female'])).toBe('c');
    expect(pickVoice(v, ['nobody', 'female'])).toBe('b');
    expect(pickVoice(v, ['zzz'])).toBeUndefined();
    expect(pickVoice(v)).toBeUndefined();
  });
});
