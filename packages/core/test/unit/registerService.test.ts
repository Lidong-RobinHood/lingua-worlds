// ALGORITHMS §20 unit tests: gate conditions; gate opens from text-route D stability alone; audio-route D tasks never use
// a TTS clip; layer default by θ; partial register → Hard and re-queue; dated slang never produces S/W cards; dose.
import { describe, expect, it } from 'vitest';
import {
  applyRegisterDose,
  availableDRoutes,
  buildDTask,
  gradeRegisterFit,
  mayProduce,
  naturalLayerDefault,
  productionGate,
} from '../../src';
import type { ProductionGateInput, RegisterUnit } from '../../src';

const casual: RegisterUnit = { id: 'xx.var.1', kind: 'variant', register: 'casual' };
const slang: RegisterUnit = { id: 'xx.var.2', kind: 'variant', register: 'slang', freshness: 'current' };
const open: ProductionGateInput = { unit: casual, baseMastered: true, dStability: { text: 7 }, successfulRotations: 2, slang: 'off' };

describe('§20 production gate', () => {
  it('opens when every condition holds', () => {
    expect(productionGate(open)).toEqual({ open: true, blocks: [] });
  });
  it('each condition blocks on its own', () => {
    expect(productionGate({ ...open, baseMastered: false }).blocks).toEqual(['base-not-mastered']);
    expect(productionGate({ ...open, dStability: { text: 6.9 } }).blocks).toEqual(['d-stability']);
    expect(productionGate({ ...open, successfulRotations: 1 }).blocks).toEqual(['rotations']);
    expect(productionGate({ ...open, unit: slang, slang: 'recognition' }).blocks).toEqual(['slang-setting']);
    expect(productionGate({ ...open, unit: slang, slang: 'on' }).open).toBe(true);
    expect(productionGate({ ...open, unit: { ...casual, recognitionOnly: true } }).blocks).toEqual(['recognition-only']);
    expect(productionGate({ ...open, unit: { ...casual, register: 'vulgar' } }).blocks).toContain('recognition-only');
  });
  it('opens from text-route D stability alone (no recordings needed); audio route alone also opens', () => {
    expect(productionGate({ ...open, dStability: { text: 8 } }).open).toBe(true);
    expect(productionGate({ ...open, dStability: { audio: 8 } }).open).toBe(true);
    expect(productionGate({ ...open, dStability: {} }).open).toBe(false);
  });
  it('dated and volatile slang never produce S/W cards', () => {
    for (const freshness of ['dated', 'volatile'] as const) {
      const u = { ...slang, freshness };
      expect(mayProduce(u)).toBe(false);
      expect(productionGate({ ...open, unit: u, slang: 'on' }).open).toBe(false);
    }
    expect(mayProduce({ ...casual, registerFlags: ['dated'] })).toBe(false);
    expect(mayProduce(slang)).toBe(true);
  });
});

describe('§20 D routes', () => {
  it('text route always available; audio route only with a human clip', () => {
    expect(availableDRoutes(undefined)).toEqual(['text']);
    expect(availableDRoutes({ hash: 'h', engine: 'kokoro' })).toEqual(['text']);
    expect(availableDRoutes({ hash: 'h', engine: 'human' })).toEqual(['text', 'audio']);
  });
  it('audio-route D tasks never use a TTS clip', () => {
    for (const engine of ['voicevox', 'piper', 'kokoro', 'browser'] as const) {
      const t = buildDTask('c1', { hash: 'tts', engine }, true);
      expect(t.route).toBe('text');
      expect(t.cue.kind).toBe('natural-text');
    }
    const h = buildDTask('c1', { hash: 'rec', engine: 'human' }, true);
    expect(h).toEqual({ route: 'audio', facet: 'D', taskFormat: 'typedShort', cue: { kind: 'natural-audio', contextId: 'c1', clipHash: 'rec' } });
    expect(buildDTask('c1', { hash: 'rec', engine: 'human' }, false).route).toBe('text');
  });
});

describe('§20 natural layer default by displayed listening position', () => {
  it('< 20 textbook first; 20–50 natural first; > 50 natural only', () => {
    expect(naturalLayerDefault(0)).toBe('textbookFirst');
    expect(naturalLayerDefault(19.9)).toBe('textbookFirst');
    expect(naturalLayerDefault(20)).toBe('naturalFirst');
    expect(naturalLayerDefault(50)).toBe('naturalFirst');
    expect(naturalLayerDefault(50.1)).toBe('naturalOnly');
  });
});

describe('§20 grading and dose', () => {
  it('correct form + wrong register → Hard and re-queue with a situation hint', () => {
    expect(gradeRegisterFit({ correct: true, partial: 'register' })).toEqual({ rating: 2, requeue: true, hint: 'situation' });
    expect(gradeRegisterFit({ correct: true, partial: null })).toEqual({ requeue: false });
    expect(gradeRegisterFit({ correct: false, partial: 'register' })).toEqual({ requeue: false });
  });
  it('variants ≤ 15 % of new items, slang ≤ 2 per session, vulgar never new', () => {
    const lex = (i: number) => ({ unit: { id: `l${i}`, kind: 'lexeme' } as RegisterUnit });
    const v = (i: number, register: RegisterUnit['register'] = 'casual') => ({ unit: { id: `v${i}`, kind: 'variant', register } as RegisterUnit });
    const picks = [v(1), v(2), v(3), ...Array.from({ length: 17 }, (_, i) => lex(i))]; // 20 items → cap 3
    expect(applyRegisterDose(picks).length).toBe(20);
    const more = [v(1), v(2), v(3), v(4), ...Array.from({ length: 16 }, (_, i) => lex(i))];
    expect(applyRegisterDose(more).filter((p) => p.unit.kind === 'variant').length).toBe(3);
    const slangs = [v(1, 'slang'), v(2, 'slang'), v(3, 'slang'), v(4, 'vulgar'), ...Array.from({ length: 36 }, (_, i) => lex(i))];
    const out = applyRegisterDose(slangs);
    expect(out.filter((p) => p.unit.register === 'slang').length).toBe(2);
    expect(out.some((p) => p.unit.register === 'vulgar')).toBe(false);
    expect(applyRegisterDose(slangs, { slangInSession: 2 }).some((p) => p.unit.register === 'slang')).toBe(false);
  });
});
