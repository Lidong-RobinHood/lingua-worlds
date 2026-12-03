// Rebuilds the learner model from the seeds and the review log (DATA_MODEL: learnerCells are derived and replay
// deterministically): §6.1 weighted updates, §6.3a nearest weights + jumps, §6.4a placement brackets.
import type { ReviewEvent } from '../model/events';
import { applyNearestJumps, type NearestAnswer } from './FrontierSelector';
import { LearnerModel, SKILL_OF, seedThetas, type FrontierParams, type GuessFormat, type ModelSkill, type ModelUnit } from './LearnerModel';
import { BRACKET_MAX_GAP, BELOW_MISS } from '../config/defaults';


export function levelSeed(levels: readonly { label: string; d0: number }[], selfRated: string | undefined): number {
  return levels.find((l) => l.label === selfRated)?.d0 ?? 0;
}

function formatOf(e: ReviewEvent): GuessFormat {
  if (e.taskFormat === 'spoken') return 'spoken';
  // ADR-0047: pieces are given, so a correct build is treated with the choice guess rate (weaker evidence)
  if (e.taskFormat === 'choice' || e.taskFormat === 'pieces') return 'mc4';
  return 'typed';
}

export function buildLearnerModel(i: { params: FrontierParams; d0: number; receptionOnly: boolean; events: readonly ReviewEvent[]; unitOf: (id: string) => ModelUnit | undefined }): LearnerModel {
  const m = new LearnerModel(i.params);
  const seeds = seedThetas(i.d0, i.params.skillOffsets, i.receptionOnly);
  for (const [s, t] of Object.entries(seeds)) m.seedSkill(s as ModelSkill, t);
  const voided = new Set(i.events.filter((e) => e.voidsEventId).map((e) => e.voidsEventId));
  const nearest = new Map<string, NearestAnswer[]>();
  const probes = new Map<string, { u: ModelUnit; e: ReviewEvent }[]>();
  const flushProbes = (key: string) => {
    const run = probes.get(key);
    probes.delete(key);
    if (!run?.length) return;
    const facet = run[0]!.e.facet;
    // ADR-0037: a miss is any answer that is not correct-and-sure; bracket → θ := hardest correct-and-sure d_eff;
    // without a bracket θ is never left below the hardest correct-and-sure d_eff.
    const ok = (r: { e: ReviewEvent }) => r.e.correct === true && r.e.confidence === 'sure';
    const okD = run.filter(ok).map((r) => m.dEff(r.u, facet));
    const cellKey = `skill:${SKILL_OF[facet]}`;
    const badD = run.filter((r) => !ok(r)).map((r) => m.dEff(r.u, facet));
    if (!okD.length) {
      // ADR-0037: nothing correct-and-sure but ≥ 2 misses → the learner sits below the easiest miss.
      if (badD.length >= 2) m.setTheta(cellKey, Math.min(m.theta(cellKey), Math.min(...badD) - BELOW_MISS));
      return;
    }
    const hardest = Math.max(...okD);
    if (badD.some((d) => d > hardest && d - hardest <= BRACKET_MAX_GAP)) m.setTheta(cellKey, hardest);
    else if (m.theta(cellKey) < hardest) m.setTheta(cellKey, hardest);
  };
  const events = [...i.events].sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1));
  let openProbeKey: string | undefined;
  for (const e of events) {
    if (e.voidsEventId || voided.has(e.id)) continue;
    const probeKey = e.kind === 'probe' ? `${e.sessionId ?? ''}|${SKILL_OF[e.facet]}` : undefined;
    if (openProbeKey && probeKey !== openProbeKey) {
      flushProbes(openProbeKey);
      openProbeKey = undefined;
    }
    const u = i.unitOf(e.unitId);
    if (!u) continue;
    const weight = e.nearest || e.kind === 'probe' ? 1 : e.evidenceWeight;
    if (!(weight > 0)) continue;
    const outcome: 0 | 1 = e.kind === 'exposure' ? 1 : e.correct ? 1 : 0;
    m.update(u, e.facet, formatOf(e), outcome, weight, { early: !!e.nearest && (m.cell(m.keyFor(u, e.facet))?.n ?? 0) < 10 });
    if (probeKey) {
      openProbeKey = probeKey;
      probes.set(probeKey, [...(probes.get(probeKey) ?? []), { u, e }]);
    }
    if (e.nearest) {
      const key = SKILL_OF[e.facet];
      const list = [...(nearest.get(key) ?? []), { unit: u, facet: e.facet, correct: !!e.correct, sure: e.confidence === 'sure' }];
      if (list.length >= 3) {
        applyNearestJumps(m, list);
        nearest.set(key, []);
      } else nearest.set(key, list);
    }
  }
  if (openProbeKey) flushProbes(openProbeKey);
  return m;
}
