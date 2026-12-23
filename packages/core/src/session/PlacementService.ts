// M4 wiring of ALGORITHMS §6.4 full placement (10 / 20 / 40 minutes over skill and cluster cells) and §26.2
// jump-ahead challenges ("Test me out of this", "I know this") to the repositories. The pure rules live in
// engine/ProbeService and engine/ChallengeService; this service loads, asks SeedRunner for tasks and writes the
// effects (probe / challenge events, knowledge rows, seeded cards). Nothing here writes `mastery` (golden rule 6).
import { PLACEMENT } from '../config/defaults';
import type { FacetCode } from '../model/enums';
import type { ReviewEvent } from '../model/events';
import type { CardRow, ChallengeRow } from '../model/rows';
import type { CheckMode, LanguagePack, PackManifestLite } from '../ports/pack';
import type { Clock, Rng } from '../ports/platform';
import type { Repos } from '../ports/repositories';
import { evaluate, rtClass, type Grade, type RtClass } from '../scheduler/EvidenceService';
import { schedulerVersion } from '../scheduler/SchedulerService';
import { uuidv7 } from '../util/ids';
import { foldMastery } from '../engine/MasteryService';
import { orderCells, planPlacement, resolveCell, type PlacementPlan, type PlannedCell } from '../engine/ProbeService';
import { buildChallenge, challengeOutcome, contextsAboveBand, scopeKey, type ChallengeAnswer, type ChallengeItem, type ChallengeOutcome, type ChallengeScope, type ChallengeUnit } from '../engine/ChallengeService';
import type { CardSeed } from '../engine/KnowledgeEffects';
import { nextProbe, type ProbeAnswer } from '../engine/MiniPlacement';
import { rulerTicks } from '../engine/ProgressSummary';
import { entryFacet, introduceUnit, type RecallTask, type SeedUnit } from './SeedSession';
import { seedUnitOf, type SeedRunner } from './SeedRunner';

/** Units a skill cell may probe: W needs an active (typed) form; R needs a gloss. */
const probeEligible = (u: SeedUnit, facet: FacetCode): boolean => (facet === 'W' ? !u.recognitionOnly && u.kind !== 'chunk' : Object.keys(u.glosses ?? {}).length > 0);
/** Skills whose items the seed renderers can show on screen (typed cloze W, meaning recall R). */
const SCREEN_SKILLS = ['written_production', 'reading'] as const;

export interface ChallengeTask {
  item: ChallengeItem;
  task: RecallTask;
}
export type ChallengeStart = { status: 'later'; availableAt: number } | { status: 'ready'; scopeKey: string; items: ChallengeTask[] } | { status: 'empty' };

/**
 * Seeds known items (probe, challenge, ADR-0108 Revise): the seeded facet in Review; the unit's other facets start locked
 * and unlock from it (§2.3). A unit that has any card is never touched; no `introducedAt` (§15 budget).
 */
export function seededCards(units: readonly SeedUnit[], cards: readonly CardRow[], seeds: readonly CardSeed[], profileId: string, now: number): CardRow[] {
  const have = new Set(cards.map((c) => c.unitId));
  const out: CardRow[] = [];
  for (const s of seeds) {
    const u = units.find((x) => x.id === s.unitId);
    if (!u || have.has(u.id)) continue; // existing cards are never touched by a probe or challenge
    have.add(u.id);
    for (const c of introduceUnit(u, profileId, new Date(now))) {
      const { introducedAt: _i, ...rest } = c; // a seed is not a new item learned today (§15 budget)
      out.push(
        c.facet === s.facet
          ? { ...rest, status: 'active', state: 2, stability: s.stability, difficulty: s.difficulty, due: s.due, lastReview: now, reps: 1, scheduledDays: Math.round(s.stability), seededBy: s.seededBy, ...(s.probationUntil !== undefined ? { probationUntil: s.probationUntil } : {}), updatedAt: now }
          : { ...rest, status: rest.status === 'active' ? 'locked' : rest.status }, // other facets unlock from the seeded one (§2.3)
      );
    }
  }
  return out;
}

export class PlacementService {
  constructor(
    private readonly repos: Repos,
    private readonly runner: SeedRunner,
    private readonly clock: Clock,
    private readonly rng: Rng,
  ) {}

  // ---------------------------------------------------------------- §6.4 placement

