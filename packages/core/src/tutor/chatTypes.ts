// ADR-0098 / LANGUAGE_PACK_SPEC §3.19 `chat`: the data of the built-in small talk. Every partner line is a complete,
// prepared sentence with a gloss per support language (and a clip once rendered). Slots exist only where the grammar is safe
// in every language: `{name}` (a name), `{place}` (a place name) and `{word}` (the learner's own word, quoted). The engine
// never writes target-language text of its own.
import type { TutorText } from './types';

export interface ChatLine extends TutorText {
  /** `<lang>.chat.<scope>.<field>.<n>`: used for "never repeat a line" and in reports */
  id: string;
}

/** What the learner's words say about a topic. */
export type ChatMood = 'like' | 'dislike' | 'mention' | 'plan' | 'past';
export const CHAT_MOODS: readonly ChatMood[] = ['like', 'dislike', 'mention', 'plan', 'past'];

export interface ChatTopic {
  id: string;
  title: Record<string, string>;
  /** surface forms that tell the topic (plural, inflected forms, spellings); matched with the pack's own normaliser and lemmas */
  words: string[];
  /** the partner brings the topic up (starts with a natural bridge: "By the way, …", ends with a question) */
  open: ChatLine[];
  /** follow-up questions inside the topic */
  ask: ChatLine[];
  /** the partner reacts to what the learner said (a statement or a short question) */
  react: Record<ChatMood, ChatLine[]>;
  /** what the partner says about itself on the topic ("And you?" / "Do you like it?") */
  mine: ChatLine[];
  /** "Before you said you like …": a remembered like, ends with a question */
  recall: ChatLine[];
  /** possible learner replies (help step 2 shows the first words, step 3 the whole line) */
  tries: ChatLine[];
}

/** A pattern with one capture group (a name or a place); `cap` = the capture must start with a capital letter. */
export interface ChatPattern {
  re: string;
  cap?: boolean;
}

export interface ChatCues {
  like: string[];
  dislike: string[];
  plan: string[];
  past: string[];
  yes: string[];
  no: string[];
  greet: string[];
  thanks: string[];
  bye: string[];
  /** interrogatives and ask-forms ("qué", "te gusta", "ですか") */
  ask: string[];
  /** "and you?" */
  back: string[];
  feelGood: string[];
  feelBad: string[];
  /** "I do not know", "I don't understand": answered kindly */
  dunno: string[];
  name: ChatPattern[];
  place: ChatPattern[];
}

export const ABOUT_KEYS = ['name', 'age', 'from', 'live', 'how', 'job', 'like', 'family', 'pet', 'hobby', 'food', 'weekend', 'language'] as const;
export type AboutKey = (typeof ABOUT_KEYS)[number];

export const GENERAL_KEYS = ['start', 'greet', 'thanks', 'bye', 'feelGood', 'feelBad', 'yes', 'no', 'nameKnown', 'placeKnown', 'unclear', 'deflect', 'dunno', 'bridge', 'bridgeName', 'close', 'already', 'ack', 'echo', 'tries'] as const;
export type GeneralKey = (typeof GENERAL_KEYS)[number];

export interface ChatPersona {
  id: string;
  name: string;
  role: Record<string, string>;
}

/** A general meaning a learner line can have whatever its topic ("good news", "bad news", "I agree", "tell me more", a plan,
 *  a compliment…): a few example learner lines in the language (the rules match them fuzzily; the optional `Understander`
 *  ranks them) and prepared reactions that fit any statement of that kind. More meanings beat more wordings. */
export interface ChatMeaning {
  id: string;
  /** example learner lines (target language, no gloss needed) */
  examples: string[];
  react: ChatLine[];
}

export interface PackChat {
  version: 1;
  persona: ChatPersona;
  /** topic the first turn opens (the introduction) */
  firstTopic: string;
  cues: ChatCues;
  /** the small fact sheet: how the persona is asked about, and what it answers */
  about: Record<AboutKey, { ask: string[]; say: ChatLine }>;
  general: Record<GeneralKey, ChatLine[]>;
  topics: ChatTopic[];
  meanings: ChatMeaning[];
  review: 'unreviewed' | 'approved';
  provenance: { stage: string; generator: string; generatedOn: string };
}

/** What the engine understood of a learner line (exposed for tests and the property suite). */
export interface ChatReading {
  topics: { id: string; word: string }[];
  mood: ChatMood;
  asks: AboutKey[];
  question: boolean;
  back: boolean;
  name?: string;
  place?: string;
  greet: boolean;
  thanks: boolean;
  bye: boolean;
  yes: boolean;
  no: boolean;
  feel?: 'good' | 'bad';
  dunno: boolean;
  /** a general meaning the rules found in the examples (else none) */
  meaning?: string;
}

/** ADR-0099 seam: an optional small model that ranks which candidate meaning fits a learner line (it never writes text).
 *  Rules decide first; it is asked only when they are unsure. Scores are 0..1, one per candidate, same order. */
export interface Understander {
  ready(): boolean;
  rank(line: string, candidates: readonly string[]): Promise<number[]>;
}

export type ChatKind = 'meaning' | 'answer' | 'react' | 'name' | 'place' | 'greet' | 'thanks' | 'feel' | 'yesno' | 'deflect' | 'unclear' | 'bye' | 'start' | 'close' | 'recall' | 'echo';

/** One partner turn: one or two complete lines. */
export interface PartnerTurn {
  lines: TutorText[];
  /** what the engine did (built-in) – for tests and the report; a model turn has none */
  kind?: ChatKind;
  topic?: string;
  /** the partner said goodbye or ran out of fresh material: the chat can be finished */
  ended: boolean;
  /** the partner did not understand the learner (honest line) */
  unclear?: boolean;
  source: 'prepared' | 'model';
}

export type ChatReply = { kind: 'said'; turn: PartnerTurn } | { kind: 'empty' } | { kind: 'failed'; reason: string };

export type ChatHelp =
  /** step 1: the partner says its last turn again */
  | { kind: 'again'; lines: TutorText[] }
  /** step 2: the first words of a possible reply */
  | { kind: 'hint'; starts: string }
  /** step 3: a whole possible reply (a line said after it is helped) */
  | { kind: 'model'; model: TutorText }
  | { kind: 'empty' };

export interface ChatEntry {
  speaker: 'partner' | 'learner';
  line: TutorText;
  helped?: boolean;
  source?: 'prepared' | 'model';
}

export interface ChatReport {
  turns: number;
  /** learner lines said without help at that point */
  said: number;
  helped: number;
  /** the whole chat, to read */
  transcript: ChatEntry[];
}
