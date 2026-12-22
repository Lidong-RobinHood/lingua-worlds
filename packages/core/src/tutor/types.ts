// ADR-0093 built-in partner and coach: shared shapes. The engine never invents target-language text; everything it
// says is a course sentence or an authored dialogue line (LANGUAGE_PACK_SPEC §3.18 `dialogues`).

/** Target-language text with a gloss per support language and, when a clip was rendered, its audio. */
export interface TutorText {
  text: string;
  gloss: Record<string, string>;
  /** set when the line is in another language than the pack's (the learner's own language in a safety reply) */
  lang?: string;
  audio?: { clipHash: string; durMs: number };
}

/** One thing the learner can say at a node. `accepts` are target-language lines; `required` are alternative groups. */
export interface DialogueIntent {
  id: string;
  /** What to do, in each support language ("Ask for the bill"): the first rung of the hint ladder. */
  meaning: Record<string, string>;
  /** Accepted lines (≥ 6, both varieties where a pack has them). */
  accepts: string[];
  /** Optional word groups: a free line must hold one alternative of every group to be taken for this intent. */
  required?: string[][];
  /** Next node id; the learner's line goes there. */
  next: string;
  /** The model line to say when stuck (one of `accepts`, with its gloss and clip). */
  model: TutorText;
  /** Taking this intent completes the dialogue's side goal. */
  side?: true;
}

export interface DialogueNode {
  id: string;
  /** What the partner says on arriving here. */
  partner: TutorText;
  /** The partner asks again in the target language ("¿Perdón?"). */
  again: TutorText;
  /** Empty on an end node. */
  intents: DialogueIntent[];
  /** End nodes only: the goal was reached (`goal`) or the talk simply ended (`close`). */
  end?: 'goal' | 'close';
  /** A small change of plan by the partner (a branch the learner did not expect). */
  surprise?: true;
}

export interface Dialogue {
  /** `<lang>.dlg.<slug>` */
  id: string;
  /** A place of the pack's journey (`journey.json`). */
  placeId: string;
  /** Level label of the pack framework (A1 … B1, N5 … N3), shown as is. */
  level: string;
  register: string;
  title: TutorText;
  /** The situation and the goal, in each support language. */
  situation: Record<string, string>;
  goal: Record<string, string>;
  /** Optional side goal ("also find out the price"). */
  side?: Record<string, string>;
  start: string;
  nodes: DialogueNode[];
  review: 'unreviewed' | 'approved';
  provenance: { stage: string; generator: string; generatedOn: string };
}

export interface PackDialogues {
  version: 1;
  dialogues: Dialogue[];
}

/** One sentence row the engine indexes (a c_contexts row, trimmed). */
export interface SentenceRow {
  id: string;
  text: string;
  gloss: Record<string, string>;
  audio?: { clipHash: string; durMs: number };
  unitIds: string[];
  register: string;
}

/** The pack text capabilities the engine needs (all optional but the normaliser). */
export interface TutorPackText {
  normalise(input: string): { strict: string; folded: string };
  segmentWords?(text: string): { text: string }[];
  lemmaCandidates?(surface: string): string[];
}
