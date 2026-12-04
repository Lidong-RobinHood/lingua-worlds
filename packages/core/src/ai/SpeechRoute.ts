// ADR-0055 (extends ADR-0034): one speaking route per device, chosen automatically and explained in one line.
//   recognise  a speech recogniser the learner switched on: the browser's own (where it really works), the
//              on-device model (downloaded on a tap; nothing leaves the device) or the cloud one (own key)
//   selfCheck  no recogniser: record → play back next to the model → "sounded like it" / "try again"
//   none       no microphone: typing only
// Recognisers autocorrect learner errors, so a transcript is shown for comparison and never judges
// pronunciation; `diffTranscript` only marks differences (grading stays in SpeechGrading, ALGORITHMS §3.1).

export interface SpeechProviderFacts {
  id: string;
  privacy: 'local' | 'third-party';
  needsKey: boolean;
}

export type SpeechVia = 'browser' | 'onDevice' | 'cloud';

export interface SpeechFacts {
  /** The Recorder port works here (microphone + recording). */
  recorder: boolean;
  /** Recognisers that are switched on, set up (key, model) and available right now, in the learner's order. */
  usable: readonly SpeechProviderFacts[];
  /** The on-device model: cannot run here / can be downloaded / is on the device. */
  localModel: 'unsupported' | 'missing' | 'ready';
  /** The browser's own recogniser exists here (never assumed in iPhone Home Screen apps). */
  browserRecogniser: boolean;
}

export type SpeechOffer = 'browser' | 'downloadModel';

export type SpeechRoute =
  | { kind: 'recognise'; providerId: string; via: SpeechVia }
  | { kind: 'selfCheck'; offer: SpeechOffer[] }
  | { kind: 'none' };

export function speechRouteKind(p: SpeechProviderFacts): SpeechVia {
  return p.privacy === 'local' ? 'onDevice' : p.needsKey ? 'cloud' : 'browser';
}

export function chooseSpeechRoute(f: SpeechFacts): SpeechRoute {
  // the browser's recogniser opens the microphone itself; the others record through the Recorder port
  const pick = f.usable.find((p) => f.recorder || speechRouteKind(p) === 'browser');
  if (pick) return { kind: 'recognise', providerId: pick.id, via: speechRouteKind(pick) };
  if (!f.recorder) return { kind: 'none' };
  const on = new Set(f.usable.map(speechRouteKind));
  const offer: SpeechOffer[] = [];
  if (f.browserRecogniser && !on.has('browser')) offer.push('browser');
  if (f.localModel !== 'unsupported' && !on.has('onDevice')) offer.push('downloadModel');
  return { kind: 'selfCheck', offer };
}

// ---------------------------------------------------------------- transcript comparison
export interface DiffPart {
  text: string;
  same: boolean;
}
export interface TranscriptDiff {
  /** What the recogniser heard, split into runs that match the model line or differ from it. */
  heard: DiffPart[];
  /** The model line, with the runs that were not heard marked. */
  expected: DiffPart[];
  matches: boolean;
  /** True when the runs are words (join them with a space), false for scripts written without spaces. */
  words: boolean;
}

const defaultNormalise = (s: string): string => s.normalize('NFKC').toLowerCase();
const strip = (s: string): string => s.replace(/[\p{P}\p{S}\s]/gu, '');

interface Unit {
  raw: string;
  key: string;
}

function units(text: string, words: boolean, normalise: (s: string) => string): Unit[] {
  const raws = words ? text.trim().split(/\s+/).filter(Boolean) : Array.from(text.replace(/\s+/g, ''));
  return raws.map((raw) => ({ raw, key: strip(normalise(raw)) }));
}

/** Longest common subsequence over the units that carry text; returns the matched flags of both sides. */
function lcs(a: readonly string[], b: readonly string[]): [boolean[], boolean[]] {
  const n = a.length;
  const m = b.length;
  const t: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) t[i]![j] = a[i] === b[j] ? t[i + 1]![j + 1]! + 1 : Math.max(t[i + 1]![j]!, t[i]![j + 1]!);
  const inA = new Array<boolean>(n).fill(false);
  const inB = new Array<boolean>(m).fill(false);
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (a[i] === b[j]) {
      inA[i++] = true;
      inB[j++] = true;
    } else if (t[i + 1]![j]! >= t[i]![j + 1]!) i++;
    else j++;
  }
  return [inA, inB];
}

function parts(us: readonly Unit[], matched: readonly boolean[], joiner: string): DiffPart[] {
  const out: DiffPart[] = [];
  let k = 0;
  for (const u of us) {
    // a unit without text (punctuation only) never counts as a difference
    const same = u.key === '' ? (out[out.length - 1]?.same ?? true) : matched[k++]!;
    const last = out[out.length - 1];
    if (last && last.same === same) last.text += joiner + u.raw;
    else out.push({ text: u.raw, same });
  }
  return out;
}

/**
 * Compares what a recogniser heard with the model line. Words when either text has spaces, otherwise
 * characters (scripts written without spaces). Case, punctuation and spacing never count; `normalise` is the
 * pack's normaliser when the caller has one. This is display help, not a grade.
 */
export function diffTranscript(expected: string, heard: string, normalise: (s: string) => string = defaultNormalise): TranscriptDiff {
  const words = /\s/.test(expected.trim()) || /\s/.test(heard.trim());
  const e = units(expected, words, normalise);
  const h = units(heard, words, normalise);
  const ek = e.filter((u) => u.key).map((u) => u.key);
  const hk = h.filter((u) => u.key).map((u) => u.key);
  const [inE, inH] = lcs(ek, hk);
  const joiner = words ? ' ' : '';
  return {
    heard: parts(h, inH, joiner),
    expected: parts(e, inE, joiner),
    matches: ek.length > 0 && ek.length === hk.length && inE.every(Boolean),
    words,
  };
}
