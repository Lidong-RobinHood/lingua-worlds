// ALGORITHMS §11 deep-session template (45-min core; 30-min and 60-min screen sessions use it).
// Composes with SessionBuilder: `buildScreenPlan` picks the opener, the warm-up retrieval (with its verified OUTPUT),
// the natural-speed moment and the culture touch and enforces the immersion floor (§9.5); this module arranges those
// items into the §11 blocks and adds the language-focused, output, fluency and close blocks. Pure.
//
// Timing: every block carries `seconds`. Opener, warm-up, language-focused and close blocks use their items' estimates
// (queue-driven, never above their time box); output and fluency are fixed time boxes; the meaning-focused input block
// is elastic and absorbs the rest, so the plan always sums to the budget (§9 ±10 %). A short queue therefore means
// more reading/listening time, never an empty session.
// 30 min (§11 "drop fluency, input 10 min" adds up to 36 min): input stays 10 min, fluency is dropped and the
// warm-up / language / output boxes are scaled to fit (DEEP_TEMPLATE_MIN[30]).
// 60 min: 45-min core + a 15-min second input block (a different genre) or a 15-min second-language block, which is a
// regular 15-min `buildScreenPlan` of that language (its own floor), ids prefixed `l2:`.
import { DEEP_BREAK_PROMPT_MIN, DEEP_CLOSE_SEC, DEEP_EXTENSION_MIN, DEEP_INPUT, DEEP_OUTPUT, DEEP_TEMPLATE_MIN, EST_SEC } from '../config/defaults';
import type { FacetCode } from '../model/enums';
import type { FloorReport, FloorSlot } from '../model/rows';
import type { Rng } from '../ports/platform';
import type { SessionStep } from './SeedSession';
import { FloorViolation, buildScreenPlan, countTokens, newStepSeconds, planSeconds, type FloorAudio, type FloorContent, type FloorNatural, type PlanItem, type ScreenPlanInput, type SessionPlan } from './SessionBuilder';

export type DeepMinutes = 30 | 45 | 60;

/** A meaning-focused input text/recording (§11 5–20 min) with its build-time coverage label (§9.1). */
export interface DeepInputText {
  id: string;
  /** genre, e.g. dialogue, story, article, podcast; the 60-min second input block uses a different one. */
  kind: string;
  text: string;
  gloss?: Record<string, string>;
  audio?: FloorAudio;
  /** eligible when the learner's displayed reading position ≥ coverageAt (standard band ≈ the highest eligible). */
  coverageAt: number;
  /** typed comprehension questions; 1–3 are asked. */
  questions: { id: string; prompt: string }[];
}

export interface DeepOutputPrompt {
  id: string;
  text: string;
  /** model answer for self-review when no LLM provider is enabled. */
  model?: string;
}

export type DeepTemplateExtension = { kind: 'secondInput' } | { kind: 'secondLanguage'; lang: string; plan: Omit<ScreenPlanInput, 'minutes'> };

export interface DeepTemplateInput {
  minutes: DeepMinutes;
  /** due reviews in priority order (previously failed first, spoken-capable first where possible: caller's order). */
  reviews: SessionStep[];
  /** entry steps of frontier-selected new units, in order. */
  newSteps: SessionStep[];
  floor: FloorContent;
  inputs?: DeepInputText[];
  outputPrompts?: DeepOutputPrompt[];
  soundOff: boolean;
  firstOfDay: boolean;
  readingPosition: number;
  /** context allows speaking aloud (desk, home); otherwise the output block is written. */
  canSpeak: boolean;
  /** an LLM provider is enabled: feedback ladder (PROMPTS §2); else self-review against a model answer + error-bank cloze. */
  llmAvailable: boolean;
  /** 60 min only; default second input block. */
  extension?: DeepTemplateExtension;
  /** §9.7 theme of the day, passed to the §9 builder for the opener and the culture touch. */
  theme?: ScreenPlanInput['theme'];
  /** continues a lesson left earlier today: short opener, another scene when there is one (see ScreenPlanInput). */
  resumed?: ScreenPlanInput['resumed'];
  rng: Rng;
}

