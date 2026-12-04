// ADR-0055: the speech route is chosen automatically from what the device and the learner's settings offer;
// the transcript comparison only shows differences (it never grades, ADR-0034).
import { describe, expect, it } from 'vitest';
import { chooseSpeechRoute, diffTranscript, speechRouteKind } from '../../src';
import type { SpeechFacts } from '../../src';

const base: SpeechFacts = { recorder: true, usable: [], localModel: 'unsupported', browserRecogniser: false };
const local = { id: 'l', privacy: 'local' as const, needsKey: false };
const browser = { id: 'b', privacy: 'third-party' as const, needsKey: false };
const cloud = { id: 'c', privacy: 'third-party' as const, needsKey: true };

describe('chooseSpeechRoute (ADR-0055)', () => {
  it('uses the first usable recogniser of the learner’s chain and names its kind', () => {
    expect(chooseSpeechRoute({ ...base, usable: [cloud, local] })).toEqual({ kind: 'recognise', providerId: 'c', via: 'cloud' });
    expect(chooseSpeechRoute({ ...base, usable: [browser] })).toEqual({ kind: 'recognise', providerId: 'b', via: 'browser' });
    expect(chooseSpeechRoute({ ...base, usable: [local] })).toEqual({ kind: 'recognise', providerId: 'l', via: 'onDevice' });
    expect(speechRouteKind(cloud)).toBe('cloud');
  });

  it('falls back to record-and-compare when no recogniser is usable, and says what could be set up', () => {
    expect(chooseSpeechRoute(base)).toEqual({ kind: 'selfCheck', offer: [] });
    expect(chooseSpeechRoute({ ...base, localModel: 'missing' })).toEqual({ kind: 'selfCheck', offer: ['downloadModel'] });
    expect(chooseSpeechRoute({ ...base, localModel: 'missing', browserRecogniser: true })).toEqual({ kind: 'selfCheck', offer: ['browser', 'downloadModel'] });
    // a downloaded model that is not switched on is offered again, never used silently
    expect(chooseSpeechRoute({ ...base, localModel: 'ready' })).toEqual({ kind: 'selfCheck', offer: ['downloadModel'] });
  });

  it('a recogniser needs the microphone too; without one only typing is left', () => {
    expect(chooseSpeechRoute({ ...base, recorder: false, usable: [cloud, local] })).toEqual({ kind: 'none' });
    // the browser recogniser opens the microphone itself
    expect(chooseSpeechRoute({ ...base, recorder: false, usable: [cloud, browser] })).toEqual({ kind: 'recognise', providerId: 'b', via: 'browser' });
    expect(chooseSpeechRoute({ ...base, recorder: false })).toEqual({ kind: 'none' });
  });
});

describe('diffTranscript (shown gently, never a grade)', () => {
  const kinds = (xs: { text: string; same: boolean }[]) => xs.map((x) => `${x.same ? '=' : '~'}${x.text}`).join('|');

  it('marks the words that differ in what was heard and in the model line', () => {
    const d = diffTranscript('Tengo una reserva para dos noches.', 'tengo una reserva por dos noches');
    expect(d.matches).toBe(false);
    expect(kinds(d.heard)).toBe('=tengo una reserva|~por|=dos noches');
    expect(kinds(d.expected)).toBe('=Tengo una reserva|~para|=dos noches.');
  });

  it('ignores case, punctuation and spacing differences', () => {
    const d = diffTranscript('Bonjour, ça va ?', 'bonjour ça va');
    expect(d.matches).toBe(true);
    expect(d.heard.every((p) => p.same)).toBe(true);
  });

  it('compares character by character when the text has no spaces', () => {
    const d = diffTranscript('駅前の商店街は、にぎわってます。', '駅前の商店がいはにぎわってます');
    expect(d.matches).toBe(false);
    expect(kinds(d.heard)).toBe('=駅前の商店|~がい|=はにぎわってます');
    expect(kinds(d.expected)).toBe('=駅前の商店|~街|=は、にぎわってます。');
  });

  it('uses the pack normaliser when one is given', () => {
    const d = diffTranscript('Él está aquí', 'el esta aqui', (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase());
    expect(d.matches).toBe(true);
  });

  it('handles empty input', () => {
    expect(diffTranscript('Hola', '').matches).toBe(false);
    expect(diffTranscript('Hola', '').heard).toEqual([]);
    expect(kinds(diffTranscript('Hola', '').expected)).toBe('~Hola');
    expect(diffTranscript('', '').matches).toBe(false);
  });
});
