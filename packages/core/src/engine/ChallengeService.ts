// ALGORITHMS §26.2 jump-ahead challenge with probation ("test me out of this", "I know this") and §26.3 clean run
// before a deeper spiral pass. Pure: returns effects (KnowledgeEffects) and plans. Challenge events are
// `challenge` evidence (weight 1.0, never mastery-eligible); the only card change is the explicit seed on a pass and
// the probation reset. Nothing here can write `mastery` (golden rule 6).
import { CLEAN_RUN, EST_SEC, JUMP_AHEAD, PLACEMENT } from '../config/defaults';
import type { FacetCode, Rating } from '../model/enums';
import type { CardRow } from '../model/rows';
import type { Rng } from '../ports/platform';
import type { Evaluation, RtClass } from '../scheduler/EvidenceService';
import { orderForSession } from './FrontierSelector';
import { ancestorsWithDistance, cardSeed, type CardSeed, type GraphUnit, type KnowledgeWrite } from './KnowledgeEffects';
import { SKILL_OF, type ModelSkill } from './LearnerModel';

const DAY = 86_400_000;

// ---------------------------------------------------------------- scope and cooldown

export interface ChallengeScope {
  cluster?: string;
  band?: readonly [number, number];
  /** omitted = mixed across skills (production plus listening). */
  skill?: ModelSkill;
  /** "I know this" on a single unit (n = 1 item). */
  unitId?: string;
}

/** Stable key of a scope; the cooldown is per scope. */
export function scopeKey(s: ChallengeScope): string {
  if (s.unitId) return `unit:${s.unitId}|${s.skill ?? 'mixed'}`;
  return `cluster:${s.cluster ?? '*'}|band:${s.band ? `${s.band[0]}-${s.band[1]}` : '*'}|${s.skill ?? 'mixed'}`;
}

/** Cooldown JUMP_AHEAD.cooldownDays (7) per scope: 'later' with the time it becomes available again. */
export function challengeAvailability(lastChallengeAt: number | undefined, now: number): { ok: true } | { ok: false; availableAt: number } {
  if (lastChallengeAt === undefined) return { ok: true };
  const availableAt = lastChallengeAt + JUMP_AHEAD.cooldownDays * DAY;
  return now >= availableAt ? { ok: true } : { ok: false, availableAt };
}

// ---------------------------------------------------------------- building the set

export interface ChallengeUnit extends GraphUnit {
  difficulty: number;
  clusterId?: string;
  entryFacet: FacetCode;
  introduced: boolean;
  mastered: boolean;
  /** practice contexts never shown to the learner (§26.2: contexts never shown before). */
  unseenContexts?: readonly string[];
}

export interface ChallengeItem {
  unitId: string;
  clusterId?: string;
  difficulty: number;
  skill: ModelSkill;
  facet: FacetCode;
  contextId?: string;
}

export type ChallengeSet = { status: 'later'; availableAt: number } | { status: 'ready'; scopeKey: string; items: ChallengeItem[] };

const PRODUCTION_FACETS: ReadonlySet<FacetCode> = new Set(['W', 'S', 'V', 'P', 'H']);
const SKILL_FACET: Record<ModelSkill, FacetCode> = { reading: 'R', listening: 'L', written_production: 'W', spoken_production: 'S', spoken_interaction: 'V' };

/** Units of the scope (cluster ∩ band; a single unit for "I know this"). */
export function unitsInScope<T extends ChallengeUnit>(units: readonly T[], s: ChallengeScope): T[] {
  return units.filter((u) => {
    if (s.unitId) return u.id === s.unitId;
    if (s.cluster && u.clusterId !== s.cluster) return false;
    if (s.band && (u.difficulty < s.band[0] || u.difficulty > s.band[1])) return false;
    return true;
  });
}

/**
 * ADR-0101 (Practice review B6): the sentences a level test must not use. A context lists the units it features; one of
 * them above the top of the tested band (`max`) makes the whole sentence too hard for that level (a beginner level opened
 * with a news sentence about the economy). Contexts of units unknown to `difficultyOf` count as fine.
 */
export function contextsAboveBand(contexts: readonly { id: string; unitIds: readonly string[] }[], difficultyOf: (unitId: string) => number | undefined, max: number): string[] {
  return contexts.filter((c) => c.unitIds.some((u) => (difficultyOf(u) ?? 0) > max)).map((c) => c.id);
}