export type DeepItem =
  | PlanItem
  | { kind: 'input'; id: string; text?: DeepInputText; extra: FloorNatural[]; questions: { id: string; prompt: string }[]; textFirst: boolean; seconds: number }
  | { kind: 'output'; id: string; mode: 'write' | 'speak'; prompt?: DeepOutputPrompt; words?: readonly [number, number]; speakMinutes?: readonly [number, number]; feedback: 'ladder' | 'self-review'; rewriteWorst: number; seconds: number }
  | { kind: 'fluency'; id: string; activity: 'relisten-faster' | 'shadow' | 'reread-timed'; sourceId: string; seconds: number }
  | { kind: 'capture'; id: string; seconds: number }
  | { kind: 'canDo'; id: string; seconds: number };

export type DeepBlockKind = 'opener' | 'warmup' | 'input' | 'language' | 'output' | 'fluency' | 'close' | 'secondInput' | 'secondLanguage';

export interface DeepBlock {
  id: string;
  kind: DeepBlockKind;
  seconds: number;
  satisfies: FloorSlot[];
  items: DeepItem[];
  /** secondLanguage only. */
  lang?: string;
  plan?: SessionPlan;
}

export interface DeepSessionPlan {
  minutes: DeepMinutes;
  blocks: DeepBlock[];
  /** all items in order (secondLanguage items prefixed `l2:`). */
  items: DeepItem[];
  floor: FloorReport;
  /** soft, dismissible break prompt (§11), seconds from the start. */
  breakPromptAtSec?: number;
  /** §9.7: the session theme as used by the floor items. */
  theme?: SessionPlan['theme'];
}

const PRODUCTION: ReadonlySet<FacetCode> = new Set(['W', 'S', 'V', 'P', 'H']);
const SLOTS: readonly FloorSlot[] = ['voiceFirst', 'scene', 'natural', 'culture', 'output'];

function shuffle<T>(xs: readonly T[], rng: Rng): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

const reviewSec = (s: SessionStep) => EST_SEC[s.task.facet];
const stepKey = (s: SessionStep) => `${s.task.unitId}|${s.task.facet}`;

/** Warm-up: queue order, time-fit to the box, with one production item when the queue has one (OUTPUT). */
function pickWarmup(reviews: SessionStep[], boxSec: number): SessionStep[] {
  const out: SessionStep[] = [];
  let used = 0;
  for (const s of reviews) {
    if (used + reviewSec(s) > boxSec) continue;
    out.push(s);
    used += reviewSec(s);
  }
  if (!out.some((s) => PRODUCTION.has(s.task.facet))) {
    const prod = reviews.find((s) => PRODUCTION.has(s.task.facet));
    if (prod) {
      while (out.length && used + reviewSec(prod) > boxSec) used -= reviewSec(out.pop()!);
      out.push(prod);
    }
  }
  return out;
}

/** §9.4 mix for the language-focused block: first new item after ≥ 2 reviews (when reviews exist), then one new per
 *  two reviews; time-fit to the box (an item that does not fit is skipped, a cheaper one may still fit). */
function languageBlock(reviews: SessionStep[], news: SessionStep[], boxSec: number): PlanItem[] {
  const mixed: { st: SessionStep; isNew: boolean }[] = [];
  let r = 0;
  let n = 0;
  while (r < reviews.length || n < news.length) {
    const reviewsSoFar = mixed.filter((x) => !x.isNew).length;
    const wantNew = n < news.length && (r >= reviews.length || reviewsSoFar >= 2 * (n + 1));
    if (wantNew) mixed.push({ st: news[n++]!, isNew: true });
    else mixed.push({ st: reviews[r++]!, isNew: false });
  }
  const out: PlanItem[] = [];
  let used = 0;
  for (const x of mixed) {
    const seconds = x.isNew ? newStepSeconds(x.st) : reviewSec(x.st);
    if (used + seconds > boxSec) continue;
    const id = `${x.isNew ? 'n' : 'r'}:${stepKey(x.st)}`;
    const production = PRODUCTION.has(x.st.task.facet);
    out.push(x.isNew ? { kind: 'new', id, step: x.st, production, seconds } : { kind: 'review', id, step: x.st, production, seconds });
    used += seconds;
  }
  return out;
}

/** Standard band ≈ the highest eligible coverage label (closest to the learner's position); `notKind` for genre change. */
function pickInput(inputs: readonly DeepInputText[], position: number, rng: Rng, exclude: ReadonlySet<string>, notKind?: string): DeepInputText | undefined {
  const eligible = inputs.filter((x) => x.coverageAt <= position && !exclude.has(x.id));
  const pool = notKind !== undefined && eligible.some((x) => x.kind !== notKind) ? eligible.filter((x) => x.kind !== notKind) : eligible;
  if (!pool.length) return undefined;
  const best = Math.max(...pool.map((x) => x.coverageAt));
  return shuffle(
    pool.filter((x) => x.coverageAt === best),
    rng,
  )[0];
}

