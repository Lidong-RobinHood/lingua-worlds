// ADR-0055 addendum: the optional "Say it" moment of a screen session (listen, speak, compare — shadowing style).
// Pure. It is an offer on a line the learner has just heard, never a plan item: it takes no planned time, is not an
// immersion-floor slot (the screen OUTPUT slot stays a checked, typed production; ALGORITHMS §9.1), writes no
// evidence and never touches FSRS, mastery or the spoken track (ADR-0034: recognition never judges pronunciation).
import { SAY_IT } from '../config/defaults';
import type { PickerContext } from '../model/enums';
import { countTokens, type FloorAudio } from './SessionBuilder';

export { SAY_IT };

export interface SayItLine {
  id: string;
  text: string;
  /** the model clip (always present: without a model there is nothing to compare with). */
  clipHash: string;
}

export interface SayItOffer {
  /** index of the plan item whose screen carries the offer. */
  at: number;
  line: SayItLine;
}

/** §9.2: screen contexts where speaking aloud fits (not transit: "no speaking aloud"; audio contexts have no screen task). */
const SPEAK_ALOUD: ReadonlySet<PickerContext> = new Set<PickerContext>(['home', 'desk']);

interface Line {
  id: string;
  text: string;
  audio?: FloorAudio;
}
type Item = { kind: string; items?: readonly Line[]; scenes?: readonly Line[] };

const fits = (l: Line): l is Line & { audio: FloorAudio } => !!l.audio && l.audio.durMs <= SAY_IT.maxMs && countTokens(l.text) <= SAY_IT.maxTokens;

/**
 * At most one offer per session: the first natural-speed line that is short enough to repeat and has a model clip;
 * else the opening scene line. Nothing with sound off, without a microphone, or outside home/desk.
 */
export function sayItOffer(i: { items: readonly Item[]; context: PickerContext; soundOff: boolean; microphone: boolean; /** the device has this clip (default: every clip) */ playable?: (clipHash: string) => boolean }): SayItOffer | undefined {
  if (i.soundOff || !i.microphone || !SPEAK_ALOUD.has(i.context)) return undefined;
  const pick = (kind: 'natural' | 'opener'): SayItOffer | undefined => {
    for (let at = 0; at < i.items.length; at++) {
      const it = i.items[at]!;
      if (it.kind !== kind) continue;
      const line = (kind === 'natural' ? it.items : it.scenes)?.find((l): l is Line & { audio: FloorAudio } => fits(l) && (i.playable?.(l.audio.clipHash) ?? true));
      if (line) return { at, line: { id: line.id, text: line.text, clipHash: line.audio.clipHash } };
    }
    return undefined;
  };
  return pick('natural') ?? pick('opener');
}
