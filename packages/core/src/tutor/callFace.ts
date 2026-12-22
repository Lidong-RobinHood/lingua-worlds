// ADR-0104 call screen: the pure part of the guide's moving face. The view (WebGL or 2D canvas) only draws what these
// functions say; no browser API, no clock (the caller passes the seconds). Layers: eyes closed, mouth slightly open, mouth open.
//   `FaceMotion.step` -> the uniforms of one frame: head turn `v`, layer weights `w` (eyes, mouth1, mouth2, 0), breathing `br`.
//   The mouth follows the real audio level when there is one, else a plausible rhythm while she speaks.
import { CALL } from '../config/defaults';
import type { ChatReport } from './chatTypes';
import type { TutorText } from './types';

export interface FaceInput {
  /** seconds since the call opened */
  t: number;
  speaking: boolean;
  /** measured audio level 0..1 while a clip plays; undefined = no measure (device voice, no AnalyserNode): a rhythm is used */
  level?: number | undefined;
  /** pointer position over the portrait, -1..1 (the head turns a little towards it) */
  drag: number;
  /** reduced motion: a still portrait */
  still: boolean;
}
export interface FaceFrame {
  v: [number, number, number];
  w: [number, number, number, number];
  br: number;
  /** the mouth level actually used (0..1), for tests and the drawing of 2D fallbacks */
  mouth: number;
}

/** A plausible speech rhythm: two slow sines multiplied, 0..0.7 (used when no level can be measured). */
export const rhythm = (t: number): number => 0.35 + 0.35 * Math.sin(t * 17) * Math.sin(t * 7.3);

/** The eyelid: 1 open, 0 shut; one blink every `CALL.blinkEverySec` seconds. */
export function lid(t: number): number {
  const b = t % CALL.blinkEverySec;
  return b < 0.09 ? 1 - b / 0.09 : b < 0.2 ? (b - 0.09) / 0.11 : 1;
}

export class FaceMotion {
  private smooth = 0;
  private nod = 0;
  private active = 0;
  /** A small nod (the learner was understood). */
  nudge(t: number): void {
    this.nod = 1;
    this.active = t;
  }
  /** Something is happening (speech, a touch): the loop keeps drawing. */
  wake(t: number): void {
    this.active = t;
  }
  /** Nothing moved for `CALL.idleAfterSec` seconds: the view may stop drawing until `wake`. */
  idle(t: number): boolean {
    return t - this.active > CALL.idleAfterSec;
  }
  step(i: FaceInput): FaceFrame {
    const { t } = i;
    if (i.speaking) this.active = t;
    if (i.still) return { v: [0, 0, 0], w: [0, 0, 0, 0], br: 0, mouth: 0 };
    const target = i.speaking ? Math.min(1, Math.max(0, i.level ?? rhythm(t))) : 0;
    this.smooth += (target - this.smooth) * CALL.mouthSmooth;
    this.nod *= CALL.nodDecay;
    const sj = this.smooth;
    const m1 = Math.max(0, 1 - Math.abs(sj - 0.42) / 0.3);
    const m2 = Math.min(1, Math.max(0, (sj - 0.5) / 0.25));
    const sp = i.speaking ? 1 : 0;
    return {
      v: [0.017 * Math.sin(t * 0.55) + 0.007 * Math.sin(t * 1.3) + i.drag * 0.03, 0.006 * Math.sin(t * 0.8) + sp * 0.004 * Math.sin(t * 3.1) + this.nod * 0.012 * Math.sin(t * 11), 0.016 * Math.sin(t * 0.42) + sp * 0.006 * Math.sin(t * 2.2)],
      w: [1 - lid(t), sj > 0.5 ? 1 : m1, m2, 0],
      br: Math.sin(t * 1.6),
      mouth: sj,
    };
  }
}

/** "0:07", "12:03": the call time under the name. */
export const callClock = (sec: number): string => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

