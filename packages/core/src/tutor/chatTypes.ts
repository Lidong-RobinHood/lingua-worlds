// ADR-0098 / LANGUAGE_PACK_SPEC §3.20 `chat`: the data of the built-in small talk. Every partner line is a complete,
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
  /** follow-ups that fit a sub-subject: asked first when the learner's line has one of the words ("hermana" → the visit) */
  about?: { words: string[]; line: ChatLine }[];
  /** the partner reacts to what the learner said (a statement or a short question) */
  react: Record<ChatMood, ChatLine[]>;
  /** what the partner says about itself on the topic ("And you?" / "Do you like it?") */
  mine: ChatLine[];
  /** "Before you said you like …": a remembered like, ends with a question */
  recall: ChatLine[];
  /** possible learner replies (help step 2 shows the first words, step 3 the whole line) */
  tries: ChatLine[];
}

/** A language the learner may write in when in need (data: packages/language-data): how to recognise it and the help line in it. */
export interface OwnLang {
  id: string;
  /** a regular expression source: one character of this script is enough to recognise the language (empty for languages told apart by words) */
  script?: string;
  /** common function words (folded) used to tell languages of the same script apart */
  words: string[];
  help: { text: string; gloss: Record<string, string> };
}
export interface SharedSafety {
  model: SafetyModelData;
  langs: OwnLang[];
  /** traditional → simplified characters as one string of pairs ("說说"), folded before matching */
  t2s: string;
}

/** The file a pack ships (`content/chat/safety.json`). */
export interface SafetyModelData {
  v: 1;
  /** the number of hash buckets is 2^bits */
  bits: number;
  /** int8 → float scale of the danger and the distress vector */
  scale: [number, number];
  bias: [number, number];
  /** danger when P(danger) reaches this */
  tDanger: number;
  /** danger or distress when 1 − P(other) reaches this */
  tAny: number;
  /** a softer band: 1 − P(other) reaches this but not `tAny`: a gentle, neutral line without help (the line is probably only about a bad mood) */
  tMaybe: number;
  /** between the help band and the soft band: when no thread or meaning understood the line, a short check-in ("are you all right?") instead of a generic reply; optional in old files (then = tMaybe) */
  tCheck?: number;
  /** the concept groups the tags are built from (name → words, a trailing * makes a stem), matched like the danger parts */
  lex?: Record<string, string[]>;
  /** base64 of 2 · 2^bits int8: the danger vector, then the distress vector */
  w: string;
}

/** A pattern with one capture group (a name or a place); `cap` = the capture must start with a capital letter. */
export interface ChatPattern {
  re: string;
  cap?: boolean;
}

/** One kind of sad news: cue phrases and the warm, short lines that answer it (no topic jump). `danger` answers self-harm or danger. */
export interface ChatCare {
  id: 'danger' | 'despair' | 'upset' | 'loss' | 'illness' | 'accident' | 'breakup' | 'fear' | 'check';
  cues: string[];
  lines: ChatLine[];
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
  /** "I did not understand / say it again": the question comes back in other words (inside a thread) */
  lost?: string[];
  /** negation words ("no", "pas", "ない"); a like or a plan with a negation is never answered cheerfully */
  neg: string[];
  /** phrases that contain a negation word but are not negative ("pas mal") */
  negOk: string[];
  /** "let us talk about something else": asks for another subject (a short line with one of these changes the topic) */
  change?: string[];
  name: ChatPattern[];
  place: ChatPattern[];
}

export const ABOUT_KEYS = ['real', 'breakfast', 'cook', 'alone', 'since', 'name', 'age', 'from', 'live', 'how', 'job', 'like', 'family', 'pet', 'hobby', 'food', 'weekend', 'language', 'tipFood', 'tipSee', 'secret', 'others'] as const;
export type AboutKey = (typeof ABOUT_KEYS)[number];

export const GENERAL_KEYS = ['start', 'greet', 'thanks', 'bye', 'feelGood', 'feelBad', 'yes', 'no', 'nameKnown', 'placeKnown', 'unclear', 'deflect', 'dunno', 'bridge', 'bridgeName', 'close', 'already', 'ack', 'echo', 'tries', 'negAck', 'likeAny', 'dislikeAny', 'planAny', 'pastAny', 'detailPast', 'detailPlan', 'detailLike', 'choice', 'wordAsk', 'switch', 'realModel', 'othersModel', 'plain'] as const;
export type GeneralKey = (typeof GENERAL_KEYS)[number];

export interface ChatPersona {
  id: string;
  name: string;
  role: Record<string, string>;
}

/** A general meaning a learner line can have whatever its topic ("good news", "bad news", "I agree", "tell me more", a plan,
 *  a compliment…): a few example learner lines in the language (matched fuzzily by the same matcher as the dialogues) and prepared reactions that fit any statement of that kind. More meanings beat more wordings. */
