// ADR-0064 focused rounds outside the session plan (like the grammar quiz and the challenge): the "Your mistakes" list,
// "Practise these" (each missed unit again in ANOTHER context) and the Library level rounds (met units of one level).
// Answers go through SeedRunner.submit, so grading, FSRS, §26.4 and §14 are the normal ones; a round from one cluster
// is not a mixed block and is never mastery-eligible (§8.1 rule 6). Nothing here stores anything new.
import { DRILL, REVISE } from '../config/defaults';
import { deriveMistakes, isMixedBlock, mistakeRoundPlan, type MistakeGroup } from '../engine/Mistakes';
import { planRevise, type ReviseCandidate } from '../engine/Revise';
import { levelUnitIds, type LevelPart, type LibraryLevelBand } from '../library/Library';
import type { ReviewEvent } from '../model/events';
import type { CardRow, ContentUnitRow } from '../model/rows';
import { ContentUnavailable, isContentUnavailable } from '../ports/content';
import type { Clock, Rng } from '../ports/platform';
import type { LangRepo, Repos } from '../ports/repositories';
import type { SchedulerService } from '../scheduler/SchedulerService';
import { uuidv7 } from '../util/ids';
import { buildRecallTask, entryFacet, type RecallTask, type SessionStep } from './SeedSession';
import { introOf, seedUnitOf, type SeedRunner, type UnitIntro } from './SeedRunner';

/** The jump-ahead band of one level (§26.2 `ChallengeScope.band`, inclusive): above the previous level's `upTo`, up to its own (the last one open-ended to `top`). */
export function levelBand(label: string, levels: readonly LibraryLevelBand[], top: number): [number, number] {
  const sorted = [...levels].sort((a, b) => a.upTo - b.upTo);
  const k = sorted.findIndex((l) => l.label === label);
  const lo = k > 0 ? sorted[k - 1]!.upTo + 0.001 : 0;
  const hi = k === sorted.length - 1 ? Math.max(top, sorted[k]!.upTo) : (sorted[k]?.upTo ?? top);
  return [Math.round(lo * 1000) / 1000, hi];
}

export interface MistakeLine {
  typed: string;
  /** The learner answered "I don't know" (or left it blank). */
  dontKnow?: true;
  ts: number;
  /** The question as it was asked, rebuilt from the pack (sentence, gap, every accepted answer). */
  task?: RecallTask;
}

export interface MistakeView {
  unitId: string;
  kind: string;
  /** Headline and the one-line "why" (the unit's meaning in the app language). */
  intro: UnitIntro;
  status: MistakeGroup['status'];
  lastTs: number;
  misses: MistakeLine[];
}

export interface Round {
  sessionId: string;
  steps: SessionStep[];
  /** ≥ 2 clusters: a mixed block (eligible recalls possible); else every answer is never eligible. */
  mixed: boolean;
}

export interface ReviseRound extends Round {
  /** Units met (an active entry card), whatever their strength. */
  met: number;
  /** Of those, how many are worth revising now (not strong yet, or with an open mistake). */
  useful: number;
  /** Headline and meaning of each unit in the round, for the end-of-round fact. */
  labels: Record<string, UnitIntro>;
}

const MISSES_SHOWN = 3;

export class DrillService {
  constructor(
    private readonly repos: Repos,
    private readonly runner: SeedRunner,
    private readonly sched: SchedulerService,
    private readonly clock: Clock,
    private readonly rng: Rng,
  ) {
    // ADR-0097: the next Revise round is prepared with the next lesson, so Practice opens with a card at once
    runner.addKeepSource(async (a) => {
      const repo = await this.repos.lang(a.lang);
      const [events, rows, cards] = await Promise.all([repo.listEvents(a.profileId), repo.listUnits(), repo.listCards(a.profileId)]);
      return planRevise(this.reviseCandidates(rows, cards, events), REVISE.items).map((c) => c.unitId);
    });
  }

  /** The Revise candidates: every met unit (an active entry card) with its retrievability and open mistakes. */
  private reviseCandidates(rows: readonly ContentUnitRow[], cards: readonly CardRow[], events: readonly ReviewEvent[]): ReviseCandidate[] {
    const now = this.clock.now();
    const open = new Map(deriveMistakes(events, now.getTime()).filter((g) => g.status === 'open').map((g) => [g.unitId, g]));
    const cands: ReviseCandidate[] = [];
    for (const row of rows) {
      const u = seedUnitOf(row);
      const card = cards.find((c) => c.unitId === row.id && c.facet === entryFacet(u) && c.status === 'active');
      if (!card) continue;
      const g = open.get(row.id);
      cands.push({ unitId: row.id, facet: card.facet, r: this.sched.retrievability(card, now), open: !!g, avoid: g ? [...new Set([...g.open, ...g.fixed].filter((m) => m.facet === card.facet && m.contextId !== undefined).map((m) => m.contextId!))] : [] });
    }
    return cands;
  }

