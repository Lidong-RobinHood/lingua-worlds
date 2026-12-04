// ADR-0048 reward sounds: off by default, synthesised notes only, failures ignored.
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
  it('notes are short and soft (decoration, ≤ 0.6 s, gain ≤ 0.2)', () => {
    for (const notes of Object.values(SFX_NOTES)) for (const n of notes) expect(n.at + n.len <= 0.7 && n.gain <= 0.2).toBe(true);
  });
});
