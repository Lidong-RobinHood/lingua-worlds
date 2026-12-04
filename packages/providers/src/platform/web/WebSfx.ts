// UI_SPEC §8, ADR-0048: reward sounds synthesised with WebAudio oscillators (no audio files, so nothing to licence).
// Off by default; the context is created on the first played cue (always after a tap, so iOS allows it).
import type { Sfx, SfxCue } from '@lw/core';

/** One note: frequency (Hz), start offset and length (s), peak gain. Soft sine/triangle tones, never a buzzer. */
export interface SfxNote {
  f: number;
  at: number;
  len: number;
  gain: number;
  wave: 'sine' | 'triangle';
}

/** Pure note table (tested): warm and short; "not quite" is a gentle falling pair, never harsh. */
export const SFX_NOTES: Record<SfxCue, SfxNote[]> = {
  correct: [
    { f: 784, at: 0, len: 0.12, gain: 0.18, wave: 'triangle' },
    { f: 1175, at: 0.09, len: 0.2, gain: 0.16, wave: 'triangle' },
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
};

interface MiniCtx {
  currentTime: number;
  state?: string;
  resume?(): Promise<void>;
  destination: unknown;
  createOscillator(): { type: string; frequency: { setValueAtTime(v: number, t: number): void }; connect(n: unknown): unknown; start(t: number): void; stop(t: number): void };
  createGain(): { gain: { setValueAtTime(v: number, t: number): void; linearRampToValueAtTime(v: number, t: number): void; exponentialRampToValueAtTime(v: number, t: number): void }; connect(n: unknown): unknown };
}

export class WebSfx implements Sfx {
  private ctx: MiniCtx | undefined;
  constructor(
    private enabled = false,
    private readonly makeCtx: () => MiniCtx | undefined = () => {
      const C = (globalThis as { AudioContext?: new () => MiniCtx }).AudioContext;
      return C ? new C() : undefined;
    },
  ) {}

  setEnabled(on: boolean): void {
    this.enabled = on;
  }

  play(cue: SfxCue): void {
    if (!this.enabled) return;
    try {
      this.ctx ??= this.makeCtx();
      const ctx = this.ctx;
      if (!ctx) return;
      if (ctx.state === 'suspended') void ctx.resume?.().catch(() => undefined);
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