const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/**
 * §26.2 challenge(): cooldown check; then up to JUMP_AHEAD.itemsMax (15) items over the scope's units that are not
 * introduced or not mastered, stratified by difficulty (equal-size strata) and cluster (the least-used cluster in a
 * stratum wins, ties by rng), skills round-robin over production and listening when the scope is mixed. A scope
 * with fewer units uses them all. Order is mixed (rng) with ≤ MAX_CLUSTER_RUN same cluster in a row; no headers.
 */
export function buildChallenge(i: { scope: ChallengeScope; units: readonly ChallengeUnit[]; rng: Rng; now: number; lastChallengeAt?: number }): ChallengeSet {
  const avail = challengeAvailability(i.lastChallengeAt, i.now);
  if (!avail.ok) return { status: 'later', availableAt: avail.availableAt };
  const pool = unitsInScope(i.units, i.scope)
    .filter((u) => !u.introduced || !u.mastered)
    .sort((a, b) => a.difficulty - b.difficulty || byId(a, b));
  const n = i.scope.unitId ? Math.min(1, pool.length) : Math.min(JUMP_AHEAD.itemsMax, pool.length);
  const picked: ChallengeUnit[] = [];
  const clusterUse = new Map<string, number>();
  for (let k = 0; k < n; k++) {
    const stratum = pool.slice(Math.floor((k * pool.length) / n), Math.floor(((k + 1) * pool.length) / n));
    const use = (u: ChallengeUnit) => clusterUse.get(u.clusterId ?? '') ?? 0;
    const least = Math.min(...stratum.map(use));
    const cands = stratum.filter((u) => use(u) === least);
    const u = cands[Math.floor(i.rng.next() * cands.length)]!;
    picked.push(u);
    clusterUse.set(u.clusterId ?? '', use(u) + 1);
  }
  const skillsFor = (u: ChallengeUnit): ModelSkill[] => {
    if (i.scope.skill) return [i.scope.skill];
    const production = PRODUCTION_FACETS.has(u.entryFacet) ? SKILL_OF[u.entryFacet] : 'written_production';
    return [production, 'listening'];
  };
  const shuffled = shuffle(picked, i.rng);
  const items: ChallengeItem[] = shuffled.map((u, k) => {
    const opts = skillsFor(u);
    const skill = opts[k % opts.length]!;
    const facet = skill === SKILL_OF[u.entryFacet] ? u.entryFacet : SKILL_FACET[skill];
    const ctx = u.unseenContexts?.length ? u.unseenContexts[Math.floor(i.rng.next() * u.unseenContexts.length)] : undefined;
    return { unitId: u.id, difficulty: u.difficulty, skill, facet, ...(u.clusterId ? { clusterId: u.clusterId } : {}), ...(ctx ? { contextId: ctx } : {}) };
  });
  const ordered = orderForSession(items.map((it) => ({ unit: { ...(it.clusterId ? { clusterId: it.clusterId } : {}) }, it }))).map((x) => x.it);
  return { status: 'ready', scopeKey: scopeKey(i.scope), items: ordered };
}

function shuffle<T>(xs: readonly T[], rng: Rng): T[] {
  const out = [...xs];
  for (let k = out.length - 1; k > 0; k--) {
    const j = Math.floor(rng.next() * (k + 1));
    [out[k], out[j]] = [out[j]!, out[k]!];
  }
  return out;
}

// ---------------------------------------------------------------- scoring and effects

export interface ChallengeAnswer {
  unitId: string;
  difficulty: number;
  correct: boolean;
  sure: boolean;
  rt: RtClass;
}

/** An item counts only when correct, sure and not slow (§26.2). */
export const countsAsPassed = (a: ChallengeAnswer): boolean => a.correct && a.sure && a.rt !== 'slow';

export function scoreChallenge(answers: readonly ChallengeAnswer[]): { score: number; passed: boolean } {
  if (!answers.length) return { score: 0, passed: false };
  const score = answers.filter(countsAsPassed).length / answers.length;
  return { score, passed: score >= JUMP_AHEAD.pass - 1e-9 };
}

export interface QueuedIntroduction {
  unitId: string;
  /** introduce with the guess-first pretest (§26.1). */
  guessFirst: true;
  /** frontier selection weight multiplier until `until`. */
  frontierWeight: number;
  until: number;
}

