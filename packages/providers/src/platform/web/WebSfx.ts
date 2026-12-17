// UI_SPEC §8, ADR-0048, ADR-0080, ADR-0083: reward sounds synthesised with WebAudio oscillators (no audio files, so nothing to
// licence). On by default since ADR-0080 (owner 16 Dec 2026; the Settings switch turns them off). The audio context is
// created and resumed synchronously inside play() (called from the learner's tap, so iOS unlocks it); only the notes
// wait. A cue never plays over the target-language voice: it waits until the voice has finished, and is dropped if the
// voice is still going after ~1.5 s, when a newer cue is played, or when cancel() is called (the session moved on).
// ADR-0082 (owner 17 Dec 2026, design A): each new lesson card has a short sting (2–3 notes) whose pitch rises with the
// lesson's progress. It never waits for the voice: a voice that is playing skips it, so it can never sound late.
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
  // ADR-0083: a surprise chest opens — a bright rising sparkle (C6 – E6 – G6 – C7 – E7)
  chest: [
    { f: 1047, at: 0, len: 0.1, gain: 0.12, wave: 'triangle' },
    { f: 1319, at: 0.07, len: 0.1, gain: 0.12, wave: 'triangle' },
    { f: 1568, at: 0.14, len: 0.1, gain: 0.13, wave: 'triangle' },
    { f: 2093, at: 0.21, len: 0.16, gain: 0.12, wave: 'sine' },
    { f: 2637, at: 0.3, len: 0.36, gain: 0.1, wave: 'sine' },
  ],
};

/** C-major pentatonic from C5 up two octaves: the sting climbs it as the lesson goes on (always consonant). */
const STING_SCALE = [523.25, 587.33, 659.26, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98] as const;
/** How many scale steps the sting climbs from the first card to the last. */
const STING_CLIMB = 6;

/**
 * ADR-0082: the sting of lesson card `step` (0-based) of `total` — pure and deterministic. Two notes a third apart
 * (scale steps k and k + 2), k rising with progress; the last card gets a three-note run. Softer than the chime.
 */
export function cardSting(step: number, total: number): SfxNote[] {
  const last = total <= 1 || step >= total - 1;
  const p = total <= 1 ? 1 : Math.min(1, Math.max(0, step / (total - 1)));
  const k = Math.round(p * STING_CLIMB);
  const f = (j: number) => STING_SCALE[Math.min(k + j, STING_SCALE.length - 1)]!;
  if (last)
    return [
      { f: f(0), at: 0, len: 0.08, gain: 0.07, wave: 'triangle' },
      { f: f(1), at: 0.06, len: 0.08, gain: 0.07, wave: 'triangle' },
      { f: f(2), at: 0.12, len: 0.2, gain: 0.07, wave: 'sine' },
    ];
  return [
    { f: f(0), at: 0, len: 0.09, gain: 0.06, wave: 'triangle' },
    { f: f(2), at: 0.07, len: 0.2, gain: 0.06, wave: 'sine' },
  ];
}

/**
 * ADR-0083 addendum (owner 17 Dec 2026, "train drives the rail"): the night train's drive of `seconds` — pure and
 * deterministic. Rail joints are evenly spaced along the way; the train passes them on the drive's ease-in-out
 * (the CSS `cubic-bezier(0.37, 0, 0.63, 1)` ≈ a sine ease), so the clack-clack is slow at the start, quick in the
 * middle and slow again on arrival. Each joint is a soft low "clack-clack" (two short low tones with a tiny click on
 * top); the clacks fade out over the drive; then a gentle two-note arrival chime (no whistle). Quieter than the chime.
 */
export function trainNotes(seconds: number): SfxNote[] {
  const dur = Math.max(0.5, Math.min(3, seconds));
  const joints = Math.max(3, Math.round(dur * 2.4));
  const out: SfxNote[] = [];
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  const clack = (at: number, f: number, gain: number) => {
    out.push({ f, at: r3(at), len: 0.06, gain: r3(gain), wave: 'triangle' });
    out.push({ f: 1100, at: r3(at), len: 0.02, gain: r3(gain * 0.3), wave: 'sine' });
  };
  for (let k = 1; k <= joints; k++) {
    const share = (k - 0.5) / joints; // the joint's place along the way
    const t = (dur * Math.acos(1 - 2 * share)) / Math.PI; // when the eased drive reaches it
    const gain = 0.07 * (1 - 0.6 * (t / dur));
    clack(t, 140, gain);
    if (t + 0.085 < dur) clack(t + 0.085, 118, gain * 0.85);
  }
  out.push({ f: 659.26, at: r3(dur + 0.05), len: 0.25, gain: 0.06, wave: 'sine' });
  out.push({ f: 880, at: r3(dur + 0.17), len: 0.4, gain: 0.055, wave: 'sine' });
  return out;
}

/** Focus mode (UI_SPEC §8) is a root attribute; decoration like the card sting stays off there. */
const rootFocusOn = (): boolean => (globalThis as { document?: { documentElement?: { getAttribute(n: string): string | null } } }).document?.documentElement?.getAttribute('data-focus') === 'on';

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
  /** The drive's tones already handed to the audio context: cancel() stops them (the learner left the screen). */
  private driving: { stop(t: number): void }[] = [];
  constructor(
    private enabled = false,
    private readonly makeCtx: () => MiniCtx | undefined = () => {
      const C = (globalThis as { AudioContext?: new () => MiniCtx }).AudioContext;
      return C ? new C() : undefined;
    },
    private readonly voice: VoiceGate = { busy: () => false },
    private readonly later: (fn: () => void, ms: number) => void = (fn, ms) => void setTimeout(fn, ms),
    /** ADR-0082: true while decoration should stay quiet (focus mode); the card sting is skipped then */
    private readonly quiet: () => boolean = rootFocusOn,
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
    this.stopDrive();
  }

  drive(seconds: number): void {
    this.stopDrive();
    if (!this.enabled) return;
    let skip = false;
    try {
      skip = this.quiet() || this.voice.busy();
    } catch {
      skip = true;
    }
    if (skip) return;
    this.wake();
    this.driving = this.notes(trainNotes(seconds));
  }

  private stopDrive(): void {
    const list = this.driving;
    this.driving = [];
    if (!list.length) return;
    const now = this.ctx?.currentTime ?? 0;
    for (const o of list) {
      try {
        o.stop(now);
      } catch {
        // already stopped
      }
    }
  }

  card(step: number, total: number): void {
    this.gen++; // a new card: a chime still waiting for the voice is dropped
    if (!this.enabled) return;
    let skip = false;
    try {
      skip = this.quiet() || this.voice.busy();
    } catch {
      skip = true;
    }
    if (skip) return;
    this.wake();
    this.notes(cardSting(step, total));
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
    if (!busy) {
      this.notes(SFX_NOTES[cue]);
      return;
    }
    if (tries < WAIT_TRIES) this.later(() => this.afterVoice(cue, tries + 1, gen), WAIT_MS);
  }

  private notes(list: readonly SfxNote[]): { stop(t: number): void }[] {
    const started: { stop(t: number): void }[] = [];
    try {
      const ctx = this.ctx;
      if (!ctx) return started;
      const t0 = ctx.currentTime + 0.01;
      for (const n of list) {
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
        started.push(osc);
      }
    } catch {
      // sound is decoration: a refused or missing audio context is ignored
    }
    return started;
  }
}
