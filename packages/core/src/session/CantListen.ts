// ADR-0084 (owner 17 Dec 2026): "Can't listen now" and "Can't speak now" inside a lesson. Pure: the runner keeps the
// plan it already has and re-maps the steps that are still ahead to the versions a sound-off plan would carry
// (ALGORITHMS §9.1 text-first fallback). Nothing here writes evidence: the tap itself is no answer, no miss, no rating
// and no lapse; a replacement card is graded by its own task type's rules (golden rule 6).
import { DEEP_OUTPUT } from '../config/defaults';
import type { PickerContext } from '../model/enums';
import type { FloorReport } from '../model/rows';
import type { ClipPlayer, Sfx } from '../ports/platform';
import type { DeepItem } from './DeepSessionTemplate';

/** Audio-only contexts (the commute player): the lesson is sound by nature there, so neither switch is offered. */
const AUDIO_ONLY: ReadonlySet<PickerContext> = new Set<PickerContext>(['transit-audio', 'walk', 'gym', 'car']);

/** Where the switches are offered at all: screen lessons with sound on (a sound-off lesson is already quiet). */
export function quietSwitchOffered(context: PickerContext, soundOff: boolean): boolean {
  return !soundOff && !AUDIO_ONLY.has(context);
}

/** The step needs the learner to hear something (its sound-off version exists, ALGORITHMS §9.1). */
export function needsSound(x: DeepItem): boolean {
  switch (x.kind) {
    case 'opener':
    case 'natural':
    case 'input':
      return !x.textFirst;
    case 'listen':
      return !x.read;
    case 'fluency':
      return x.activity !== 'reread-timed';
    default:
      return false;
  }
}

/** The step asks the learner to speak aloud (speaking is its own track and never blocks unit mastery, golden rule 6). */
export function needsSpeaking(x: DeepItem): boolean {
  return (x.kind === 'output' && x.mode === 'speak') || (x.kind === 'fluency' && x.activity === 'shadow');
}

/** The sound-off version of one step (unchanged when it needs no sound). */
function quietStep(x: DeepItem): DeepItem {
  switch (x.kind) {
    case 'opener': {
      if (x.textFirst) return x;
      // the scene as text, audio-free; its listening question goes with the audio (scenes are not units: no evidence)
      const { question: _q, ...rest } = x;
      return { ...rest, textFirst: true };
    }
    case 'natural': {
      if (x.textFirst) return x;
      const { textAlt, ...rest } = x;
      return textAlt ? { ...rest, items: textAlt.items, tokens: textAlt.tokens, seconds: textAlt.seconds, textFirst: true } : { ...rest, textFirst: true };
    }
    case 'input':
      return x.textFirst ? x : { ...x, textFirst: true };
    case 'listen':
      return x.read ? x : { ...x, read: true };
    case 'fluency':
      return x.activity === 'reread-timed' ? x : { ...x, activity: 'reread-timed' };
    case 'output':
      // a sound-off plan writes (§11: speaking needs the model voice)
      return x.mode === 'speak' ? writeOutput(x) : x;
    default:
      return x;
  }
}

function writeOutput(x: Extract<DeepItem, { kind: 'output' }>): DeepItem {
  const { speakMinutes: _m, ...rest } = x;
  return { ...rest, mode: 'write', words: DEEP_OUTPUT.words };
}

/** The no-speaking version of one step: written output; re-listening instead of shadowing. */
function silentStep(x: DeepItem): DeepItem {
  if (x.kind === 'output' && x.mode === 'speak') return writeOutput(x);
  if (x.kind === 'fluency' && x.activity === 'shadow') return { ...x, activity: 'relisten-faster' };
  return x;
}

/**
 * "Can't listen now" tapped on step `at`: that step and every later one become their sound-off versions for the rest
 * of this lesson (steps already done stay as they were). Same items, same order, same count.
 */
export function cantListen(items: readonly DeepItem[], at: number): DeepItem[] {
  return items.map((x, k) => (k < at ? x : quietStep(x)));
}

/** "Can't speak now" tapped on step `at`: no speaking step from there on (the reading/writing version instead). */
export function cantSpeak(items: readonly DeepItem[], at: number): DeepItem[] {
  return items.map((x, k) => (k < at ? x : silentStep(x)));
}

/**
 * The floor report after a switch at step `at` (`before` = the items as planned): a slot still ahead is now delivered as
 * text (`voiceFirst: 'text-fallback'`, `naturalSource: 'text'`); one already delivered keeps its report. The report
 * notes where the switch happened.
 */
export function floorAfterSwitch(floor: FloorReport, before: readonly DeepItem[], at: number, which: 'listen' | 'speak'): FloorReport {
  const ahead = (id: string | undefined) => {
    const k = id ? before.findIndex((x) => x.id === id) : -1;
    return k >= at;
  };
  const id = before[at]?.id ?? String(at);
  if (which === 'speak') return floor.speakingOffAt ? floor : { ...floor, speakingOffAt: id };
  return {
    ...floor,
    ...(ahead(floor.slots.voiceFirst) ? { voiceFirst: 'text-fallback' as const } : {}),
    ...(ahead(floor.slots.natural) ? { naturalSource: 'text' as const } : {}),
    ...(floor.soundOffAt ? {} : { soundOffAt: id }),
  };
}

/**
 * The lesson's audio after "Can't listen now": no clip is available or played (so no play button shows and nothing
 * starts on its own), and `stop` still stops what the real player is playing.
 */
export function quietClips(real: ClipPlayer): ClipPlayer {
  return {
    has: () => false,
    play: () => Promise.resolve(false),
    stop: () => real.stop(),
    url: () => undefined,
  };
}

/** No sound effects (card sting, chimes) for the rest of the lesson; the learner's Sounds setting is not changed. */
export function quietSfx(real: Sfx): Sfx {
  return {
    play: () => undefined,
    card: () => undefined,
    drive: () => undefined,
    cancel: () => real.cancel(),
    setEnabled: () => undefined,
  };
}