  /**
   * §6.4 plan for 10 / 20 / 40 minutes: the two global skill cells first, then cluster cells (easiest cluster first)
   * for the skills the seed renderers show. Transfer re-ordering (§23 probeOrder) joins when the transfer profile is
   * stored; until then the pack order stands.
   */
  async plan(args: { lang: string; minutes: number; vocabTest?: boolean }): Promise<PlacementPlan> {
    const repo = await this.repos.lang(args.lang);
    const units = (await repo.listUnits()).map(seedUnitOf);
    const clusters = new Map<string, number[]>();
    for (const u of units) if (u.clusterId) clusters.set(u.clusterId, [...(clusters.get(u.clusterId) ?? []), u.difficulty ?? 0]);
    const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    const byEase = [...clusters].sort((a, b) => mean(a[1]) - mean(b[1]) || (a[0] < b[0] ? -1 : 1)).map(([c]) => c);
    const cells = [...SCREEN_SKILLS.map((s) => ({ key: `skill:${s}` })), ...byEase.flatMap((c) => SCREEN_SKILLS.map((s) => ({ key: `cluster:${c}|${s}` })))];
    return planPlacement({ minutes: args.minutes, cells: orderCells(cells, []), ...(args.vocabTest ? { vocabTest: true } : {}) });
  }

  /** Next item of one cell; `asked` = the units this cell already asked (in order). Undefined = the cell is done. */
  async next(args: { profileId: string; lang: string; manifest: PackManifestLite; cell: PlannedCell; asked: string[]; sessionId: string; supportLangs: string[] }): Promise<{ task: RecallTask } | undefined> {
    const skill = args.cell.skill;
    if (skill !== 'written_production' && skill !== 'reading') return undefined;
    if (args.cell.key.startsWith('skill:')) return this.runner.probeNext({ profileId: args.profileId, lang: args.lang, manifest: args.manifest, skill, sessionId: args.sessionId, supportLangs: args.supportLangs, asked: args.asked, budget: args.cell.budgetItems });
    const cluster = args.cell.key.slice('cluster:'.length, args.cell.key.lastIndexOf('|'));
    const repo = await this.repos.lang(args.lang);
    const { units, events, model, unitOf } = await this.runner.modelFor(repo, args.profileId, args.lang, args.manifest);
    const facet = args.cell.facet;
    const inSession = events.filter((e) => e.kind === 'probe' && e.sessionId === args.sessionId);
    const elsewhere = new Set(inSession.filter((e) => !args.asked.includes(e.unitId)).map((e) => e.unitId));
    const thread = units.filter((u) => u.clusterId === cluster && !elsewhere.has(u.id) && probeEligible(u, facet));
    const history: ProbeAnswer[] = inSession
      .filter((e) => e.facet === facet && args.asked.includes(e.unitId))
      .sort((a, b) => a.ts - b.ts)
      .map((e) => ({ unitId: e.unitId, dEff: model.dEff(unitOf(e.unitId) ?? { id: e.unitId, difficulty: 0 }, facet), correct: !!e.correct, sure: e.confidence === 'sure' }));
    const probeUnits = thread.map((u) => ({ id: u.id, dEff: model.dEff(unitOf(u.id)!, facet) }));
    const skipped = new Set<string>();
    for (let guard = 0; guard < 5; guard++) {
      const pick = nextProbe({ units: probeUnits.filter((u) => !skipped.has(u.id)), history, p0: (u) => model.predict(unitOf(u.id)!, facet, 'typed'), budget: args.cell.budgetItems });
      if (!pick) return undefined;
      const t = await this.runner.taskForUnit({ profileId: args.profileId, lang: args.lang, unit: thread.find((u) => u.id === pick.id)!, facet, supportLangs: args.supportLangs });
      if (t) return { task: t };
      skipped.add(pick.id);
    }
    return undefined;
  }

  /**
   * §6.4 after a cell: ancestors of correct-and-sure answers get K 0.85 / 0.75 (raise), descendants of misses are
   * capped at 0.3, and each success seeds its probed facet card (Review, 10 d) when the unit has no card yet.
   */
  async finishCell(args: { profileId: string; lang: string; cell: PlannedCell; asked: string[]; sessionId: string }): Promise<{ seeded: number; inferred: number }> {
    const repo = await this.repos.lang(args.lang);
    const [rows, events, cards] = await Promise.all([repo.listUnits(), repo.listEvents(args.profileId), repo.listCards(args.profileId)]);
    const units = rows.map(seedUnitOf);
    const history: ProbeAnswer[] = events
      .filter((e) => e.kind === 'probe' && e.sessionId === args.sessionId && e.facet === args.cell.facet && args.asked.includes(e.unitId))
      .map((e) => ({ unitId: e.unitId, dEff: 0, correct: !!e.correct, sure: e.confidence === 'sure' }));
    const now = this.clock.now().getTime();
    const res = resolveCell({ graph: units, history, skill: args.cell.skill, facet: args.cell.facet, now });
    await this.runner.applyKnowledge(repo, args.profileId, res.knowledge);
    const seeded = await this.seed(args.lang, args.profileId, units, cards, res.seeds, now);
    return { seeded, inferred: res.inferred.length };
  }

