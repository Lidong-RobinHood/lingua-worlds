// UI_SPEC §8, ADR-0048, ADR-0080, ADR-0083: reward sounds synthesised with WebAudio oscillators (no audio files, so nothing to
// licence). On by default since ADR-0080 (owner 16 Dec 2026; the Settings switch turns them off). The audio context is
// created and resumed synchronously inside play() (called from the learner's tap, so iOS unlocks it); only the notes
// wait. A cue never plays over the target-language voice: it waits until the voice has finished, and is dropped if the
// voice is still going after ~1.5 s, when a newer cue is played, or when cancel() is called (the session moved on).
import type { Sfx, SfxCue } from '@lw/core';
import { peekSharedAudio } from './sharedAudio';

/** One note: frequency (Hz), start offset and length (s), peak gain. Soft sine/triangle tones, never a buzzer. */
export interface SfxNote {
  f: number;
  at: number;
  len: number;
  gain: number;
  wave: 'sine' | 'triangle';
}

/** Pure note table (tested): warm and short; "not quite" is a gentle falling pair, never harsh (and unused on a miss).
 * ADR-0080: a right answer is a quick rising chime (G5 – B5 – D6 – G6), the combo a brighter rising run. */
export const SFX_NOTES: Record<SfxCue, SfxNote[]> = {
  correct: [
    { f: 784, at: 0, len: 0.1, gain: 0.16, wave: 'triangle' },
    { f: 988, at: 0.06, len: 0.1, gain: 0.16, wave: 'triangle' },
    { f: 1175, at: 0.12, len: 0.12, gain: 0.17, wave: 'triangle' },
    { f: 1568, at: 0.18, len: 0.26, gain: 0.15, wave: 'sine' },
  ],
  combo: [
    { f: 1047, at: 0, len: 0.09, gain: 0.14, wave: 'triangle' },
    { f: 1319, at: 0.05, len: 0.09, gain: 0.14, wave: 'triangle' },
    { f: 1568, at: 0.1, len: 0.09, gain: 0.15, wave: 'triangle' },
    { f: 2093, at: 0.15, len: 0.3, gain: 0.14, wave: 'sine' },
  ],
  notQuite: [
    { f: 392, at: 0, len: 0.16, gain: 0.12, wave: 'sine' },
    { f: 330, at: 0.13, len: 0.22, gain: 0.1, wave: 'sine' },
  ],
  complete: [
    { f: 523, at: 0, len: 0.14, gain: 0.15, wave: 'triangle' },
    { f: 659, at: 0.11, len: 0.14, gain: 0.15, wave: 'triangle' },
    { f: 784, at: 0.22, len: 0.14, gain: 0.15, wave: 'triangle' },
    { f: 1047, at: 0.33, len: 0.35, gain: 0.16, wave: 'triangle' },
  ],
  tap: [{ f: 660, at: 0, len: 0.04, gain: 0.06, wave: 'sine' }],
  // ADR-0083: the token hops to its next place on the rail — a short soft up-step (D5 → A5)
  hop: [
    { f: 587, at: 0, len: 0.08, gain: 0.12, wave: 'sine' },
    { f: 880, at: 0.09, len: 0.16, gain: 0.13, wave: 'triangle' },
  ],
  // ADR-0083: a surprise chest opens — a bright rising sparkle (C6 – E6 – G6 – C7 – E7)
  chest: [
    { f: 1047, at: 0, len: 0.1, gain: 0.12, wave: 'triangle' },
    { f: 1319, at: 0.07, len: 0.1, gain: 0.12, wave: 'triangle' },
    { f: 1568, at: 0.14, len: 0.1, gain: 0.13, wave: 'triangle' },
    { f: 2093, at: 0.21, len: 0.16, gain: 0.12, wave: 'sine' },
    { f: 2637, at: 0.3, len: 0.36, gain: 0.1, wave: 'sine' },
  ],
};

interface MiniCtx {
  currentTime: number;
  state?: string;
  resume?(): Promise<void>;
  destination: unknown;
  createOscillator(): { type: string; frequency: { setValueAtTime(v: number, t: number): void }; connect(n: unknown): unknown; start(t: number): void; stop(t: number): void };
  createGain(): { gain: { setValueAtTime(v: number, t: number): void; linearRampToValueAtTime(v: number, t: number): void; exponentialRampToValueAtTime(v: number, t: number): void }; connect(n: unknown): unknown };
}

/** Is the target-language voice (a clip on the shared element, or the device voice) playing right now? */
export interface VoiceGate {
  busy(): boolean;
}

/** The app's voices: the one shared <audio> element (clips, episodes) and the device speech synthesiser. */
export function sharedVoiceGate(): VoiceGate {
  return {
    busy() {
      const el = peekSharedAudio();
      if (el && !el.paused && !el.ended) return true;
      const synth = (globalThis as { speechSynthesis?: { speaking?: boolean } }).speechSynthesis;
      return !!synth?.speaking;
    },
  };
}

/** How often (ms) and how many times a waiting cue looks again before it is dropped (~1.5 s). */
const WAIT_MS = 150;
const WAIT_TRIES = 10;

export class WebSfx implements Sfx {
  private ctx: MiniCtx | undefined;
  /** Bumped by every play() and cancel(): a waiting cue from an older generation is dropped. */
  private gen = 0;
  constructor(
    private enabled = false,
    private readonly makeCtx: () => MiniCtx | undefined = () => {
      const C = (globalThis as { AudioContext?: new () => MiniCtx }).AudioContext;
      return C ? new C() : undefined;
    },
    private readonly voice: VoiceGate = { busy: () => false },
    private readonly later: (fn: () => void, ms: number) => void = (fn, ms) => void setTimeout(fn, ms),
  ) {}

  setEnabled(on: boolean): void {
    this.enabled = on;
  }

  play(cue: SfxCue): void {
    const gen = ++this.gen;
    if (!this.enabled) return;
    this.wake();
    this.afterVoice(cue, 0, gen);
  }

  cancel(): void {
    this.gen++;
  }

  /** Creates / resumes the audio context now, inside the caller's tap (iOS only unlocks audio there). */
  private wake(): void {
    try {
      this.ctx ??= this.makeCtx();
      if (this.ctx?.state === 'suspended') void this.ctx.resume?.().catch(() => undefined);
    } catch {
      // sound is decoration: a refused or missing audio context is ignored
    }
  }

  private afterVoice(cue: SfxCue, tries: number, gen: number): void {
    if (!this.enabled || gen !== this.gen) return;
    let busy = false;
    try {
      busy = this.voice.busy();
    } catch {
      busy = false;
    }
    if (!busy) return this.sound(cue);
    if (tries < WAIT_TRIES) this.later(() => this.afterVoice(cue, tries + 1, gen), WAIT_MS);
  }

  private sound(cue: SfxCue): void {
    try {
      const ctx = this.ctx;
      if (!ctx) return;
      const t0 = ctx.currentTime + 0.01;
      for (const n of SFX_NOTES[cue]) {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = n.wave;
        osc.frequency.setValueAtTime(n.f, t0 + n.at);
        g.gain.setValueAtTime(0.0001, t0 + n.at);
        g.gain.linearRampToValueAtTime(n.gain, t0 + n.at + 0.015);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + n.at + n.len);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t0 + n.at);
        osc.stop(t0 + n.at + n.len + 0.02);
      }
    } catch {
      // sound is decoration: a refused or missing audio context is ignored
    }
  }
}