  /** The list: open groups with their latest misses (what was written, the right forms), then the fixed ones. */
  async mistakes(a: { profileId: string; lang: string; supportLangs: string[]; grammarFormLang?: string }): Promise<MistakeView[]> {
    const repo = await this.repos.lang(a.lang);
    const [events, rows] = await Promise.all([repo.listEvents(a.profileId), repo.listUnits()]);
    const byId = new Map(rows.map((r) => [r.id, r]));
    const out: MistakeView[] = [];
    for (const g of deriveMistakes(events, this.clock.now().getTime())) {
      const row = byId.get(g.unitId);
      if (!row) continue;
      const contexts = new Map((await repo.contextsForUnit(g.unitId).catch(() => [])).map((c) => [c.id, c]));
      const u = seedUnitOf(row);
      const misses = (g.status === 'open' ? g.open : g.fixed).slice(0, MISSES_SHOWN).map((m): MistakeLine => {
        const ctx = m.contextId !== undefined ? contexts.get(m.contextId) : undefined;
        return { typed: m.typed, ...(m.dontKnow ? { dontKnow: true as const } : {}), ts: m.ts, ...(ctx ? { task: buildRecallTask(u, m.facet, ctx, a.supportLangs) } : {}) };
      });
      out.push({ unitId: g.unitId, kind: row.kind, intro: introOf(row, a.supportLangs, a.grammarFormLang), status: g.status, lastTs: g.lastTs, misses });
    }
    return out;
  }

  /** "Practise these": each open unit once, in a practice context it was never missed in (nor one with the same sentence). */
  async mistakeRound(a: { profileId: string; lang: string; supportLangs: string[]; max?: number }): Promise<Round> {
    const repo = await this.repos.lang(a.lang);
    const [events, rows, cards] = await Promise.all([repo.listEvents(a.profileId), repo.listUnits(), repo.listCards(a.profileId)]);
    const byId = new Map(rows.map((r) => [r.id, r]));
    const plans = mistakeRoundPlan(deriveMistakes(events, this.clock.now().getTime()), a.max ?? DRILL.items).filter((p) => byId.has(p.unitId) && cards.some((c) => c.unitId === p.unitId && c.facet === p.facet && c.status === 'active'));
    const steps = await this.collect(repo, plans, a.max ?? DRILL.items, async (p) => {
      const row = byId.get(p.unitId)!;
      const contexts = await repo.contextsForUnit(p.unitId);
      const missedText = new Set(contexts.filter((c) => p.avoid.includes(c.id)).map((c) => c.text.normalize('NFC').trim()));
      const avoid = contexts.filter((c) => p.avoid.includes(c.id) || missedText.has(c.text.normalize('NFC').trim())).map((c) => c.id);
      const task = await this.runner.taskForUnit({ profileId: a.profileId, lang: a.lang, unit: seedUnitOf(row), facet: p.facet, supportLangs: a.supportLangs, avoid });
      return task ? { task } : undefined;
    });
    return this.round(steps, byId);
  }

  /** A Library level round: met units of the level and part (an active entry card), weakest first. */
  async levelRound(a: { profileId: string; lang: string; supportLangs: string[]; levels: readonly LibraryLevelBand[]; label: string; part: LevelPart; max?: number }): Promise<Round & { met: number; notMet: number }> {
    const repo = await this.repos.lang(a.lang);
    const [rows, cards] = await Promise.all([repo.listUnits(), repo.listCards(a.profileId)]);
    const byId = new Map(rows.map((r) => [r.id, r]));
    const now = this.clock.now();
    const ids = levelUnitIds(rows, a.levels, a.label, a.part);
    const met = ids
      .map((id) => {
        const u = seedUnitOf(byId.get(id)!);
        const card = cards.find((c) => c.unitId === id && c.facet === entryFacet(u) && c.status === 'active');
        return card ? { u, card, r: this.sched.retrievability(card, now) } : undefined;
      })
      .filter((x) => x !== undefined)
      .sort((x, y) => x.r - y.r || (x.u.id < y.u.id ? -1 : 1));
    const steps = await this.collect(repo, met.map((m) => ({ ...m, unitId: m.u.id })), a.max ?? DRILL.items, async (m) => {
      const task = await this.runner.taskForUnit({ profileId: a.profileId, lang: a.lang, unit: m.u, facet: m.card.facet, supportLangs: a.supportLangs });
      return task ? { task } : undefined;
    });
    const introduced = new Set(cards.map((c) => c.unitId));
    return { ...this.round(steps, byId), met: met.length, notMet: ids.filter((id) => !introduced.has(id)).length };
  }