export interface ChallengeOutcome {
  passed: boolean;
  score: number;
  /** entry cards seeded on probation (pass only). */
  seeds: CardSeed[];
  /** ancestors K = 0.75 (pass) / the unit's K = 0.85 for "I know this"; all raise-only, confidence 'low'. */
  knowledge: KnowledgeWrite[];
  /** fail only: missed units queued as guess-first introductions with frontier weight ×1.5 for 14 days. */
  queued: QueuedIntroduction[];
  /** i18n key of the learner-facing copy ("Not yet — these are the ones to look at" on fail). */
  copyKey?: 'challenge.notYet';
}

/**
 * §26.2 outcome. Pass (score ≥ 0.80): every not-yet-introduced unit of the scope with d ≤ the hardest passed item's d
 * gets its entry card seeded (Review, stability 10 d, seededBy 'challenge', probationUntil = now + 14 d) and the
 * ancestors of the seeded units outside the scope get K = 0.75 (source 'probe', confidence 'low', raise only).
 * For "I know this" (scope.unitId) a pass also gives the unit K = 0.85 (confidence 'low') in its entry skill.
 * Fail: nothing is lowered (θ moves only through the normal update of the `challenge` events); missed units that are
 * not introduced yet are queued as guess-first introductions. Introduced units are never re-seeded.
 */
export function challengeOutcome(i: { scope: ChallengeScope; units: readonly ChallengeUnit[]; answers: readonly ChallengeAnswer[]; now: number }): ChallengeOutcome {
  const { score, passed } = scoreChallenge(i.answers);
  if (!passed) {
    const missed = [...new Set(i.answers.filter((a) => !countsAsPassed(a)).map((a) => a.unitId))];
    const notIntroduced = new Set(i.units.filter((u) => !u.introduced).map((u) => u.id));
    const queued = missed.filter((id) => notIntroduced.has(id)).map((unitId): QueuedIntroduction => ({ unitId, guessFirst: true, frontierWeight: JUMP_AHEAD.missedFrontierWeight, until: i.now + JUMP_AHEAD.missedBoostDays * DAY }));
    return { passed, score, seeds: [], knowledge: [], queued, copyKey: 'challenge.notYet' };
  }
  const maxD = Math.max(...i.answers.filter(countsAsPassed).map((a) => a.difficulty));
  const scope = unitsInScope(i.units, i.scope);
  const seeded = scope.filter((u) => !u.introduced && u.difficulty <= maxD).sort(byId);
  const probationUntil = i.now + JUMP_AHEAD.probationDays * DAY;
  const seeds = seeded.map((u) => cardSeed(u.id, u.entryFacet, i.now, JUMP_AHEAD.seedStabilityDays, PLACEMENT.seedDifficulty, 'challenge', probationUntil));
  const scopeIds = new Set(scope.map((u) => u.id));
  const introduced = new Set(i.units.filter((u) => u.introduced).map((u) => u.id));
  const knowledge: KnowledgeWrite[] = [];
  const seen = new Set<string>();
  for (const u of seeded) {
    const skill = SKILL_OF[u.entryFacet];
    for (const a of [...ancestorsWithDistance(i.units, u.id).keys()].sort()) {
      const key = `${a}|${skill}`;
      if (scopeIds.has(a) || introduced.has(a) || seen.has(key)) continue;
      seen.add(key);
      knowledge.push({ unitId: a, skill, K: JUMP_AHEAD.ancestorK, mode: 'raise', source: 'probe', inferred: 1, confidence: 'low' });
    }
  }
  if (i.scope.unitId) {
    const u = scope[0];
    if (u && !u.introduced) knowledge.push({ unitId: u.id, skill: SKILL_OF[u.entryFacet], K: PLACEMENT.knowThisK, mode: 'raise', source: 'probe', inferred: 0, confidence: 'low' });
  }
  return { passed, score, seeds, knowledge, queued: [] };
}

// ---------------------------------------------------------------- probation

export interface ProbationResult {
  reset: boolean;
  /** the card reset to New (no seed, no probation, not introduced → full first-encounter sequence next time). */
  card?: CardRow;
  knowledge: KnowledgeWrite[];
}

/**
 * §26.2 during probation: reviews of a seeded card are normal reviews; a failure (rating 1) before probationUntil
 * resets that card to New, sets K = 0.3 for its skill and gives the unit the first-encounter sequence (§26.1) next
 * time. Other units keep their seed. Applies to cards seeded by a challenge (the only seeds with probation).
 */