export interface ChatMeaning {
  id: string;
  /** example learner lines (target language, no gloss needed) */
  examples: string[];
  react: ChatLine[];
  /** optional questions that follow this meaning (a question that fits it, instead of a question of the current topic) */
  ask?: ChatLine[];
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
  /** sad or dangerous news, recognised before any topic reaction (death, illness, accident, break-up, fear, danger); `danger` first */
  care: ChatCare[];
  /** ADR-0102: what the thread lines of this guide must keep (register, no changing facts, no formula openings) */
  threadRules?: ThreadRules;
  /** ADR-0105: wordings (regular expressions, case-insensitive) that make a prepared line cheerful; a line with ! also counts. Cheerful lines are used only after content the engine understood as pleasant */
  cheer?: string[];
  /** ADR-0105: words of everyday bad news (lost, failed, broken, ill, stolen...): a line that has one is never answered gladly, whatever else it says */
  sour?: string[];
  /** ADR-0105: ids of the `meanings` that are pleasant news (the partner may be glad about them) */
  positive?: string[];
  /** safety: danger recognised from word parts and rules, not only from whole phrases (`chatDanger.ts`) */
  danger?: DangerParts;
  /** ADR-0105: the small statistical safety classifier next to the danger rules (content/chat/safety.json, loaded with the chat) */
  safetyModel?: SafetyModelData | undefined;
  /** ADR-0105 round 2: the shared safety classifier for the support languages and the other learning languages (packages/language-data), lazily loaded with the chat */
  shared?: SharedSafety | undefined;
  /** ADR-0102: answers a thread step takes: words per kind of answer, the neutral reactions per kind, and sample answers the validator runs through every step */
  takes?: ChatTakes;
  /** everyday spellings read as another form before matching ("q" → "que"), `[from, to]` */
  rewrites: [string, string][];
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
  lost?: boolean;
  /** the kind of sad or dangerous news the line carries (id of a `care` entry) */
  care?: string;
  neg: boolean;
  /** a general meaning whose example lines the learner's line matches (else none) */
  meaning?: string;
}

export type ChatKind = 'meaning' | 'answer' | 'react' | 'name' | 'place' | 'greet' | 'thanks' | 'feel' | 'yesno' | 'deflect' | 'unclear' | 'bye' | 'start' | 'close' | 'recall' | 'echo' | 'care' | 'danger' | 'thread';

/** One partner turn: one or two complete lines. */
export interface PartnerTurn {
  lines: TutorText[];
  /** what the engine did (built-in) – for tests and the report; a model turn has none */
  kind?: ChatKind;
  topic?: string;
  /** the partner said goodbye or ran out of fresh material: the chat can be finished */
  ended: boolean;
  /** a danger line: the view shows its meaning in the app language at once */
  danger?: true;
  /** the care entry that answered (danger, despair, upset, loss …) */
  careId?: ChatCare["id"];
  /** the partner did not understand the learner (honest line) */
  unclear?: boolean;
  source: 'prepared' | 'model';
  /** the thread (and step) this turn belongs to, while one is running (ADR-0102) */
  thread?: { id: string; step: string };
  /** a model chat only: why the built-in small talk answered this turn instead of the model */
  fallback?: ModelFallback;
}

export type ModelFallback = 'slow' | 'offline' | 'checks' | 'error' | 'limit';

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

/** Rules a pack's thread lines must keep (checked by `checkThreads`; every entry is a regular expression, case-insensitive). */
export interface ThreadRules {
  /** forms that break the guide's register ("usted" for Carmen, "vous" for Margaux) */
  forbid: string[];
  /** every sentence of a partner line must end like one of these (Haruko: です/ます); empty = no check */
  requireEnd: string[];
  /** sentences exempt from `requireEnd` (short interjections) */
  allowEnd: string[];
  /** wording that would state a changing real-world fact (opening times, prices) */
  facts: string[];
  /** formula openings of a reaction that sound like a script ("Qué interesante") */
  formula: string[];
}

/** Danger recognised from parts (chatDanger.ts): word groups and the rules that combine them. */
export interface DangerParts {
  parts: Record<string, string[]>;
  /** each rule: the part names that must ALL be present within `window` words (characters without spaces ×2) */
  rules: string[][];
  window: number;
  /** harmless phrases blanked out before reading */
  benign: string[];
  /** words that make a line a story about somebody else when no `self` word is there */
  story: string[];
  self: string[];
  /** regular expressions on the folded line for harmless "end / finish + a named thing" ("en finir avec ce travail") */
  benignRe?: string[];
  /** objects that can "die" (phone, battery): a death word with one of them is no news of a person */
  things?: string[];
  /** the softer layer: despair (hopeless, cannot go on, empty …) → a warm line that names help; same part/rule form, may use the parts above */
  despair?: { parts: Record<string, string[]>; rules: string[][] };
  /** words of death, violence, illness: a line with one (after harmless idioms are blanked) never gets a cheerful reaction */
  heavy?: string[];
  /** last layer: a first-person word and a strongly negative word that no rule understood → a neutral caring line */
  fallback?: { self: string[]; bad: string[] };
}

export const TAKE_KINDS = ['thing', 'person', 'place', 'time', 'amount', 'reason', 'feeling', 'yesno', 'any'] as const;
export type TakeKind = (typeof TAKE_KINDS)[number];
export interface ChatTakes {
  /** words that make a line this kind of answer (a thing, a person, a place, a time word, an amount, a reason marker, an evaluation) */
  words: Record<string, string[]>;
  /** neutral reactions that refer to nothing specific, per kind (at least 3 each); `{word}` is never used */
  taken: Record<string, ChatLine[]>;
  /** short generic answers per kind that must be taken by every step of that kind (validator) */
  samples: Record<string, string[]>;
  /** frames the validator puts the samples in ("{}", "pues {}", "{}, la verdad"): each sample runs in every frame */
  frames?: string[];
}
