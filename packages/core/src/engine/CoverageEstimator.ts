// ALGORITHMS §7 known-word coverage. Pure: the caller passes the pack/learner lookups (R values computed at `now`).
import { COVERAGE_BANDS, COVERAGE_GRAMMAR_K, COVERAGE_GRAMMAR_SLACK, COVERAGE_KNOWN_R, COVERAGE_LEVEL_PRIOR } from '../config/defaults';
import type { Skill } from '../model/enums';

export type CoverageChannel = 'read' | 'listen';
export type CoverageBand = 'comfort' | 'standard' | 'intensive' | 'challenging';

export interface Coverage {
  lexical: number;
  grammar: number;
  newPer100: number;
  band: CoverageBand;
}

export interface CoverageDeps {
  /** Pack list: punctuation, numbers, names, closed-class words. */
  alwaysKnown(lemmaKey: string): boolean;
  /** Unit id teaching this lemma, if any. */
  unitByLemma(lemmaKey: string): string | undefined;
  /** R at `now` of the unit's active card for the facet (R for reading, L for listening); undefined = no active card. */
  cardR(unitId: string, facet: 'R' | 'L'): number | undefined;
  /** Learner-model K of the unit for the skill (incl. inferred K); undefined = no cell. */
  knowledgeK(unitId: string, skill: Skill): number | undefined;
  /** §23 TransferEngine.meaningKnownViaTransfer (e.g. shared-script meaning only for reading). */
  transferKnown?(unitId: string, channel: CoverageChannel): boolean;
  /** Level prior (§7, ENGINE_PARAMS_VERSION 4): true when a unit lies clearly below the learner's chosen level. Used only
   * for units with no card and no K cell — any real evidence wins. */
  levelPrior?(unitId: string): boolean;
  /** K of a grammar point for the skill; undefined counts as not known. */
  grammarK(grammarId: string, skill: Skill): number | undefined;
}

export interface CoverageText {
  lemmaCounts: ReadonlyMap<string, number> | Readonly<Record<string, number>>;
  grammarIds?: readonly string[];
  /** §7 level prior: the text is graded entirely below the learner's self-rated level, so lemmas the pack has no unit
   * for count as known (units still follow their evidence or the unit prior). */
  gradedBelowLearner?: boolean;
}

const skillFor = (channel: CoverageChannel): Skill => (channel === 'read' ? 'reading' : 'listening');

export function isKnown(lemmaKey: string, channel: CoverageChannel, d: CoverageDeps): boolean {
  if (d.alwaysKnown(lemmaKey)) return true;
  const unitId = d.unitByLemma(lemmaKey);
  if (unitId === undefined) return false;
  const r = d.cardR(unitId, channel === 'read' ? 'R' : 'L');
  if (r !== undefined) return r >= COVERAGE_KNOWN_R;
  const k = d.knowledgeK(unitId, skillFor(channel));
  if (k !== undefined && k >= COVERAGE_KNOWN_R) return true;
  if (k === undefined && d.levelPrior?.(unitId)) return true;
  return d.transferKnown?.(unitId, channel) ?? false;
}

/**
 * §7 level prior: with no evidence yet, a unit whose difficulty is below the d0 of the learner's self-rated level (minus
 * `COVERAGE_LEVEL_PRIOR.marginD`) is taken as known — a self-rated upper-level learner is not told that a beginner text
 * is "challenging". Undefined when the level is unknown (no prior). Generic: levels and difficulties come from the pack.
 */
export function levelPriorKnown(levels: readonly { label: string; d0: number }[], selfRated: string | undefined, difficultyOf: (unitId: string) => number | undefined): ((unitId: string) => boolean) | undefined {
  const d0 = levels.find((l) => l.label === selfRated)?.d0;
  if (d0 === undefined || !COVERAGE_LEVEL_PRIOR.enabled) return undefined;
  const below = d0 - COVERAGE_LEVEL_PRIOR.marginD;
  return (unitId) => {
    const d = difficultyOf(unitId);
    return d !== undefined && d < below;
  };
}

export function coverageBand(eff: number): CoverageBand {
  return eff >= COVERAGE_BANDS.comfort ? 'comfort' : eff >= COVERAGE_BANDS.standard ? 'standard' : eff >= COVERAGE_BANDS.intensive ? 'intensive' : 'challenging';
}

export function coverage(text: CoverageText, channel: CoverageChannel, d: CoverageDeps): Coverage {
  const entries: [string, number][] = text.lemmaCounts instanceof Map ? [...text.lemmaCounts] : Object.entries(text.lemmaCounts);
  let total = 0;
  let known = 0;
  for (const [lemma, count] of entries) {
    total += count;
    if (count > 0 && (isKnown(lemma, channel, d) || (text.gradedBelowLearner === true && d.unitByLemma(lemma) === undefined))) known += count;
  }
  if (total <= 0) return { lexical: 1, grammar: 1, newPer100: 0, band: 'comfort' };
  const lexical = known / total;
  const g = text.grammarIds ?? [];
  const skill = skillFor(channel);
  const grammar = g.length ? g.filter((id) => (d.grammarK(id, skill) ?? 0) >= COVERAGE_GRAMMAR_K).length / g.length : 1;
  const eff = Math.min(lexical, grammar + COVERAGE_GRAMMAR_SLACK);
  return { lexical, grammar, newPer100: 100 * (1 - lexical), band: coverageBand(eff) };
}

/** §7 "results are cached per (text, channel, dayKey)": entries of earlier days are dropped when the day changes. */
export function createCoverageCache(): { get(textId: string, channel: CoverageChannel, dayKey: string, compute: () => Coverage): Coverage; clear(): void } {
  let day = '';
  const map = new Map<string, Coverage>();
  return {
    get(textId, channel, dayKey, compute) {
      if (dayKey !== day) {
        map.clear();
        day = dayKey;
      }
      const key = `${channel}\u0000${textId}`;
      let c = map.get(key);
      if (!c) {
        c = compute();
        map.set(key, c);
      }
      return c;
    },
    clear() {
      map.clear();
      day = '';
    },
  };
}
