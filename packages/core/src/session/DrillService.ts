// ADR-0064 focused rounds outside the session plan (like the grammar quiz and the challenge): the "Your mistakes" list,
// "Practise these" (each missed unit again in ANOTHER context) and the Library level rounds (met units of one level).
// Answers go through SeedRunner.submit, so grading, FSRS, §26.4 and §14 are the normal ones; a round from one cluster
// is not a mixed block and is never mastery-eligible (§8.1 rule 6). Nothing here stores anything new.
import { DRILL } from '../config/defaults';
import { deriveMistakes, isMixedBlock, mistakeRoundPlan, type MistakeGroup } from '../engine/Mistakes';
import { libraryLevelOf, type LibraryLevelBand } from '../library/Library';
import type { ContentUnitRow } from '../model/rows';
import type { Clock, Rng } from '../ports/platform';
import type { Repos } from '../ports/repositories';
import type { SchedulerService } from '../scheduler/SchedulerService';
import { uuidv7 } from '../util/ids';
import { buildRecallTask, entryFacet, type RecallTask, type SessionStep } from './SeedSession';
import { introOf, seedUnitOf, type SeedRunner, type UnitIntro } from './SeedRunner';

export type LevelPart = 'grammar' | 'words';

/** Units of one Library level (the Library's own rule, `libraryLevelOf`) in one part: words = lexemes, grammar = the rest. */
export function levelUnitIds(rows: readonly Pick<ContentUnitRow, 'id' | 'kind' | 'difficulty'>[], levels: readonly LibraryLevelBand[], label: string, part?: LevelPart): string[] {
  return rows.filter((r) => libraryLevelOf(r.difficulty, levels) === label && (part === undefined || (part === 'words') === (r.kind === 'lexeme'))).map((r) => r.id);
}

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

const MISSES_SHOWN = 3;

export class DrillService {
  constructor(
    private readonly repos: Repos,
    private readonly runner: SeedRunner,
    private readonly sched: SchedulerService,
    private readonly clock: Clock,
    private readonly rng: Rng,
  ) {}

  /** The list: open groups with their latest misses (what was written, the right forms), then the fixed ones. */
  async mistakes(a: { profileId: string; lang: string; supportLangs: string[]; grammarFormLang?: string }): Promise<MistakeView[]> {
    const repo = await this.repos.lang(a.lang);
    const [events, rows] = await Promise.all([repo.listEvents(a.profileId), repo.listUnits()]);
    const byId = new Map(rows.map((r) => [r.id, r]));
    const out: MistakeView[] = [];
    for (const g of deriveMistakes(events, this.clock.now().getTime())) {
      const row = byId.get(g.unitId);
      if (!row) continue;
      const contexts = new Map((await repo.contextsForUnit(g.unitId)).map((c) => [c.id, c]));
      const u = seedUnitOf(row);
      const misses = (g.status === 'open' ? g.open : g.fixed).slice(0, MISSES_SHOWN).map((m): MistakeLine => {
        const ctx = m.contextId !== undefined ? contexts.get(m.contextId) : undefined;
        return { typed: m.typed, ts: m.ts, ...(ctx ? { task: buildRecallTask(u, m.facet, ctx, a.supportLangs) } : {}) };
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
    const steps: SessionStep[] = [];
    for (const p of mistakeRoundPlan(deriveMistakes(events, this.clock.now().getTime()), a.max ?? DRILL.items)) {
      const row = byId.get(p.unitId);
      if (!row || !cards.some((c) => c.unitId === p.unitId && c.facet === p.facet && c.status === 'active')) continue;
      const contexts = await repo.contextsForUnit(p.unitId);
      const missedText = new Set(contexts.filter((c) => p.avoid.includes(c.id)).map((c) => c.text.normalize('NFC').trim()));
      const avoid = contexts.filter((c) => p.avoid.includes(c.id) || missedText.has(c.text.normalize('NFC').trim())).map((c) => c.id);
      const task = await this.runner.taskForUnit({ profileId: a.profileId, lang: a.lang, unit: seedUnitOf(row), facet: p.facet, supportLangs: a.supportLangs, avoid });
      if (task) steps.push({ task });
    }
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
    const steps: SessionStep[] = [];
    for (const m of met) {
      if (steps.length >= (a.max ?? DRILL.items)) break;
      const task = await this.runner.taskForUnit({ profileId: a.profileId, lang: a.lang, unit: m.u, facet: m.card.facet, supportLangs: a.supportLangs });
      if (task) steps.push({ task });
    }
    const introduced = new Set(cards.map((c) => c.unitId));
    return { ...this.round(steps, byId), met: met.length, notMet: ids.filter((id) => !introduced.has(id)).length };
  }

  private round(steps: SessionStep[], byId: Map<string, ContentUnitRow>): Round {
    const mixed = isMixedBlock(steps.map((s) => ({ unitId: s.task.unitId, ...(byId.get(s.task.unitId)?.clusterId ? { clusterId: byId.get(s.task.unitId)!.clusterId! } : {}) })));
    return { sessionId: uuidv7(this.clock, this.rng), steps, mixed };
  }
}
