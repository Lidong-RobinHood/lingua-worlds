// ADR-0061 grammar quiz (UI_SPEC §3.19, LANGUAGE_PACK_SPEC §3.17g): five question types from pack data, a mixed round
// over the grammar units the learner has met, the checker, and the append-only evidence ("counts a little": Hard /
// Again at weight 0.5 on the unit's entry card, never mastery-eligible). Pure; generic (no language data here).
import { QUIZ } from '../config/defaults';
import type { Profile } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { CardRow } from '../model/rows';
import type { Clock, Rng } from '../ports/platform';
import { evaluate } from '../scheduler/EvidenceService';
import { snap, type SchedulerService } from '../scheduler/SchedulerService';
import { uuidv7 } from '../util/ids';

/** Text per app language (en / de / zh …). */
export type QuizGloss = Record<string, string>;
interface Base {
  id: string;
  /** The grammar unit tested (its entry card receives the evidence). */
  unitId: string;
  /** Explanation shown after the answer, in the app language: why it fits / the comparison / the rule. */
  explain: QuizGloss;
  review: 'ai-draft' | 'approved';
}
/** A gap between `before` and `after` with options (indices into `options`; `answer` is the right one). */
interface Gap {
  before: string;
  after: string;
  options: string[];
  answer: number;
}
export type PackQuizItem =
  | (Base & Gap & { type: 'choose'; /** one note per option: why it fits or which confusion it is */ notes: QuizGloss[] })
  | (Base & Gap & { type: 'nuance'; /** the short situation, in the app language */ situation: QuizGloss; notes?: QuizGloss[] })
  | (Base & Gap & { type: 'particle'; notes?: QuizGloss[] })
  | (Base & { type: 'order'; before: string; after: string; /** in the right order */ pieces: string[]; /** index of the ★ position */ star: number })
  | (Base & { type: 'mistake'; /** whole tokens of the sentence */ parts: string[]; wrong: number; fix: string });
export type QuizType = PackQuizItem['type'];
export const QUIZ_TYPES: readonly QuizType[] = ['choose', 'nuance', 'order', 'particle', 'mistake'];

/** `content/quiz/quiz.json` of a pack; `join` glues order pieces and mistake parts (a space, or nothing). */
export interface PackQuiz {
  join: string;
  items: PackQuizItem[];
}

export type QuizAnswer = { choice: number } | { order: number[] } | { tap: number };

/** One question of a round; `shown` = display order of the options or pieces (indices into the item's list). */
export interface QuizQuestion {
  item: PackQuizItem;
  shown: number[];
}

export function quizCorrect(item: PackQuizItem, a: QuizAnswer): boolean {
  if (item.type === 'order') {
    if (!('order' in a) || a.order.length !== item.pieces.length || new Set(a.order).size !== a.order.length) return false;
    return item.pieces[a.order[item.star]!] === item.pieces[item.star];
  }
  if (item.type === 'mistake') return 'tap' in a && a.tap === item.wrong;
  return 'choice' in a && a.choice === item.answer;
}

function shuffle<T>(xs: readonly T[], rng: Rng): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng.next() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

const count = (it: PackQuizItem) => (it.type === 'order' ? it.pieces.length : it.type === 'mistake' ? 0 : it.options.length);

/**
 * Up to `n` (QUIZ.items) questions over met units: types taken in turn so the round mixes them, at most one question per
 * unit until every met unit has one, then further questions of the same units; option and piece order shuffled.
 */
export function buildQuizRound(i: { quiz: PackQuiz; metUnitIds: ReadonlySet<string>; rng: Rng; n?: number }): QuizQuestion[] {
  const n = i.n ?? QUIZ.items;
  const pool = new Map<QuizType, PackQuizItem[]>(QUIZ_TYPES.map((t) => [t, shuffle(i.quiz.items.filter((it) => it.type === t && i.metUnitIds.has(it.unitId)), i.rng)]));
  const picked: PackQuizItem[] = [];
  const units = new Set<string>();
  for (const fresh of [true, false]) {
    let progress = true;
    while (picked.length < n && progress) {
      progress = false;
      for (const t of shuffle(QUIZ_TYPES, i.rng)) {
        if (picked.length >= n) break;
        const list = pool.get(t)!;
        const k = list.findIndex((it) => !fresh || !units.has(it.unitId));
        if (k < 0) continue;
        const [it] = list.splice(k, 1);
        picked.push(it!);
        units.add(it!.unitId);
        progress = true;
      }
    }
  }
  return picked.map((item) => ({ item, shown: shuffle([...Array(count(item)).keys()], i.rng) }));
}

/** The unit's entry card that receives quiz evidence: W, else R (recognition-only grammar); active cards only. */
export function quizCard(cards: readonly CardRow[], unitId: string): CardRow | undefined {
  const own = cards.filter((c) => c.unitId === unitId && c.status === 'active');
  return own.find((c) => c.facet === 'W') ?? own.find((c) => c.facet === 'R');
}

const responseOf = (a: QuizAnswer) => ('choice' in a ? String(a.choice) : 'tap' in a ? String(a.tap) : a.order.join(','));

/** ADR-0061: one answer → one `quiz` event (Hard / Again at 0.5) and the card after FSRS, written together. */
export function quizEvent(i: { item: PackQuizItem; answer: QuizAnswer; card: CardRow; sched: SchedulerService; clock: Clock; rng: Rng; lang: string; deviceId: string; sessionId: string; profile: Profile; rtMs: number }): { event: ReviewEvent; card: CardRow } {
  const now = i.clock.now();
  const correct = quizCorrect(i.item, i.answer);
  const ev = evaluate({ kind: 'quiz', facet: i.card.facet, taskFormat: 'choice', correct, hintsUsed: 0, replays: 0, overridden: false, mode: 'screen' }, 'na', { sttCheckPassed: false });
  const dr = i.sched.retentionFor(i.profile, i.card.facet, 'ok');
  const applied = i.sched.apply(i.card, ev.rating!, now, dr);
  const event: ReviewEvent = {
    id: uuidv7(i.clock, i.rng),
    profileId: i.card.profileId,
    lang: i.lang,
    ts: now.getTime(),
    dayKey: i.clock.localDayKey(now),
    sessionId: i.sessionId,
    deviceId: i.deviceId,
    kind: 'quiz',
    unitId: i.card.unitId,
    facet: i.card.facet,
    taskType: `quiz.${i.item.type}`,
    contextId: i.item.id,
    mode: 'screen',
    taskFormat: 'choice',
    response: { choiceId: responseOf(i.answer) },
    correct,
    rtMs: i.rtMs,
    rating: ev.rating!,
    evidenceWeight: ev.weight,
    masteryEligible: false,
    fsrsBefore: snap(i.card),
    fsrsAfter: snap(applied.next),
    retrievabilityAtReview: applied.r,
    schedulerVersion: i.card.schedulerVersion,
    desiredRetention: dr,
  };
  return { event, card: applied.next };
}