  /**
   * ADR-0096 Revise: one round over everything met (an active entry card of any level, words and grammar), weakest first
   * by retrievability, open mistakes mixed in (another sentence than the one missed), a unit once, never a new unit.
   * `met` = units met, `useful` = how many of them are worth revising now (0 → say so, do not drill strong items).
   */
  async reviseRound(a: { profileId: string; lang: string; supportLangs: string[]; grammarFormLang?: string; max?: number }): Promise<ReviseRound> {
    const repo = await this.repos.lang(a.lang);
    const [events, rows, cards] = await Promise.all([repo.listEvents(a.profileId), repo.listUnits(), repo.listCards(a.profileId)]);
    const byId = new Map(rows.map((r) => [r.id, r]));
    const cands = this.reviseCandidates(rows, cards, events);
    const met = cands.length;
    const plan = planRevise(cands, a.max ?? REVISE.items);
    const labels: Record<string, UnitIntro> = {};
    const steps = await this.collect(
      repo,
      plan,
      a.max ?? REVISE.items,
      async (p) => {
        const row = byId.get(p.unitId)!;
        const contexts = await repo.contextsForUnit(p.unitId);
        const missedText = new Set(contexts.filter((c) => p.avoid.includes(c.id)).map((c) => c.text.normalize('NFC').trim()));
        const avoid = contexts.filter((c) => p.avoid.includes(c.id) || missedText.has(c.text.normalize('NFC').trim())).map((c) => c.id);
        const task = await this.runner.taskForUnit({ profileId: a.profileId, lang: a.lang, unit: seedUnitOf(row), facet: p.facet, supportLangs: a.supportLangs, ...(avoid.length ? { avoid } : {}) });
        if (!task) return undefined;
        labels[p.unitId] = introOf(row, a.supportLangs, a.grammarFormLang);
        return { task };
      },
      () => planRevise(cands, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER),
    );
    const useful = planRevise(cands, Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER).length;
    return { ...this.round(steps, byId), met, useful, labels };
  }

  /** ADR-0096: how many units the learner has met (an active entry card); the Practice entry is hidden at 0. */
  async metCount(a: { profileId: string; lang: string }): Promise<number> {
    const repo = await this.repos.lang(a.lang);
    const [rows, cards] = await Promise.all([repo.listUnits(), repo.listCards(a.profileId)]);
    const active = new Set(cards.filter((c) => c.status === 'active').map((c) => `${c.unitId}|${c.facet}`));
    return rows.filter((r) => active.has(`${r.id}|${entryFacet(seedUnitOf(r))}`)).length;
  }

  /** ADR-0096: the one later retry of a missed item, in another sentence than the one just answered (none when it has no other). */
  async reviseRetry(a: { profileId: string; lang: string; supportLangs: string[]; unitId: string; facet: SessionStep['task']['facet']; contextId: string }): Promise<SessionStep | undefined> {
    const repo = await this.repos.lang(a.lang);
    const row = (await repo.listUnits()).find((r) => r.id === a.unitId);
    if (!row) return undefined;
    const contexts = await repo.contextsForUnit(a.unitId);
    const was = contexts.find((c) => c.id === a.contextId)?.text.normalize('NFC').trim();
    const avoid = contexts.filter((c) => c.id === a.contextId || (was !== undefined && c.text.normalize('NFC').trim() === was)).map((c) => c.id);
    const task = await this.runner.taskForUnit({ profileId: a.profileId, lang: a.lang, unit: seedUnitOf(row), facet: a.facet, supportLangs: a.supportLangs, avoid });
    return task ? { task, reask: true } : undefined;
  }

  /**
   * ADR-0097: the units were chosen from the FULL unit index (so the choice is the same as with every sentence on the
   * device); here their sentences are made available: the pieces of the first `max` units in one request batch, then the
   * steps are built in order. Offline (the batch fails) the units whose sentences are on the device come first and a unit
   * that cannot be built is skipped for the next candidate; only when nothing fits is ContentUnavailable raised (the calm line).
   * `more` supplies further candidates for that case (never asked for online).
   */
  private async collect<T extends { unitId: string }>(repo: LangRepo, ordered: readonly T[], max: number, build: (t: T) => Promise<SessionStep | undefined>, more?: () => readonly T[]): Promise<SessionStep[]> {
    let list: readonly T[] = ordered;
    const online = await repo.warmUnits(ordered.slice(0, max).map((x) => x.unitId)).then(() => true, () => false);
    if (!online) {
      if (more) {
        const have = new Set(ordered.map((x) => x.unitId));
        list = [...ordered, ...more().filter((x) => !have.has(x.unitId))];
      }
      const local = await repo.localUnitIds();
      list = [...list.filter((x) => local.has(x.unitId)), ...list.filter((x) => !local.has(x.unitId))];
    }
    const steps: SessionStep[] = [];
    let blocked = false;
    for (const t of list) {
      if (steps.length >= max) break;
      try {
        const st = await build(t);
        if (st) steps.push(st);
      } catch (e) {
        if (!isContentUnavailable(e)) throw e;
        blocked = true;
      }
    }
    if (!steps.length && blocked) throw new ContentUnavailable('round');
    return steps;
  }

  private round(steps: SessionStep[], byId: Map<string, ContentUnitRow>): Round {
    const mixed = isMixedBlock(steps.map((s) => ({ unitId: s.task.unitId, ...(byId.get(s.task.unitId)?.clusterId ? { clusterId: byId.get(s.task.unitId)!.clusterId! } : {}) })));
    return { sessionId: uuidv7(this.clock, this.rng), steps, mixed };
  }
}
