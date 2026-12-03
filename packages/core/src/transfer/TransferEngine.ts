// ALGORITHMS §23.1–§23.8 transfer engine and transfer profile (ADR-0022, ADR-0017).
// Pure and deterministic: inputs in, data out. The profile only changes weights, initial states and aid choice; it never
// removes content and never grants mastery (golden rule 6). `applyPriors` returns a plan of PriorOps (no mastery op exists).
import { canonicalJson } from '../backup/canonical';
import {
  FALSE_FRIEND_AUDIT_WEIGHT,
  INTERFERENCE_COOLDOWN_HOURS,
  INTERFERENCE_FRONTIER_WEIGHT,
  INTERFERENCE_MICRO_MAX_MINUTES,
  INTERFERENCE_PAUSE_PER_100,
  MINI_PLACEMENT,
  REOPEN_DESCENDANT_K_MAX,
  SPOT_CHECK_FAILS_TO_REOPEN,
  TRANSFER_COGNATE,
  TRANSFER_HOURS_CATEGORY,
  TRANSFER_INTAKE,
  TRANSFER_INTERFERENCE_D,
  TRANSFER_LEVEL_WEIGHT,
  TRANSFER_MIN_LEVEL,
  TRANSFER_PRIOR_K,
  TRANSFER_PRON_WEIGHT,
  TRANSFER_QUICKCHECK_FAIL_K,
  TRANSFER_SEED_DIFFICULTY,
  TRANSFER_SEED_STABILITY_DAYS,
  TRANSFER_SUPPORT_SCORE,
  TRANSFER_THETA_BOOST_COEF,
  TRANSFER_THETA_BOOST_MAX,
} from '../config/defaults';
import type { LearnerModel } from '../engine/LearnerModel';
import type { FacetCode, KnownLevel, PackRole, Skill } from '../model/enums';
import type { CardRow, KnownLanguage } from '../model/rows';
import { closeness, defaultMapFromTypology, distance, readsScriptDirect, sharesScript } from './distance';
import type { ReadsScript } from './distance';
import { EXPLANATION_TYPES } from './types';
import type {
  ClusterEffect,
  ExplanationType,
  InterferenceLevel,
  PriorOp,
  ScriptTrack,
  TransferMap,
  TransferNote,
  TransferProfile,
  TransferSource,
  TransferTarget,
  Typology,
} from './types';

// ------------------------------------------------------------------ helpers

const LEVEL_ORDER: readonly KnownLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'native'];
export function levelRank(l: KnownLevel): number {
  return LEVEL_ORDER.indexOf(l);
}
export function atLeast(l: KnownLevel | undefined, min: KnownLevel): boolean {
  return l !== undefined && levelRank(l) >= levelRank(min);
}
const primary = (lang: string) => lang.split('-')[0]!.toLowerCase();
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const round6 = (x: number) => Math.round(x * 1e6) / 1e6;
const byLang = (a: { lang: string }, b: { lang: string }) => (a.lang < b.lang ? -1 : a.lang > b.lang ? 1 : 0);
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

