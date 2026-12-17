// ADR-0048 / ADR-0080 reward sounds: synthesised notes only, failures ignored, never over the target-language voice.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SFX_NOTES, WebSfx, cardSting } from '../src';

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
  it('ADR-0083: the hop and the chest rise too, are short and soft, and play only when sounds are on', () => {
    for (const cue of ['hop', 'chest'] as const) {
      const fs = SFX_NOTES[cue].map((n) => n.f);
      for (let k = 1; k < fs.length; k++) expect(fs[k]!).toBeGreaterThan(fs[k - 1]!);
      expect(Math.max(...SFX_NOTES[cue].map((n) => n.at + n.len))).toBeLessThan(0.8);
      expect(Math.max(...SFX_NOTES[cue].map((n) => n.gain))).toBeLessThanOrEqual(0.17);
      let made = 0;
      new WebSfx(false, () => (made++, fakeCtx().ctx)).play(cue);
      expect(made).toBe(0);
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
  describe('a waiting cue never plays late (generation counter, fake timers)', () => {
    afterEach(() => {
      vi.useRealTimers();
    });
    it('cancel() (the session moved to a new card) drops a chime still waiting for the voice', () => {
      vi.useFakeTimers();
      const f = fakeCtx();
      let busy = true;
      const s = new WebSfx(true, () => f.ctx, { busy: () => busy });
      s.play('correct');
      vi.advanceTimersByTime(300);
      s.cancel();
      busy = false;
      vi.advanceTimersByTime(3000);
      expect(f.started).toEqual([]);
      expect(vi.getTimerCount()).toBe(0);
    });
    it('a newer play() supersedes an older waiting cue: only the newer one sounds', () => {
      vi.useFakeTimers();
      const f = fakeCtx();
      let busy = true;
      const s = new WebSfx(true, () => f.ctx, { busy: () => busy });
      s.play('correct');
      vi.advanceTimersByTime(150);
      busy = false;
      s.play('combo');
      vi.advanceTimersByTime(3000);
      expect(f.started).toEqual(SFX_NOTES.combo.map((n) => n.f));
    });
    it('waits at most ~1.5 s for the voice, then drops the cue', () => {
      vi.useFakeTimers();
      const f = fakeCtx();
      let busy = true;
      const s = new WebSfx(true, () => f.ctx, { busy: () => busy });
      s.play('correct');
      vi.advanceTimersByTime(1400);
      busy = false;
      vi.advanceTimersByTime(150); // still within the wait: plays now
      expect(f.started).toEqual(SFX_NOTES.correct.map((n) => n.f));
      f.started.length = 0;
      busy = true;
      s.play('correct');
      vi.advanceTimersByTime(1650);
      busy = false;
      vi.advanceTimersByTime(3000);
      expect(f.started).toEqual([]);
      expect(vi.getTimerCount()).toBe(0);
    });
    it('iOS: the audio context is created and resumed inside play() (the tap), even while the cue waits', () => {
      vi.useFakeTimers();
      const f = fakeCtx();
      let made = 0;
      let resumed = 0;
      const ctx = { ...f.ctx, state: 'suspended', resume: () => (resumed++, Promise.resolve()) };
      const s = new WebSfx(true, () => (made++, ctx), { busy: () => true });
      s.play('correct');
      expect(made).toBe(1);
      expect(resumed).toBe(1);
      expect(f.started).toEqual([]);
    });
  });
  it('notes are short and soft (decoration, ≤ 0.6 s, gain ≤ 0.2)', () => {
    for (const notes of Object.values(SFX_NOTES)) for (const n of notes) expect(n.at + n.len <= 0.7 && n.gain <= 0.2).toBe(true);
  });
});

// ADR-0082 (owner 17 Dec 2026, design A): a short musical sting with each new lesson card, its pitch rising with the
// lesson's progress; never over the target-language voice, never late, never in focus mode.
describe('card sting (ADR-0082)', () => {
  afterEach(() => {
    vi.useRealTimers();
  });
  it('is 2–3 soft, short notes, the same for the same step (deterministic)', () => {
    for (const [step, total] of [[1, 10], [5, 10], [9, 10], [0, 1], [3, 4]] as const) {
      const a = cardSting(step, total);
      expect(a).toEqual(cardSting(step, total));
      expect(a.length).toBeGreaterThanOrEqual(2);
      expect(a.length).toBeLessThanOrEqual(3);
      for (const n of a) expect(n.at + n.len <= 0.4 && n.gain <= 0.1).toBe(true);
      for (let k = 1; k < a.length; k++) expect(a[k]!.f).toBeGreaterThan(a[k - 1]!.f);
    }
  });
  it('rises with lesson progress: never lower on a later card, clearly higher at the end than at the start', () => {
    const total = 12;
    const first = (s: number) => cardSting(s, total)[0]!.f;
    for (let s = 1; s < total; s++) expect(first(s)).toBeGreaterThanOrEqual(first(s - 1));
    expect(first(total - 1)).toBeGreaterThan(first(1) * 1.4);
  });
  it('the last card of the lesson gets the three-note sting; steps outside the range are clamped', () => {
    expect(cardSting(9, 10)).toHaveLength(3);
    expect(cardSting(4, 10)).toHaveLength(2);
    expect(cardSting(50, 10)).toEqual(cardSting(9, 10));
    expect(cardSting(-3, 10)).toEqual(cardSting(0, 10));
    expect(cardSting(0, 0)).toHaveLength(3);
  });
  it('plays the sting of the step when sounds are on', () => {
    const f = fakeCtx();
    const s = new WebSfx(true, () => f.ctx);
    s.card(3, 8);
    expect(f.started).toEqual(cardSting(3, 8).map((n) => n.f));
  });
  it('is silent while sounds are off and creates no audio context', () => {
    let made = 0;
    const s = new WebSfx(false, () => (made++, fakeCtx().ctx));
    s.card(3, 8);
    expect(made).toBe(0);
  });
  it('never over the target-language voice: a busy voice skips the sting (no waiting, so it can never sound late)', () => {
    vi.useFakeTimers();
    const f = fakeCtx();
    let busy = true;
    const s = new WebSfx(true, () => f.ctx, { busy: () => busy });
    s.card(2, 8);
    busy = false;
    vi.advanceTimersByTime(3000);
    expect(f.started).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
  });
  it('a new card drops a right-answer chime still waiting for the voice', () => {
    vi.useFakeTimers();
    const f = fakeCtx();
    let busy = true;
    const s = new WebSfx(true, () => f.ctx, { busy: () => busy });
    s.play('correct');
    vi.advanceTimersByTime(150);
    busy = false;
    s.card(4, 8);
    vi.advanceTimersByTime(3000);
    expect(f.started).toEqual(cardSting(4, 8).map((n) => n.f));
  });
  it('focus mode: no sting (the chime is unchanged)', () => {
    const f = fakeCtx();
    const s = new WebSfx(true, () => f.ctx, { busy: () => false }, undefined, () => true);
    s.card(4, 8);
    expect(f.started).toEqual([]);
    s.play('correct');
    expect(f.started).toEqual(SFX_NOTES.correct.map((n) => n.f));
  });
});