/**
 * What the learner reads: subtitles are off at first and show on a tap; with no sound (no clip, no voice, or the platform refused to
 * play) they come on by themselves and the screen says why in one calm line. A danger line is always shown as text.
 */
export function callSubtitles(o: { sound: boolean; wanted: boolean; danger?: boolean }): { text: boolean; auto: boolean } {
  return { text: !!o.danger || !o.sound || o.wanted, auto: !o.sound };
}

/** The help climbs only while the learner is silent: she must have finished speaking, and nothing is shown while a model is thinking. */
export function helpClockRunning(o: { speaking: boolean; thinking: boolean; listening: boolean; ended: boolean }): boolean {
  return !o.speaking && !o.thinking && !o.listening && !o.ended;
}

export interface CallEnd {
  /** ids of the topics the call touched (the view looks up their titles in the pack's chat data) */
  topics: string[];
  /** up to three of her lines worth keeping (with their meaning), never more */
  keep: TutorText[];
}

const wordsOf = (s: string): number => s.trim().split(/\s+/).length;

/**
 * The short end of a call. Of the guide's glossed lines it keeps up to `CALL.keepMax`: first the ones just before the learner
 * needed help (the words to see again), then the shortest of the rest; each only once, none that is only a question mark.
 * No score, no count: nothing here is evidence and nothing changes mastery (golden rule 6).
 */
export function callEnd(report: ChatReport, topics: readonly string[] = []): CallEnd {
  const t = report.transcript;
  const seen = new Set<string>();
  const ranked: { line: TutorText; need: boolean; len: number; at: number }[] = [];
  t.forEach((e, k) => {
    if (e.speaker !== 'partner' || e.source === 'model') return;
    // only what she said in answer to the learner (not the opening), and only lines with content: no greeting, name, stock question or closing
    if (!t.slice(0, k).some((x) => x.speaker === 'learner')) return;
    const id = (e.line as { id?: string }).id ?? '';
    if (STOCK_ID.test(id)) return;
    const text = e.line.text.trim();
    if (isQuestion(text) || !hasContent(text)) return;
    if (seen.has(text) || !Object.values(e.line.gloss).some((g) => g)) return;
    seen.add(text);
    // the learner line that follows (skipping her other lines) was said with help: she was stuck on this one
    let j = k + 1;
    while (j < t.length && t[j]!.speaker === 'partner') j++;
    ranked.push({ line: e.line, need: !!t[j]?.helped, len: wordsOf(text), at: k });
  });
  ranked.sort((a, b) => Number(b.need) - Number(a.need) || a.len - b.len || a.at - b.at);
  return { topics: [...topics], keep: ranked.slice(0, CALL.keepMax).map((r) => r.line) };
}

/** Line ids that are stock: greetings, thanks, goodbyes, names, places, openers, follow-up questions, tries, care lines, thread takes. */
const STOCK_ID = /\.(general|ask|open|about|care|takes|try|tries)\./;
/** A line that is only a question (ends with a question mark and holds no sentence of its own before it). */
function isQuestion(text: string): boolean {
  if (!/[?？]\s*$/.test(text)) return false;
  return !/[.!。！]\s*\S/.test(text.replace(/[?？]\s*$/, ''));
}
/** Enough to be worth keeping: a few words, or (scripts without spaces) a few characters. */
function hasContent(text: string): boolean {
  return wordsOf(text) >= 4 || (wordsOf(text) <= 2 && text.replace(/[\s、。！？!?.,]/g, '').length >= 8);
}

/**
 * The device voice that fits the guide best (only used when no recording of the line exists): the first voice whose name holds one of the
 * pack's hints (best hint first, case-insensitive); none when no hint matches (the device default is used then).
 */
export function pickVoice(voices: readonly { id: string; label: string }[], hints: readonly string[] = []): string | undefined {
  for (const h of hints) {
    const w = h.toLowerCase();
    const v = voices.find((x) => x.label.toLowerCase().includes(w) || x.id.toLowerCase().includes(w));
    if (v) return v.id;
  }
  return undefined;
}
