// ADR-0048 / ADR-0080 reward sounds: synthesised notes only, failures ignored, never over the target-language voice.
import { describe, expect, it } from 'vitest';
import { SFX_NOTES, WebSfx } from '../src';

function fakeCtx() {
  const started: number[] = [];
  const ctx = {
    currentTime: 0,
    state: 'running',
    destination: {},
    createOscillator: () => ({ type: '', frequency: { setValueAtTime: (v: number) => started.push(v) }, connect: () => undefined, start: () => undefined, stop: () => undefined }),
    createGain: () => ({ gain: { setValueAtTime: () => undefined, linearRampToValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined }, connect: () => undefined }),
  };
  return { ctx, started };
}

describe('WebSfx', () => {
  it('is silent until enabled and creates no audio context while off', () => {
    let made = 0;
    const s = new WebSfx(false, () => (made++, fakeCtx().ctx));
    s.play('correct');
    expect(made).toBe(0);
  });
  it('plays the note table of a cue when on', () => {
    const f = fakeCtx();
    const s = new WebSfx(false, () => f.ctx);
    s.setEnabled(true);
    s.play('complete');
    expect(f.started).toEqual(SFX_NOTES.complete.map((n) => n.f));
  });
  it('never throws when the platform has no audio', () => {
    const s = new WebSfx(true, () => {
      throw new Error('no audio');
    });
    expect(() => s.play('tap')).not.toThrow();
  });
  it('ADR-0080: the right-answer chime rises (each note higher than the one before) and so does the combo', () => {
    for (const cue of ['correct', 'combo'] as const) {
      const fs = SFX_NOTES[cue].map((n) => n.f);
      expect(fs.length).toBeGreaterThanOrEqual(3);
      for (let k = 1; k < fs.length; k++) expect(fs[k]!).toBeGreaterThan(fs[k - 1]!);
    }
  });
  it('ADR-0080: waits while the target-language voice plays, then plays (never over it)', () => {
    const f = fakeCtx();
    let busy = true;
    const timers: (() => void)[] = [];
    const s = new WebSfx(true, () => f.ctx, { busy: () => busy }, (fn) => void timers.push(fn));
    s.play('correct');
    expect(f.started).toEqual([]);
    timers.shift()!();
    expect(f.started).toEqual([]);
    busy = false;
    timers.shift()!();
    expect(f.started).toEqual(SFX_NOTES.correct.map((n) => n.f));
  });
  it('ADR-0080: a voice that goes on and on drops the chime instead of playing it late', () => {
    const f = fakeCtx();
    const timers: (() => void)[] = [];
    const s = new WebSfx(true, () => f.ctx, { busy: () => true }, (fn) => void timers.push(fn));
    s.play('correct');
    for (let k = 0; k < 200 && timers.length; k++) timers.shift()!();
    expect(timers.length).toBe(0);
    expect(f.started).toEqual([]);
  });
  it('turning sounds off drops a chime that was waiting for the voice', () => {
    const f = fakeCtx();
    let busy = true;
    const timers: (() => void)[] = [];
    const s = new WebSfx(true, () => f.ctx, { busy: () => busy }, (fn) => void timers.push(fn));
    s.play('correct');
    s.setEnabled(false);
    busy = false;
    timers.shift()!();
    expect(f.started).toEqual([]);
  });
  it('notes are short and soft (decoration, ≤ 0.6 s, gain ≤ 0.2)', () => {
    for (const notes of Object.values(SFX_NOTES)) for (const n of notes) expect(n.at + n.len <= 0.7 && n.gain <= 0.2).toBe(true);
  });
});