  private async seed(lang: string, profileId: string, units: SeedUnit[], cards: CardRow[], seeds: readonly CardSeed[], now: number): Promise<number> {
    const out = seededCards(units, cards, seeds, profileId, now);
    if (out.length) await (await this.repos.lang(lang)).putCards(out);
    return new Set(out.map((c) => c.unitId)).size;
  }

  // ---------------------------------------------------------------- §26.2 challenges

  /** "Test me out of this" scopes above the learner's writing position: the next (up to 3) pack level steps. */
  async challengeScopes(args: { profileId: string; lang: string; manifest: PackManifestLite }): Promise<{ label: string; band: [number, number] }[]> {
    const levels = await this.runner.levels(args);
    const pos = levels.written_production.position;
    const ticks = rulerTicks(args.manifest.levels);
    const out: { label: string; band: [number, number] }[] = [];
    for (let k = 0; k < ticks.length && out.length < 3; k++) {
      const t = ticks[k]!;
      const to = ticks[k + 1]?.position ?? args.manifest.frontier.thetaMax;
      if (to <= pos) continue;
      out.push({ label: t.label, band: [t.position, to] });
    }
    return out;
  }

  /** §26.2 challenge set (written production: the typed renderer) or 'later' during the 7-day cooldown of the scope. */
  async startChallenge(args: { profileId: string; lang: string; manifest: PackManifestLite; scope: ChallengeScope; supportLangs: string[] }): Promise<ChallengeStart> {
    const scope: ChallengeScope = { ...args.scope, skill: 'written_production' };
    const repo = await this.repos.lang(args.lang);
    const [rows, events, cards, past] = await Promise.all([repo.listUnits(), repo.listEvents(args.profileId), repo.listCards(args.profileId), repo.listChallenges(args.profileId)]);
    const units = this.challengeUnits(rows.map(seedUnitOf), events, cards);
    const key = scopeKey(scope);
    const last = past.filter((c) => c.scopeKey === key).reduce<number | undefined>((m, c) => (m === undefined || c.ts > m ? c.ts : m), undefined);
    const set = buildChallenge({ scope, units, rng: this.rng.fork('challenge'), now: this.clock.now().getTime(), ...(last !== undefined ? { lastChallengeAt: last } : {}) });
    if (set.status === 'later') return set;
    const byId = new Map(rows.map((r) => [r.id, seedUnitOf(r)]));
    const items: ChallengeTask[] = [];
    const top = args.scope.band?.[1];
    const later: ChallengeItem[] = [];
    for (const item of set.items) {
      const unit = byId.get(item.unitId);
      if (!unit || (item.facet !== 'W' && item.facet !== 'R')) continue;
      // a level test asks in sentences of its own level (ADR-0101); an item with none is kept for a fallback round
      const avoid = top === undefined ? [] : contextsAboveBand(await repo.contextsForUnit(unit.id), (id) => byId.get(id)?.difficulty, top);
      const task = await this.runner.taskForUnit({ profileId: args.profileId, lang: args.lang, unit, facet: item.facet, supportLangs: args.supportLangs, preferUnseen: true, ...(avoid.length ? { avoid } : {}) });
      if (task) items.push({ item, task });
      else if (avoid.length) later.push(item);
    }
    // too few items of the level's own sentences: the rest are asked as before rather than ending in an empty test
    if (items.length < 5)
      for (const item of later) {
        const unit = byId.get(item.unitId)!;
        const task = await this.runner.taskForUnit({ profileId: args.profileId, lang: args.lang, unit, facet: item.facet as 'W' | 'R', supportLangs: args.supportLangs, preferUnseen: true });
        if (task) items.push({ item, task });
      }
    return items.length ? { status: 'ready', scopeKey: set.scopeKey, items } : { status: 'empty' };
  }