function inputItem(id: string, text: DeepInputText | undefined, extra: FloorNatural[], soundOff: boolean): DeepItem {
  return {
    kind: 'input',
    id,
    ...(text ? { text } : {}),
    extra,
    questions: text ? text.questions.slice(0, DEEP_INPUT.maxQuestions) : [],
    textFirst: soundOff || !(text?.audio ?? extra.some((e) => e.audio)),
    seconds: 0,
  };
}

function prefixed(item: PlanItem): PlanItem {
  return { ...item, id: `l2:${item.id}` };
}

/** §11 deep-session plan for 30/45/60-min screen sessions. Throws FloorViolation (a bug or an incomplete pack). */
export function buildDeepPlan(i: DeepTemplateInput): DeepSessionPlan {
  const coreMin = i.minutes === 60 ? 45 : i.minutes;
  const box = DEEP_TEMPLATE_MIN[coreMin];
  // 1) floor items + warm-up via the §9 builder (floor enforcement, verified OUTPUT, natural-speed minimum)
  const warm = pickWarmup(i.reviews, box.warmup * 60);
  const screen = buildScreenPlan({ minutes: i.minutes, reviews: warm, newSteps: [], floor: i.floor, soundOff: i.soundOff, firstOfDay: i.firstOfDay, readingPosition: i.readingPosition, ...(i.theme ? { theme: i.theme } : {}), ...(i.resumed ? { resumed: i.resumed } : {}), rng: i.rng.fork('floor') });
  const opener = screen.items.find((x) => x.kind === 'opener')!;
  const natural = screen.items.find((x) => x.kind === 'natural')!;
  const culture = screen.items.find((x) => x.kind === 'culture')!;
  const warmItems = screen.items.filter((x) => x.kind === 'review' || x.kind === 'new' || x.kind === 'echo');
  const usedKeys = new Set(warmItems.flatMap((x) => (x.kind === 'review' ? [stepKey(x.step)] : [])));

  // 2) language-focused block from the rest of the queue + frontier new units
  const langItems = languageBlock(
    i.reviews.filter((s) => !usedKeys.has(stepKey(s))),
    i.newSteps,
    box.language * 60,
  );

  // 3) meaning-focused input: one text in the standard band + the natural-speed moment (floor slot)
  const rng = i.rng.fork('deep');
  const usedNatural = new Set(natural.kind === 'natural' ? natural.items.map((n) => n.id) : []);
  const extraNatural = (n: number) => i.floor.natural.filter((x) => x.coverageAt <= i.readingPosition && !usedNatural.has(x.id)).slice(0, n);
  const text = pickInput(i.inputs ?? [], i.readingPosition, rng, new Set());
  const input = inputItem('input', text, text ? [] : extraNatural(3), i.soundOff);

  // 4) output: write 120–200 words or speak 3–4 min; feedback ladder or self-review; rewrite the worst 2 sentences
  const prompt = i.outputPrompts?.length ? shuffle(i.outputPrompts, rng)[0] : undefined;
  const speak = i.canSpeak && !i.soundOff;
  const output: DeepItem = {
    kind: 'output',
    id: 'output',
    mode: speak ? 'speak' : 'write',
    ...(prompt ? { prompt } : {}),
    ...(speak ? { speakMinutes: DEEP_OUTPUT.speakMinutes } : { words: DEEP_OUTPUT.words }),
    feedback: i.llmAvailable ? 'ladder' : 'self-review',
    rewriteWorst: DEEP_OUTPUT.rewriteWorst,
    seconds: box.output * 60,
  };

  // 5) fluency (45/60 only): re-listen the first clip faster or shadow it; re-read timed when sound is off
  const firstClip = text?.id ?? natural.id;
  const fluency: DeepItem | undefined = box.fluency > 0 ? { kind: 'fluency', id: 'fluency', activity: i.soundOff || natural.kind !== 'natural' || natural.textFirst ? 'reread-timed' : speak ? 'shadow' : 'relisten-faster', sourceId: firstClip, seconds: box.fluency * 60 } : undefined;

  // 6) close: culture touch, captured items into the queue, one-line "today I can…"
  const closeItems: DeepItem[] = [culture, { kind: 'capture', id: 'capture', seconds: DEEP_CLOSE_SEC.capture }, { kind: 'canDo', id: 'canDo', seconds: DEEP_CLOSE_SEC.canDo }];

  const secs = (xs: readonly DeepItem[]) => xs.reduce((s, x) => s + x.seconds, 0);
  const blocks: DeepBlock[] = [
    { id: 'b:opener', kind: 'opener', seconds: opener.seconds, satisfies: ['voiceFirst', 'scene'], items: [opener] },
    { id: 'b:warmup', kind: 'warmup', seconds: secs(warmItems), satisfies: warmItems.some((x) => x.id === screen.floor.slots.output) ? ['output'] : [], items: warmItems },
    { id: 'b:input', kind: 'input', seconds: 0, satisfies: ['natural'], items: [natural, input] },
    { id: 'b:language', kind: 'language', seconds: secs(langItems), satisfies: [], items: langItems },
    { id: 'b:output', kind: 'output', seconds: output.seconds, satisfies: ['output'], items: [output] },
    ...(fluency ? [{ id: 'b:fluency', kind: 'fluency' as const, seconds: fluency.seconds, satisfies: [], items: [fluency] }] : []),
    { id: 'b:close', kind: 'close', seconds: secs(closeItems), satisfies: ['culture'], items: closeItems },
  ];

  // 7) 60-min extension
  let extensionSec = 0;
  if (i.minutes === 60) {
    const ext = i.extension ?? { kind: 'secondInput' };
    if (ext.kind === 'secondLanguage') {
      const plan = buildScreenPlan({ ...ext.plan, minutes: DEEP_EXTENSION_MIN });
      const items = plan.items.map(prefixed);
      extensionSec = planSeconds(plan); // within ±10 % of 15 min when the queue allows; the input block absorbs the difference
      blocks.push({ id: 'b:secondLanguage', kind: 'secondLanguage', lang: ext.lang, seconds: extensionSec, satisfies: [], items, plan });
    } else {
      const second = pickInput(i.inputs ?? [], i.readingPosition, rng, new Set(text ? [text.id] : []), text?.kind);
      const already = new Set(input.kind === 'input' ? input.extra.map((e) => e.id) : []);
      const extra = second ? [] : extraNatural(6).filter((x) => !already.has(x.id));
      const item = inputItem('input2', second, extra, i.soundOff);
      extensionSec = DEEP_EXTENSION_MIN * 60;
      item.seconds = extensionSec;
      blocks.push({ id: 'b:secondInput', kind: 'secondInput', seconds: extensionSec, satisfies: [], items: [item] });
    }
  }

  // elastic input block: the rest of the budget (incl. any slack from short queues or a short second-language block)
  const fixed = blocks.reduce((s, b) => s + b.seconds, 0);
  const inputSec = Math.max(natural.seconds, i.minutes * 60 - fixed);
  const inputBlock = blocks.find((b) => b.kind === 'input')!;
  inputBlock.seconds = inputSec;
  input.seconds = Math.max(0, inputSec - natural.seconds);

  const items = blocks.flatMap((b) => b.items);
  // §9.5 enforcement check (re-implemented locally; the builder already guaranteed the slots)
  const floor = screen.floor;
  const ids = new Set(items.map((x) => x.id));
  const missing = SLOTS.filter((s) => !floor.slots[s] || !ids.has(floor.slots[s]!));
  if (missing.length || items[0]?.kind !== 'opener') throw new FloorViolation(missing);
  return { minutes: i.minutes, blocks, items, floor, ...(screen.theme ? { theme: screen.theme } : {}), ...(i.minutes > DEEP_BREAK_PROMPT_MIN ? { breakPromptAtSec: DEEP_BREAK_PROMPT_MIN * 60 } : {}) };
}

export function deepPlanSeconds(p: DeepSessionPlan): number {
  return p.blocks.reduce((s, b) => s + b.seconds, 0);
}

/** Estimated reading tokens of the input block(s), for the UI's progress hint. */
export function deepInputTokens(p: DeepSessionPlan): number {
  return p.items.reduce((s, x) => (x.kind === 'input' ? s + (x.text ? countTokens(x.text.text) : 0) + x.extra.reduce((a, e) => a + countTokens(e.text), 0) : s), 0);
}