export function probationReview(i: { card: CardRow; rating: Rating; ts: number }): ProbationResult {
  const c = i.card;
  const onProbation = c.seededBy === 'challenge' && c.probationUntil !== undefined && i.ts < c.probationUntil;
  if (!onProbation || i.rating !== 1) return { reset: false, knowledge: [] };
  const { seededBy: _s, probationUntil: _p, introducedAt: _i, lastReview: _l, ...rest } = c;
  const card: CardRow = { ...rest, state: 0, due: i.ts, stability: 0, difficulty: 0, elapsedDays: 0, scheduledDays: 0, reps: 0, lapses: 0, learningSteps: 0, updatedAt: i.ts };
  return { reset: true, card, knowledge: [{ unitId: c.unitId, skill: SKILL_OF[c.facet], K: JUMP_AHEAD.probationFailK, mode: 'set', source: 'probe', inferred: 0, confidence: 'normal' }] };
}

// ---------------------------------------------------------------- §26.3 clean run

/**
 * The clean run is inserted only right before the FIRST introduction of a unit with `spiralOf`, and not when the
 * learner tapped "Show it anyway". While a postponement runs, the deeper pass is not offered (`deeperPassAllowed`).
 */
export function needsCleanRun(i: { unit: { spiralOf?: string | null }; introduced: boolean; showAnyway?: boolean }): boolean {
  return !!i.unit.spiralOf && !i.introduced && !i.showAnyway;
}

/** Whether the deeper pass may be introduced now ("Show it anyway" always may; a postponement holds it back). */
export function deeperPassAllowed(i: { now: number; postponedUntil?: number; showAnyway?: boolean }): boolean {
  return !!i.showAnyway || i.postponedUntil === undefined || i.now >= i.postponedUntil;
}

export interface CleanRunItem {
  unitId: string;
  facet: FacetCode;
  contextId?: string;
}
export interface CleanRunBlock {
  kind: 'clean-run';
  seconds: number;
  items: CleanRunItem[];
  /** single thread: events are normal reviews but never mastery-eligible (§8.1 rule 6). */
  mixed: false;
}

/**
 * 2-minute block of 4–6 quick typed items over the earlier pass(es): n = min(itemsMax, seconds / EST_SEC.W), spread
 * round-robin over the earlier units, each with a different context where one is available (mixed contexts).
 */
export function buildCleanRun(i: { earlier: readonly { unitId: string; contexts?: readonly string[] }[]; rng: Rng }): CleanRunBlock {
  const n = Math.max(CLEAN_RUN.itemsMin, Math.min(CLEAN_RUN.itemsMax, Math.floor(CLEAN_RUN.seconds / EST_SEC.W)));
  const items: CleanRunItem[] = [];
  if (i.earlier.length) {
    const pools = i.earlier.map((e) => ({ unitId: e.unitId, ctx: shuffle(e.contexts ?? [], i.rng) }));
    for (let k = 0; k < n; k++) {
      const p = pools[k % pools.length]!;
      const ctx = p.ctx.shift();
      items.push({ unitId: p.unitId, facet: 'W', ...(ctx ? { contextId: ctx } : {}) });
    }
  }
  return { kind: 'clean-run', seconds: CLEAN_RUN.seconds, items, mixed: false };
}

export type CleanRunResult = { clean: true; introduceNow: true } | { clean: false; introduceNow: false; postponedUntil: number; requeue: string[] };

/** Clean = every item correct, sure and not slow. Not clean → postpone 2 days and re-queue the missed earlier items. */
export function judgeCleanRun(answers: readonly Pick<ChallengeAnswer, 'unitId' | 'correct' | 'sure' | 'rt'>[], now: number): CleanRunResult {
  const ok = (a: Pick<ChallengeAnswer, 'correct' | 'sure' | 'rt'>) => a.correct && a.sure && a.rt !== 'slow';
  if (answers.every(ok)) return { clean: true, introduceNow: true };
  return { clean: false, introduceNow: false, postponedUntil: now + CLEAN_RUN.postponeDays * DAY, requeue: [...new Set(answers.filter((a) => !ok(a)).map((a) => a.unitId))] };
}

/** Clean-run events are normal reviews (FSRS moves, rating kept) but never mastery-eligible. */
export function cleanRunEvaluation(e: Evaluation): Evaluation {
  return { ...e, masteryEligible: false };
}