  private challengeUnits(units: SeedUnit[], events: ReviewEvent[], cards: CardRow[]): ChallengeUnit[] {
    const mastery = foldMastery(events, (ts) => this.clock.localDayKey(new Date(ts)));
    const introduced = new Set(cards.map((c) => c.unitId));
    return units
      .filter((u) => probeEligible(u, 'W'))
      .map((u) => ({
        id: u.id,
        ...(u.prereqs ? { prereqs: u.prereqs } : {}),
        ...(u.spiralOf ? { spiralOf: u.spiralOf } : {}),
        difficulty: u.difficulty ?? 0,
        ...(u.clusterId ? { clusterId: u.clusterId } : {}),
        entryFacet: entryFacet(u),
        introduced: introduced.has(u.id),
        mastered: mastery.get(`${u.id}|${entryFacet(u)}`)?.masteredAt !== undefined,
      }));
  }

  /** One challenge answer: a `challenge` event (weight 1.0, no rating, never mastery-eligible); returns the scored answer. */
  async answerChallenge(args: { item: ChallengeItem; task: RecallTask; pack: LanguagePack; profileId: string; sessionId: string; response: string | null; confidence?: 'sure' | 'unsure'; rtMs: number; mode?: CheckMode }): Promise<ChallengeAnswer> {
    const lang = args.pack.manifest.lang;
    const repo = await this.repos.lang(lang);
    await this.runner.loadCues(args.pack);
    const correct = args.response !== null && this.runner.check(args.task, args.pack, args.response, args.mode).correct;
    const confidence = args.response !== null ? args.confidence : undefined;
    const grade: Grade = { kind: 'challenge', facet: args.task.facet, taskFormat: 'typedShort', correct, ...(confidence ? { confidence } : {}), rtMs: args.rtMs, hintsUsed: 0, replays: 0, overridden: false, mode: 'screen' };
    const rt: RtClass = rtClass(grade, { n: 0, median: 0, q25: 0, q90: 0 }, (args.response ?? '').length);
    const ev = evaluate(grade, rt, { sttCheckPassed: false });
    const now = this.clock.now();
    const event: ReviewEvent = {
      id: uuidv7(this.clock, this.rng),
      profileId: args.profileId,
      lang,
      ts: now.getTime(),
      dayKey: this.clock.localDayKey(now),
      sessionId: args.sessionId,
      deviceId: await this.runner.deviceId(),
      kind: 'challenge',
      unitId: args.task.unitId,
      facet: args.task.facet,
      taskType: args.task.taskType,
      contextId: args.task.contextId,
      mode: 'screen',
      taskFormat: 'typedShort',
      response: { text: args.response ?? '' },
      correct,
      ...(confidence ? { confidence } : {}),
      rtMs: args.rtMs,
      evidenceWeight: ev.weight,
      masteryEligible: false,
      schedulerVersion: schedulerVersion(),
    };
    await repo.recordReview(event, []);
    return { unitId: args.item.unitId, difficulty: args.item.difficulty, correct, sure: confidence === 'sure', rt };
  }

  /**
   * §26.2 outcome: pass (≥ 80 % correct, sure and not slow) seeds the scope's not-yet-introduced units up to the
   * hardest passed difficulty on a 14-day probation and raises their outside ancestors (K 0.75, low confidence);
   * a fail lowers nothing and lists the missed units. The challenge row starts the scope's 7-day cooldown.
   */
  async finishChallenge(args: { profileId: string; lang: string; scope: ChallengeScope; scopeKey: string; answers: ChallengeAnswer[] }): Promise<ChallengeOutcome & { missed: string[] }> {
    const scope: ChallengeScope = { ...args.scope, skill: 'written_production' };
    const repo = await this.repos.lang(args.lang);
    const [rows, events, cards] = await Promise.all([repo.listUnits(), repo.listEvents(args.profileId), repo.listCards(args.profileId)]);
    const units = rows.map(seedUnitOf);
    const now = this.clock.now().getTime();
    const out = challengeOutcome({ scope, units: this.challengeUnits(units, events, cards), answers: args.answers, now });
    await this.runner.applyKnowledge(repo, args.profileId, out.knowledge);
    await this.seed(args.lang, args.profileId, units, cards, out.seeds, now);
    const probationUntil = out.seeds[0]?.probationUntil;
    const row: ChallengeRow = { id: uuidv7(this.clock, this.rng), profileId: args.profileId, scopeKey: args.scopeKey, ts: now, itemIds: args.answers.map((a) => a.unitId), score: out.score, passed: out.passed, ...(probationUntil !== undefined ? { probationUntil } : {}) };
    await repo.putChallenge(row);
    const missed = [...new Set(args.answers.filter((a) => !(a.correct && a.sure && a.rt !== 'slow')).map((a) => a.unitId))];
    return { ...out, missed };
  }
}

/** Placement minutes offered (§6.4); the 5-minute quick check (§6.4a) stays available beside them. */
export const PLACEMENT_MINUTES = PLACEMENT.minutes;
