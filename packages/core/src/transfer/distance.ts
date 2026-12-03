// ALGORITHMS §23.1: typological distance, closeness and the typology default map.
// Generic: every decision reads typology features; no language is named.
import {
  TRANSFER_CLOSENESS,
  TRANSFER_DISTANCE_WEIGHTS as W,
  TRANSFER_FAMILY_DIST,
  TRANSFER_MORPH_DIST,
  TRANSFER_SCRIPT_DIST,
} from '../config/defaults';
import type { ClusterEffectKind, StructuralFeature, TransferMap, TransferTarget, Typology } from './types';

/**
 * "Reader of typology `reader` can read script `script`" including configured reader relations
 * (`@lw/language-data` `readsScript`, e.g. a reader of one script reading a related one for meaning).
 */
export type ReadsScript = (reader: Typology, script: string) => boolean;

/** Same-script identity only (used when no relation-aware function is injected, and for the `skip` track). */
export const readsScriptDirect: ReadsScript = (reader, script) => reader.scripts.some((s) => s.id === script);

export function familyDist(a: Typology, b: Typology): number {
  if (a.family !== b.family) return TRANSFER_FAMILY_DIST.unrelated;
  if (a.branch !== undefined && a.branch === b.branch) return TRANSFER_FAMILY_DIST.sameBranch;
  return TRANSFER_FAMILY_DIST.sameFamily;
}

export function sharesScript(a: Typology, b: Typology): boolean {
  return a.scripts.some((s) => b.scripts.some((t) => t.id === s.id));
}

/** Same script 0; borrowed relation with meaning transfer 0.3 (either direction); unrelated 1. */
export function scriptDist(a: Typology, b: Typology, reads: ReadsScript = readsScriptDirect): number {
  if (sharesScript(a, b)) return TRANSFER_SCRIPT_DIST.same;
  const borrowed = (x: Typology, y: Typology) =>
    y.borrowedScripts.some((r) => r.transfers.includes('meaning') && reads(x, r.sourceScript));
  return borrowed(a, b) || borrowed(b, a) ? TRANSFER_SCRIPT_DIST.borrowedMeaning : TRANSFER_SCRIPT_DIST.unrelated;
}

export function morphDist(a: Typology['morphology'], b: Typology['morphology']): number {
  if (a === b) return 0;
  if (a === 'isolating' || b === 'isolating') return TRANSFER_MORPH_DIST.isolatingOther;
  const pair = new Set([a, b]);
  if (pair.has('agglutinative') && pair.has('fusional')) return TRANSFER_MORPH_DIST.aggFus;
  if (pair.has('agglutinative') && pair.has('polysynthetic')) return TRANSFER_MORPH_DIST.aggPoly;
  return TRANSFER_MORPH_DIST.fusPoly;
}

const sameSet = (a: readonly string[], b: readonly string[]) => a.length === b.length && a.every((x) => b.includes(x)) && b.every((x) => a.includes(x));

/** 0 = same language, 1 = maximally distant; symmetric. */
export function distance(a: Typology, b: Typology, reads: ReadsScript = readsScriptDirect): number {
  const d =
    W.family * familyDist(a, b) +
    W.script * scriptDist(a, b, reads) +
    W.wordOrder * (a.wordOrder === b.wordOrder ? 0 : 1) +
    W.morphology * morphDist(a.morphology, b.morphology) +
    W.prosody * (sameSet(a.prosody, b.prosody) ? 0 : 1) +
    W.gender * (a.gender === b.gender ? 0 : 1) +
    W.honorifics * (a.honorifics === b.honorifics ? 0 : 1) +
    W.articles * (a.articles === b.articles ? 0 : 1);
  return Math.round(d * 1e6) / 1e6;
}

export type Closeness = 'close' | 'medium' | 'distant';
export function closeness(d: number): Closeness {
  return d <= TRANSFER_CLOSENESS.close + 1e-9 ? 'close' : d <= TRANSFER_CLOSENESS.medium + 1e-9 ? 'medium' : 'distant';
}

/** Effect of one structural feature (source value vs target value); undefined = no entry. */
function featureEffect(f: StructuralFeature, src: Typology, tgt: Typology): ClusterEffectKind | undefined {
  const s = src[f];
  const t = tgt[f];
  const absent = (v: unknown) => v === 'none' || v === false;
  if (f === 'wordOrder' || f === 'morphology') return s === t ? 'accelerate' : f === 'wordOrder' ? 'contrast' : undefined;
  if (f === 'proDrop') return s === t ? undefined : 'contrast';
  if (s === t) return absent(t) ? undefined : 'accelerate';
  if (absent(t)) return undefined; // target lacks the feature: nothing to teach against
  return absent(s) ? 'contrast' : 'warn';
}

const FEATURES: readonly StructuralFeature[] = ['wordOrder', 'articles', 'gender', 'honorifics', 'caseMarking', 'proDrop', 'morphology'];

/**
 * §23.1 typology default map for a pair without a curated map: structural entries only (cluster effects from
 * shared/different features, prosody difficulties, script relation) — never word-level cognates or false friends.
 */
export function defaultMapFromTypology(sourceLang: string, source: Typology | undefined, target: TransferTarget, reads: ReadsScript = readsScriptDirect): TransferMap {
  const tgt = target.typology;
  const map: TransferMap = {
    sourceLang, targetLang: tgt.lang, version: `typology:${target.version}`, quality: 'typology',
    cognates: [], falseFriends: [], grammar: [], tips: [], phonology: [], supportRecommendation: {}, sources: [],
  };
  if (!source) return map;
  for (const f of FEATURES) {
    const clusterId = target.featureClusters?.[f];
    if (!clusterId) continue;
    const effect = featureEffect(f, source, tgt);
    if (effect) map.grammar.push({ clusterId, effect, sourceStructure: `${f}:${String(source[f])}`, note: {} });
  }
  for (const p of tgt.prosody) {
    const pronUnitId = target.prosodyPronUnits?.[p];
    map.phonology.push({ ...(pronUnitId ? { pronUnitId } : {}), sound: p, difficulty: source.prosody.includes(p) ? 'easy' : 'hard', note: {} });
  }
  if (!sharesScript(source, tgt)) {
    const rel = tgt.borrowedScripts.find((r) => reads(source, r.sourceScript));
    if (rel) map.sharedScript = { targetScript: rel.targetScript, sourceScript: rel.sourceScript, transfers: [...rel.transfers], exceptions: [] };
  }
  return map;
}