/** cyrb53: small deterministic non-cryptographic hash (cache key only). */
export function hash53(text: string): string {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

/** Typology seen by this learner: restricted to the scripts they declared they read (KnownLanguage.scripts). */
function readerOf(k: KnownLanguage, t: Typology): Typology {
  if (!k.scripts?.length) return t;
  return { ...t, scripts: k.scripts.map((id) => t.scripts.find((s) => s.id === id) ?? { id, name: id }) };
}

/** One entry per language (highest level), sorted by language code (permutation invariance). */
function dedupeRepertoire(rep: readonly KnownLanguage[]): KnownLanguage[] {
  const best = new Map<string, KnownLanguage>();
  for (const k of rep) {
    const key = primary(k.lang);
    const prev = best.get(key);
    if (!prev || levelRank(k.level) > levelRank(prev.level)) best.set(key, k);
  }
  return [...best.values()].sort(byLang);
}

// ------------------------------------------------------------------ §23.1 sources

export interface TransferInputs {
  /** The learner's whole repertoire (trial packs are never in it, ADR-0029). */
  repertoire: readonly KnownLanguage[];
  target: TransferTarget;
  /** curated maps keyed source × this target (LANGUAGE_PACK_SPEC §8.2). */
  maps: readonly TransferMap[];
  /** typology of any known language (`@lw/language-data` `typologyOf`). */
  typologyOf: (lang: string) => Typology | undefined;
  /** relation-aware script reading (`@lw/language-data` `readsScript`); defaults to same-script identity. */
  readsScript?: ReadsScript;
  /** learner's ordered support languages (§23.4 score bonus). */
  supportLangs?: readonly string[];
  /** injected clock value (ms). */
  now: number;
}

export function transferSources(i: Pick<TransferInputs, 'repertoire' | 'target' | 'maps' | 'typologyOf' | 'readsScript'>): (TransferSource & { known: KnownLanguage })[] {
  const tgt = i.target.typology;
  const reads = i.readsScript ?? readsScriptDirect;
  return dedupeRepertoire(i.repertoire)
    .filter((k) => primary(k.lang) !== primary(tgt.lang))
    .map((k) => {
      const t = i.typologyOf(k.lang);
      const reader = t ? readerOf(k, t) : undefined;
      const curated = i.maps.find((m) => primary(m.sourceLang) === primary(k.lang) && primary(m.targetLang) === primary(tgt.lang));
      return {
        lang: k.lang,
        level: k.level,
        known: k,
        weight: TRANSFER_LEVEL_WEIGHT[k.level],
        distance: reader ? distance(reader, tgt, reads) : 1,
        quality: curated ? ('curated' as const) : ('typology' as const),
        map: curated ?? defaultMapFromTypology(k.lang, reader, i.target, reads),
        ...(reader ? { typology: reader } : {}),
      };
    });
}

const strength = (s: Pick<TransferSource, 'weight' | 'distance'>) => s.weight * (1 - s.distance);

function strongestOf<T extends { lang: string; weight: number; distance: number }>(S: readonly T[]): T | undefined {
  let best: T | undefined;
  for (const s of S) if (!best || strength(s) > strength(best) + 1e-12 || (Math.abs(strength(s) - strength(best)) <= 1e-12 && s.lang < best.lang)) best = s;
  return best;
}

// ------------------------------------------------------------------ §23.2 computeTransferProfile

/** §23.2 step 3: closest source wins per cluster; 'contrast'/'warn' beat 'skip'/'accelerate'. */
export function mergeClusterEffects(entries: readonly { clusterId: string; unitIds?: string[]; effect: ClusterEffect['effect']; w: number; fromLang: string }[]): Record<string, ClusterEffect> {
  const out: Record<string, ClusterEffect> = {};
  const groups = new Map<string, typeof entries[number][]>();
  for (const e of entries) groups.set(e.clusterId, [...(groups.get(e.clusterId) ?? []), e]);
  for (const id of [...groups.keys()].sort(cmp)) {
    const g = groups.get(id)!;
    const warns = g.filter((e) => e.effect === 'contrast' || e.effect === 'warn');
    const pool = warns.length ? warns : g;
    const win = [...pool].sort((a, b) => b.w - a.w || cmp(a.fromLang, b.fromLang))[0]!;
    out[id] = { effect: win.effect, fromLang: win.fromLang, ...(win.unitIds?.length ? { unitIds: [...win.unitIds].sort(cmp) } : {}) };
  }
  return out;
}

/** §23.4 buildSupportPolicy: known languages ≥ B2 ordered by score, with curated per-type overrides ('source' first, 'avoid' removed). */
export function buildSupportPolicy(S: readonly (TransferSource & { known?: KnownLanguage })[], supportLangs: readonly string[] = []): Record<ExplanationType, string[]> {
  const pref = new Set(supportLangs.map(primary));
  const eligible = S.filter((s) => atLeast(s.level, TRANSFER_SUPPORT_SCORE.minLevel));
  const score = (s: TransferSource) =>
    TRANSFER_SUPPORT_SCORE.closeness * (1 - s.distance) + TRANSFER_SUPPORT_SCORE.level * s.weight + TRANSFER_SUPPORT_SCORE.preferred * (pref.has(primary(s.lang)) ? 1 : 0);
  const base = [...eligible].sort((a, b) => score(b) - score(a) || cmp(a.lang, b.lang));
  const out = {} as Record<ExplanationType, string[]>;
  for (const type of EXPLANATION_TYPES) {
    const front = base.filter((s) => s.map.supportRecommendation[type] === 'source');
    const rest = base.filter((s) => s.map.supportRecommendation[type] !== 'source' && s.map.supportRecommendation[type] !== 'avoid');
    out[type] = [...front, ...rest].map((s) => s.lang);
  }
  return out;
}

function pronunciationTargets(target: TransferTarget, S: readonly TransferSource[]): TransferProfile['pronunciationTargets'] {
  return target.pronUnits.map((unitId) => {
    const hits = S.flatMap((s) => s.map.phonology.filter((p) => p.pronUnitId === unitId).map((p) => ({ p, s })));
    const raw = 1 + hits.reduce((a, { p, s }) => a + s.weight * TRANSFER_PRON_WEIGHT[p.difficulty], 0);
    const helper = hits
      .filter(({ p }) => p.difficulty === 'easy')
      .sort((a, b) => strength(b.s) - strength(a.s) || cmp(a.s.lang, b.s.lang))[0];
    return {
      unitId,
      weight: round6(clamp(raw, TRANSFER_PRON_WEIGHT.min, TRANSFER_PRON_WEIGHT.max)),
      reason: hits.map(({ p, s }) => `${p.difficulty}:${s.lang}`).sort(cmp).join(',') || 'none',
      ...(helper ? { helperLang: helper.s.lang } : {}),
    };
  });
}

function buildNotes(
  S: readonly TransferSource[],
  cognates: TransferProfile['cognateFastTrack'],
  falseFriends: TransferProfile['falseFriends'],
  clusterEffects: Record<string, ClusterEffect>,
): Record<string, TransferNote> {
  const src = new Map(S.map((s) => [s.lang, s]));
  const tipText = (lang: string, unitId: string) => src.get(lang)?.map.tips.find((t) => t.unitId === unitId)?.text ?? {};
  const notes: Record<string, TransferNote> = {};
  // false friends first (warning), strongest severity then strongest source
  const ffSorted = [...falseFriends].sort(
    (a, b) => (a.severity === b.severity ? 0 : a.severity === 'high' ? -1 : 1) || strength(src.get(b.fromLang)!) - strength(src.get(a.fromLang)!) || cmp(a.fromLang, b.fromLang),
  );
  for (const f of ffSorted) {
    if (notes[f.unitId]) continue;
    const e = src.get(f.fromLang)!.map.falseFriends.find((x) => x.unitId === f.unitId)!;
    notes[f.unitId] = { fromLang: f.fromLang, kind: 'falseFriend', text: tipText(f.fromLang, f.unitId), sourceForm: e.sourceForm, sourceMeaning: e.sourceMeaning, targetMeaning: e.targetMeaning };
  }
  for (const c of cognates) {
    if (notes[c.unitId]) continue;
    const e = src.get(c.fromLang)!.map.cognates.find((x) => x.unitId === c.unitId)!;
    notes[c.unitId] = { fromLang: c.fromLang, kind: 'cognate', text: tipText(c.fromLang, c.unitId), sourceForm: e.sourceForm };
  }
  for (const [clusterId, ce] of Object.entries(clusterEffects)) {
    const entry = src.get(ce.fromLang)!.map.grammar.find((g) => g.clusterId === clusterId && g.effect === ce.effect);
    const note: TransferNote = { fromLang: ce.fromLang, kind: 'grammar', text: { ...(entry?.note ?? {}) }, ...(entry ? { sourceForm: entry.sourceStructure } : {}) };
    // keys: unit ids for property-level effects, the cluster id for whole-cluster effects
    for (const key of ce.unitIds ?? [clusterId]) if (!notes[key]) notes[key] = note;
  }
  return notes;
}

/** ALGORITHMS §23.2. Deterministic and independent of repertoire order. */
export function computeTransferProfile(i: TransferInputs): TransferProfile {
  const tgt = i.target.typology;
  const reads = i.readsScript ?? readsScriptDirect;
  const S = transferSources(i);
  const strongest = strongestOf(S);
  const strongestD = strongest?.distance ?? 1;

  // 1. Script tracks: 'skip' needs a direct reader of that script (≥ B1); 'meaningKnown' a reader of a borrowed source script with meaning transfer.
  const scriptTracks: Record<string, ScriptTrack> = {};
  const minScript = TRANSFER_LEVEL_WEIGHT[TRANSFER_MIN_LEVEL.scriptReader];
  for (const ts of tgt.scripts) {
    if (S.some((s) => s.typology && s.weight >= minScript && readsScriptDirect(s.typology, ts.id))) scriptTracks[ts.id] = 'skip';
    else if (
      tgt.borrowedScripts.some(
        (r) => r.targetScript === ts.id && r.transfers.includes('meaning') && S.some((s) => s.typology && s.weight >= minScript && reads(s.typology, r.sourceScript)),
      )
    )
      scriptTracks[ts.id] = 'meaningKnown';
    else scriptTracks[ts.id] = 'full';
  }

  // 2. False friends (source ≥ A2) and cognates (confidence × level weight ≥ 0.5). A false friend from any source is never
  //    fast-tracked: its introduction screen and contrast card must not be skipped (§23.3 invariant).
  const minFF = TRANSFER_LEVEL_WEIGHT[TRANSFER_MIN_LEVEL.falseFriend];
  const ffSeen = new Set<string>();
  const falseFriends: TransferProfile['falseFriends'] = [];
  for (const s of S) {
    if (s.weight < minFF) continue;
    for (const f of s.map.falseFriends) {
      const key = `${f.unitId}\u0000${s.lang}`;
      if (ffSeen.has(key)) continue;
      ffSeen.add(key);
      falseFriends.push({ unitId: f.unitId, fromLang: s.lang, severity: f.severity });
    }
  }
  falseFriends.sort((a, b) => cmp(a.unitId, b.unitId) || cmp(a.fromLang, b.fromLang));
  const ffUnits = new Set(falseFriends.map((f) => f.unitId));
  const bestCognate = new Map<string, { unitId: string; fromLang: string; confidence: number }>();
  for (const s of S) {
    for (const c of s.map.cognates) {
      const confidence = round6(c.confidence * s.weight);
      if (confidence < TRANSFER_COGNATE.minConfidence || ffUnits.has(c.unitId)) continue;
      const prev = bestCognate.get(c.unitId);
      if (!prev || confidence > prev.confidence || (confidence === prev.confidence && s.lang < prev.fromLang)) bestCognate.set(c.unitId, { unitId: c.unitId, fromLang: s.lang, confidence });
    }
  }
  const cognateFastTrack = [...bestCognate.values()].sort((a, b) => cmp(a.unitId, b.unitId));

  // 3. Grammar ordering and cluster effects
  const cl = closeness(strongestD);
  const grammarOrdering = cl === 'close' ? 'contrastiveFirst' : cl === 'distant' ? 'foundationsFirst' : 'mixed';
  const clusterEffects = mergeClusterEffects(S.flatMap((s) => s.map.grammar.map((g) => ({ clusterId: g.clusterId, ...(g.unitIds ? { unitIds: g.unitIds } : {}), effect: g.effect, w: strength(s), fromLang: s.lang }))));

  // 4. Pronunciation targets
  const pron = pronunciationTargets(i.target, S);

  // 5. Support policy
  const supportPolicy = buildSupportPolicy(S, i.supportLangs);

  // 6. Expected hours (FSI-like category from the closest well-known source; a meaning-transferring script lowers it by one)
  const dMin = Math.min(1, ...S.filter((s) => s.weight >= TRANSFER_HOURS_CATEGORY.minWeight).map((s) => s.distance));
  const idx = TRANSFER_HOURS_CATEGORY.maxD.findIndex((m) => dMin <= m + 1e-9);
  let category = (idx < 0 ? 5 : idx + 1) as 1 | 2 | 3 | 4 | 5;
  const meaningKnown = Object.values(scriptTracks).includes('meaningKnown');
  if (meaningKnown) category = Math.max(1, category - 1) as 1 | 2 | 3 | 4 | 5;
  const expectedHours = { category, perMilestone: [...(i.target.hoursByCategory[category] ?? [])], source: i.target.hoursSource };

  // 7. Interference watch (curated map override wins)
  const interferenceWatch: Record<string, InterferenceLevel> = {};
  for (const s of S) {
    const derived: InterferenceLevel =
      s.distance <= TRANSFER_INTERFERENCE_D.high + 1e-9 && s.typology && sharesScript(s.typology, tgt) ? 'high' : s.distance <= TRANSFER_INTERFERENCE_D.medium + 1e-9 ? 'medium' : 'none';
    interferenceWatch[s.lang] = s.quality === 'curated' && s.map.interference ? s.map.interference : derived;
  }

  // 8. Intake speed
  const intakeRaw = TRANSFER_INTAKE[cl] * (cognateFastTrack.length > TRANSFER_INTAKE.manyCognates ? TRANSFER_INTAKE.manyCognatesFactor : 1);
  const intakeMultiplier = round6(clamp(intakeRaw, TRANSFER_INTAKE.min, TRANSFER_INTAKE.max));

  // 9. Starting θ boosts (reading/listening from cognates and shared script; written production at most half the max)
  const cov = i.target.lexemeCount > 0 ? Math.min(1, cognateFastTrack.length / i.target.lexemeCount) : 0;
  const thetaBoost: Partial<Record<Skill, number>> = {
    reading: round6(Math.min(TRANSFER_THETA_BOOST_MAX, TRANSFER_THETA_BOOST_COEF.reading * cov + (meaningKnown ? TRANSFER_THETA_BOOST_COEF.readingMeaningKnown : 0))),
    listening: round6(Math.min(TRANSFER_THETA_BOOST_MAX, TRANSFER_THETA_BOOST_COEF.listening * cov)),
    written_production: round6(Math.min(TRANSFER_THETA_BOOST_MAX / 2, TRANSFER_THETA_BOOST_COEF.writtenProduction * cov)),
  };

  const sortedRep = dedupeRepertoire(i.repertoire);
  const sortedMaps = [...i.maps].sort((a, b) => cmp(a.sourceLang, b.sourceLang) || cmp(a.version, b.version));
  return {
    sources: S.map((s) => ({ lang: s.lang, weight: s.weight, distance: s.distance, quality: s.quality })),
    scriptTracks,
    cognateFastTrack,
    falseFriends,
    grammarOrdering,
    clusterEffects,
    pronunciationTargets: pron,
    supportPolicy,
    expectedHours,
    interferenceWatch,
    intakeMultiplier,
    thetaBoost,
    probeOrder: orderProbeCells(i.target.placementOrder, clusterEffects, i.target.probeSkills ?? MINI_PLACEMENT.skills),
    notes: buildNotes(S, cognateFastTrack, falseFriends, clusterEffects),
    computedAt: i.now,
    inputsHash: hash53(canonicalJson({ rep: sortedRep, target: tgt.lang, version: i.target.version, maps: sortedMaps, support: i.supportLangs ?? [] })),
  };
}

/** Cluster × skill cells (`cluster:<id>|<skill>`), clusters with boosted priors ('skip'/'accelerate') first, else pack order. */
export function orderProbeCells(placementOrder: readonly string[], effects: Record<string, ClusterEffect>, skills: readonly Skill[]): string[] {
  const boosted = (id: string) => effects[id]?.effect === 'skip' || effects[id]?.effect === 'accelerate';
  const order = [...placementOrder.filter(boosted), ...placementOrder.filter((id) => !boosted(id))];
  return order.flatMap((id) => skills.map((s) => `cluster:${id}|${s}`));
}

// ------------------------------------------------------------------ §23.3 prior boosting

export interface PriorState {
  /** current K of (unit, aspect); undefined = none. */
  knowledge(unitId: string, aspect: 'reading' | 'reading-meaning'): number | undefined;
  /** current cluster prior K; undefined = none. */
  clusterK?(clusterId: string): number | undefined;
  hasCard(unitId: string, facet: FacetCode): boolean;
}

export interface ApplyPriorsInput {
  profile: TransferProfile;
  now: number;
  state: PriorState;
  /** pack `scriptAids` capability (LANGUAGE_PACK_SPEC §3.17), when the pack declares one. */
  scriptAids?: { unitsWithTransferredMeaning(tracks: Record<string, ScriptTrack>): readonly string[] };
  /** curated maps (their `sharedScript.exceptions` keep differing units out of meaning priors). */
  maps?: readonly TransferMap[];
}

/**
 * ALGORITHMS §23.3 as a plan. Never lowers an existing K (ops only where the new K is higher), never writes mastery,
 * never removes or hides a unit, never seeds a false friend (its introduction screen stays).
 */
export function applyPriors(i: ApplyPriorsInput): PriorOp[] {
  const tp = i.profile;
  const ops: PriorOp[] = [];
  const higher = (cur: number | undefined, k: number) => cur === undefined || k > cur + 1e-12;
  const ffUnits = new Set(tp.falseFriends.map((f) => f.unitId));

  // a) script tracks
  for (const script of Object.keys(tp.scriptTracks).sort(cmp)) ops.push({ op: 'scriptTrack', script, track: tp.scriptTracks[script]! });

  // b) cognates: low-confidence K + quick-check seeding for high-confidence cognates without a card
  for (const c of tp.cognateFastTrack) {
    const kind = c.confidence >= TRANSFER_COGNATE.highFrom ? 'cognateHigh' : 'cognateMed';
    const k = TRANSFER_PRIOR_K[kind];
    if (higher(i.state.knowledge(c.unitId, 'reading'), k)) ops.push({ op: 'knowledge', unitId: c.unitId, aspect: 'reading', k, source: 'transfer', confidence: 'low', fromLang: c.fromLang });
    if (kind === 'cognateHigh' && !i.state.hasCard(c.unitId, 'R')) {
      ops.push({
        op: 'seedCard', unitId: c.unitId, facet: 'R', state: 2, stability: TRANSFER_SEED_STABILITY_DAYS.cognateHigh, difficulty: TRANSFER_SEED_DIFFICULTY,
        due: i.now, seededBy: 'transfer', taskVariant: 'quickCheck', fromLang: c.fromLang,
      });
    }
  }
  // shared script with meaning transfer: meaning priors only (readings stay unknown)
  if (i.scriptAids && Object.values(tp.scriptTracks).includes('meaningKnown')) {
    const excluded = new Set(
      (i.maps ?? []).flatMap((m) => m.sharedScript?.exceptions.filter((e) => e.kind === 'meaningDiffers' || e.kind === 'notInSource').map((e) => e.unitId) ?? []),
    );
    const units = [...new Set(i.scriptAids.unitsWithTransferredMeaning(tp.scriptTracks))].sort(cmp);
    for (const u of units) {
      if (excluded.has(u) || ffUnits.has(u)) continue;
      if (higher(i.state.knowledge(u, 'reading-meaning'), TRANSFER_PRIOR_K.sharedScriptMeaning))
        ops.push({ op: 'knowledge', unitId: u, aspect: 'reading-meaning', k: TRANSFER_PRIOR_K.sharedScriptMeaning, source: 'transfer', confidence: 'low' });
    }
  }

  // c) grammar cluster effects
  for (const clusterId of Object.keys(tp.clusterEffects).sort(cmp)) {
    const e = tp.clusterEffects[clusterId]!;
    const unitIds = e.unitIds ? { unitIds: [...e.unitIds] } : {};
    if (e.effect === 'skip' || e.effect === 'accelerate') {
      const k = e.effect === 'skip' ? TRANSFER_PRIOR_K.grammarSkip : TRANSFER_PRIOR_K.grammarAccelerate;
      if (higher(i.state.clusterK?.(clusterId), k)) ops.push({ op: 'clusterPrior', clusterId, ...unitIds, k, source: 'transfer', confidence: 'low', fromLang: e.fromLang });
    } else ops.push({ op: 'contrastCard', clusterId, ...unitIds, fromLang: e.fromLang });
  }

  // d) starting θ
  for (const skill of Object.keys(tp.thetaBoost).sort(cmp) as Skill[]) {
    const b = tp.thetaBoost[skill] ?? 0;
    if (b > 0) ops.push({ op: 'thetaBoost', cellKey: `skill:${skill}`, delta: b });
  }

  // e) false friends: interference items (contrast card, frontier ×1.3, audit weight, extra held-out probe)
  for (const f of tp.falseFriends) {
    ops.push({
      op: 'interferenceItem', unitId: f.unitId, fromLang: f.fromLang, severity: f.severity,
      frontierWeight: INTERFERENCE_FRONTIER_WEIGHT, auditWeight: FALSE_FRIEND_AUDIT_WEIGHT, extraHeldOutProbe: true, contrastCard: true,
    });
  }
  return ops;
}

/** Applies the plan's θ boosts to a learner model (`cell(skill:<s>).theta += b`). */
export function applyThetaBoosts(model: LearnerModel, ops: readonly PriorOp[]): void {
  for (const o of ops) if (o.op === 'thetaBoost') model.setTheta(o.cellKey, model.theta(o.cellKey) + o.delta);
}

/** Materialises a `seedCard` op as a card row (state Review, due now: the first review IS the verification). */
export function transferSeedCard(o: Extract<PriorOp, { op: 'seedCard' }>, ids: { profileId: string; schedulerVersion: string; paramsGroup: string }): CardRow {
  return {
    profileId: ids.profileId, unitId: o.unitId, facet: o.facet, status: 'active', state: o.state, due: o.due, stability: o.stability, difficulty: o.difficulty,
    elapsedDays: 0, scheduledDays: o.stability, reps: 0, lapses: 0, learningSteps: 0, introducedAt: o.due, seededBy: 'transfer',
    schedulerVersion: ids.schedulerVersion, paramsGroup: ids.paramsGroup, lapseRescueOffered: 0, updatedAt: o.due,
  };
}

/** §23.3 quick-check result: correct & sure keeps the seeded state; wrong or unsure resets to New with K = 0.3. */
export type QuickCheckOutcome = { keep: true } | { keep: false; k: number; note: 'looked-familiar-differs' };
export function quickCheckOutcome(r: { correct: boolean; confidence: 'sure' | 'unsure' }): QuickCheckOutcome {
  return r.correct && r.confidence === 'sure' ? { keep: true } : { keep: false, k: TRANSFER_QUICKCHECK_FAIL_K, note: 'looked-familiar-differs' };
}
export function resetQuickCheckCard(card: CardRow, now: number): CardRow {
  return { ...card, state: 0, due: now, stability: 0, difficulty: 0, elapsedDays: 0, scheduledDays: 0, reps: 0, lapses: 0, learningSteps: 0, updatedAt: now };
}

/** §6.4 / §23.8 test 7: a boosted cluster failing 2 spot checks → K = 0 (source 'probe') and its subtree reopens (descendants K ≤ 0.3). */
export function spotCheckVerdict(failures: number): { reopen: false } | { reopen: true; k: 0; descendantKMax: number; source: 'probe' } {
  return failures >= SPOT_CHECK_FAILS_TO_REOPEN ? { reopen: true, k: 0, descendantKMax: REOPEN_DESCENDANT_K_MAX, source: 'probe' } : { reopen: false };
}

// ------------------------------------------------------------------ §23.4 support-language choice

export interface SupportProfile {
  repertoire: readonly KnownLanguage[];
  supportLangs: readonly string[];
  uiLang: string;
}

/** The language an item relates to (§23.4 step 1), restricted to languages the learner knows at ≥ B2. */
export function relatedSource(type: ExplanationType, unit: { id: string; clusterId?: string }, tp: TransferProfile, levelOf: (lang: string) => KnownLevel | undefined): string | undefined {
  const ok = (l: string | undefined) => (l && atLeast(levelOf(l), TRANSFER_SUPPORT_SCORE.minLevel) ? l : undefined);
  const strengthOf = (l: string) => {
    const s = tp.sources.find((x) => x.lang === l);
    return s ? s.weight * (1 - s.distance) : 0;
  };
  if (type === 'falseFriend') {
    const c = tp.falseFriends
      .filter((f) => f.unitId === unit.id && ok(f.fromLang))
      .sort((a, b) => (a.severity === b.severity ? 0 : a.severity === 'high' ? -1 : 1) || strengthOf(b.fromLang) - strengthOf(a.fromLang) || cmp(a.fromLang, b.fromLang));
    return c[0]?.fromLang;
  }
  if (type === 'grammar') {
    const byUnit = Object.values(tp.clusterEffects).find((e) => e.unitIds?.includes(unit.id));
    return ok(byUnit?.fromLang) ?? ok(unit.clusterId ? tp.clusterEffects[unit.clusterId]?.fromLang : undefined);
  }
  if (type === 'pronunciation') return ok(tp.pronunciationTargets.find((p) => p.unitId === unit.id)?.helperLang);
  return undefined;
}

/**
 * ALGORITHMS §23.4 chooseSupport. `fallbackLang` is the spec's "then 'en' if available" step: core names no language, so the
 * composition root passes it. Every candidate must be covered by the pack's `supportLanguages` (when given).
 */
export function chooseSupport(
  type: ExplanationType,
  unit: { id: string; clusterId?: string },
  tp: TransferProfile,
  profile: SupportProfile,
  opts: { packSupport?: readonly string[]; fallbackLang?: string } = {},
): string {
  const levels = new Map(profile.repertoire.map((k) => [primary(k.lang), k.level]));
  const levelOf = (l: string) => levels.get(primary(l));
  const pack = (opts.packSupport ?? []).map(primary);
  const covered = (l: string) => pack.length === 0 || pack.includes(primary(l));
  const known = (l: string) => atLeast(levelOf(l), TRANSFER_SUPPORT_SCORE.minLevel);

  // step 1 (item-specific source); a curated 'avoid' for this explanation type (absent from the policy) also blocks it
  const rel = relatedSource(type, unit, tp, levelOf);
  if (rel && covered(rel) && (tp.supportPolicy[type] ?? []).includes(rel)) return rel;
  const rec = (tp.supportPolicy[type] ?? []).find((l) => known(l) && covered(l));
  if (rec) return rec;
  const closest = [...tp.sources].filter((s) => known(s.lang)).sort((a, b) => a.distance - b.distance || cmp(a.lang, b.lang)).map((s) => s.lang);
  const chain = [...profile.supportLangs, ...closest, ...(opts.fallbackLang ? [opts.fallbackLang] : []), profile.uiLang];
  return chain.find(covered) ?? opts.packSupport?.[0] ?? profile.uiLang;
}

// ------------------------------------------------------------------ §23.5–§23.6 interference

const LEVEL_OF_WATCH: Record<InterferenceLevel, number> = { none: 0, medium: 1, high: 2 };

/** §23.6 symmetric interference watch between two languages: curated override (either direction, the higher) else typology. */
export function interferenceBetween(a: Typology, b: Typology, maps: readonly TransferMap[], reads: ReadsScript = readsScriptDirect): InterferenceLevel {
  const overrides = maps
    .filter((m) => m.quality === 'curated' && m.interference && ((primary(m.sourceLang) === primary(a.lang) && primary(m.targetLang) === primary(b.lang)) || (primary(m.sourceLang) === primary(b.lang) && primary(m.targetLang) === primary(a.lang))))
    .map((m) => m.interference!);
  if (overrides.length) return overrides.sort((x, y) => LEVEL_OF_WATCH[y] - LEVEL_OF_WATCH[x])[0]!;
  const d = distance(a, b, reads);
  return d <= TRANSFER_INTERFERENCE_D.high + 1e-9 && sharesScript(a, b) ? 'high' : d <= TRANSFER_INTERFERENCE_D.medium + 1e-9 ? 'medium' : 'none';
}

export interface SeparationRule {
  /** 'never' = not in one session of any length; 'notInMicro' = not in one session ≤ 5 min; 'allowed'. */
  sameSession: 'never' | 'notInMicro' | 'allowed';
  cooldownHours: number;
  cooldownScope: 'all' | 'micro' | 'none';
  separateVoices: boolean;
  contrastModuleDefault: 'off';
}

/** §23.6 / ADR-0017: separation applies only between two study packs; a trial pack never imposes it. */
export function separationRule(level: InterferenceLevel, roleA: PackRole, roleB: PackRole): SeparationRule {
  const none: SeparationRule = { sameSession: 'allowed', cooldownHours: 0, cooldownScope: 'none', separateVoices: false, contrastModuleDefault: 'off' };
  if (roleA !== 'study' || roleB !== 'study' || level === 'none') return none;
  if (level === 'high') return { sameSession: 'never', cooldownHours: INTERFERENCE_COOLDOWN_HOURS, cooldownScope: 'all', separateVoices: true, contrastModuleDefault: 'off' };
  return { sameSession: 'notInMicro', cooldownHours: INTERFERENCE_COOLDOWN_HOURS, cooldownScope: 'micro', separateVoices: false, contrastModuleDefault: 'off' };
}

export function mayShareSession(rule: SeparationRule, sessionMinutes: number): boolean {
  if (rule.sameSession === 'never') return false;
  if (rule.sameSession === 'notInMicro') return sessionMinutes > INTERFERENCE_MICRO_MAX_MINUTES;
  return true;
}

/** §23.5 error-bank tag for interference from a source language: `INT-<SRC>`. */
export function interferenceTag(sourceLang: string): string {
  return `INT-${primary(sourceLang).toUpperCase()}`;
}
export function parseInterferenceTag(tag: string): string | undefined {
  const m = /^INT-([A-Za-z]{2,3})$/.exec(tag);
  return m ? m[1]!.toLowerCase() : undefined;
}

/** §23.6 learner metric: INT-<lang> errors per 100 productions; above 8 → pause new contrastive items, offer the contrast lab. */
export function interferenceRate(intErrors: number, productions: number): { per100: number; pauseContrastive: boolean; offerLab: boolean } {
  const per100 = productions > 0 ? round6((100 * intErrors) / productions) : 0;
  const over = per100 > INTERFERENCE_PAUSE_PER_100;
  return { per100, pauseContrastive: over, offerLab: over };
}
