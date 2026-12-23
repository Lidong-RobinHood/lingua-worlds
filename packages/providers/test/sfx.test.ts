// ADR-0048 / ADR-0080 reward sounds: synthesised notes only, failures ignored, never over the target-language voice.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SFX_NOTES, WebSfx, cardSting, trainNotes } from '../src';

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
  it('ADR-0083: the chest rises too, are short and soft, and play only when sounds are on', () => {
    for (const cue of ['chest'] as const) {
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

// ADR-0083 addendum (owner 17 Dec 2026, "train drives the rail"): a soft clack-clack for the drive, fading out, then a
// gentle arrival chime; deterministic, silent when off, skipped (never late) over the voice and in focus mode, and
// stopped at once by cancel() (the learner left the screen).
describe('train drive (ADR-0083 addendum)', () => {
  function stopCtx() {
    const started: number[] = [];
    const stopped: number[] = [];
    let live = 0;
    const ctx = {
      currentTime: 5,
      state: 'running',
      destination: {},
      createOscillator: () => ({ type: '', frequency: { setValueAtTime: (v: number) => started.push(v) }, connect: () => undefined, start: () => void live++, stop: (t: number) => void stopped.push(t) }),
      createGain: () => ({ gain: { setValueAtTime: () => undefined, linearRampToValueAtTime: () => undefined, exponentialRampToValueAtTime: () => undefined }, connect: () => undefined }),
    };
    return { ctx, started, stopped, live: () => live };
  }
  it('is the same for the same drive, soft and low, lasts the drive and ends with a gentle rising two-note chime', () => {
    for (const sec of [1.5, 2, 2.5]) {
      const a = trainNotes(sec);
      expect(a).toEqual(trainNotes(sec));
      const clacks = a.slice(0, -2);
      const chime = a.slice(-2);
      expect(clacks.length).toBeGreaterThanOrEqual(6);
      for (const n of a) expect(n.gain).toBeLessThanOrEqual(0.07);
      for (const n of clacks) expect(n.at).toBeLessThan(sec);
      for (const n of clacks) expect(n.len).toBeLessThanOrEqual(0.06);
      expect(Math.min(...clacks.filter((n) => n.f < 500).map((n) => n.f))).toBeGreaterThanOrEqual(100);
      expect(chime[0]!.at).toBeGreaterThanOrEqual(sec);
      expect(chime[1]!.f).toBeGreaterThan(chime[0]!.f);
      expect(Math.max(...a.map((n) => n.at + n.len))).toBeLessThan(sec + 0.7);
    }
  });
  it('fades out over the drive, and the clacks come closest together mid-way (it speeds up, then slows down)', () => {
    const low = trainNotes(2).filter((n) => n.f === 140);
    expect(low[low.length - 1]!.gain).toBeLessThan(low[0]!.gain);
    const gaps = low.slice(1).map((n, k) => n.at - low[k]!.at);
    const mid = Math.min(...gaps);
    expect(gaps[0]!).toBeGreaterThan(mid);
    expect(gaps[gaps.length - 1]!).toBeGreaterThan(mid);
  });
  it('plays when sounds are on; silent while off, without an audio context', () => {
    const f = stopCtx();
    new WebSfx(true, () => f.ctx, undefined, undefined, () => false).drive(2);
    expect(f.started).toEqual(trainNotes(2).map((n) => n.f));
    let made = 0;
    new WebSfx(false, () => (made++, stopCtx().ctx)).drive(2);
    expect(made).toBe(0);
  });
  it('skipped, never delayed, while the voice plays or in focus mode', () => {
    vi.useFakeTimers();
    const f = stopCtx();
    new WebSfx(true, () => f.ctx, { busy: () => true }, undefined, () => false).drive(2);
    new WebSfx(true, () => f.ctx, { busy: () => false }, undefined, () => true).drive(2);
    vi.advanceTimersByTime(5000);
    expect(f.started).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
    vi.useRealTimers();
  });
  it('cancel() stops the drive at once (leaving the screen); a new drive replaces the old one', () => {
    const f = stopCtx();
    const s = new WebSfx(true, () => f.ctx, undefined, undefined, () => false);
    s.drive(2);
    const n = trainNotes(2).length;
    expect(f.stopped.filter((t) => t === 5)).toHaveLength(0);
    s.cancel();
    expect(f.stopped.filter((t) => t === 5)).toHaveLength(n);
    s.cancel();
    expect(f.stopped.filter((t) => t === 5)).toHaveLength(n);
    s.drive(1.5);
    s.drive(1.5);
    expect(f.stopped.filter((t) => t === 5)).toHaveLength(n + trainNotes(1.5).length);
  });
});
