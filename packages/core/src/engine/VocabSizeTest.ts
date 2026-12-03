// ALGORITHMS §26.7 monthly yes/no vocabulary test with pseudowords (also offered once in placement, §6.4).
// 60 items = 48 real lemmas across the pack's frequency bands + 12 pack pseudowords; false-alarm correction.
// Updates only priors (raise-only K for reading, confidence 'low') and the reading cell with weight 0.5;
// never FSRS, never mastery. Pure.
import { YESNO_TEST } from '../config/defaults';
import type { Rng } from '../ports/platform';
import type { KnowledgeWrite } from './KnowledgeEffects';

const DAY = 86_400_000;

export interface VocabBand {
  id: string;
  /** number of lemmas the band stands for (for the size estimate). */
  size: number;
  /** candidate real lemmas of the band (unit ids + display form). */
  lemmas: readonly { unitId: string; form: string }[];
}

export type VocabTestItem = { kind: 'real'; unitId: string; form: string; band: string } | { kind: 'pseudo'; form: string };

/** Offered (never forced) when no test was taken yet or ≥ offerEveryDaysMin (28) days have passed. */
export function vocabTestOffered(lastTakenAt: number | undefined, now: number): boolean {
  return lastTakenAt === undefined || now - lastTakenAt >= YESNO_TEST.offerEveryDaysMin * DAY;
}

function sample<T>(xs: readonly T[], n: number, rng: Rng): T[] {
  const out = [...xs];
  for (let k = out.length - 1; k > 0; k--) {
    const j = Math.floor(rng.next() * (k + 1));
    [out[k], out[j]] = [out[j]!, out[k]!];
  }
  return out.slice(0, Math.max(0, n));
}

/**
 * 48 real lemmas spread evenly over the bands (remainder to the first bands; a band with too few lemmas passes its
 * share on to the next ones) + 12 pseudowords, all in rng order.
 */
export function buildVocabTest(i: { bands: readonly VocabBand[]; pseudowords: readonly string[]; rng: Rng }): VocabTestItem[] {
  const bands = i.bands.filter((b) => b.lemmas.length > 0);
  const real: VocabTestItem[] = [];
  let need = YESNO_TEST.real;
  bands.forEach((b, k) => {
    const share = Math.ceil(need / (bands.length - k));
    const got = sample(b.lemmas, Math.min(share, b.lemmas.length), i.rng);
    need -= got.length;
    for (const l of got) real.push({ kind: 'real', unitId: l.unitId, form: l.form, band: b.id });
  });
  const pseudo: VocabTestItem[] = sample([...new Set(i.pseudowords)], YESNO_TEST.pseudo, i.rng).map((form) => ({ kind: 'pseudo', form }));
  return sample([...real, ...pseudo], real.length + pseudo.length, i.rng);
}

export interface VocabAnswer {
  item: VocabTestItem;
  yes: boolean;
}

export interface BandEstimate {
  band: string;
  hit: number;
  corrected: number;
  estimate: number;
}

export type VocabTestResult =
  | { discarded: true; fa: number; noteKey: 'vocabTest.tooManyFalseAlarms' }
  | {
      discarded: false;
      hit: number;
      fa: number;
      corrected: number;
      bands: BandEstimate[];
      /** vocabulary-size estimate with a range (Progress, "estimate"). */
      estimate: { low: number; mid: number; high: number };
      /** priors for real lemmas answered "yes": K = corrected × priorK, raise only, confidence 'low'. */
      knowledge: KnowledgeWrite[];
      /** learner-model updates for `skill:reading` with weight 0.5 (yes → 1, no → 0; yes/no is a 2-choice format). */
      modelUpdates: { unitId: string; outcome: 0 | 1; weight: number; format: 'mc2' }[];
    };

/** Correction for guessing: (hit − fa) / (1 − fa), clamped to [0, 1]. */
export function correctedScore(hit: number, fa: number): number {
  if (fa >= 1) return 0;
  return Math.min(1, Math.max(0, (hit - fa) / (1 - fa)));
}

/**
 * Scores the test. fa > maxFalseAlarm (0.25) discards it ("Too many yes to made-up words — try again another day").
 * Rates use the items actually shown (48 / 12 when the full test ran).
 */
export function scoreVocabTest(i: { answers: readonly VocabAnswer[]; bands: readonly Pick<VocabBand, 'id' | 'size'>[] }): VocabTestResult {
  const real = i.answers.filter((a): a is VocabAnswer & { item: Extract<VocabTestItem, { kind: 'real' }> } => a.item.kind === 'real');
  const pseudo = i.answers.filter((a) => a.item.kind === 'pseudo');
  const fa = pseudo.length ? pseudo.filter((a) => a.yes).length / pseudo.length : 0;
  if (fa > YESNO_TEST.maxFalseAlarm + 1e-9) return { discarded: true, fa, noteKey: 'vocabTest.tooManyFalseAlarms' };
  const hit = real.length ? real.filter((a) => a.yes).length / real.length : 0;
  const corrected = correctedScore(hit, fa);
  let mid = 0;
  let variance = 0;
  const bands: BandEstimate[] = [];
  for (const b of i.bands) {
    const rs = real.filter((a) => a.item.band === b.id);
    if (!rs.length) continue;
    const h = rs.filter((a) => a.yes).length / rs.length;
    const c = correctedScore(h, fa);
    const estimate = c * b.size;
    bands.push({ band: b.id, hit: h, corrected: c, estimate });
    mid += estimate;
    variance += ((c * (1 - c)) / rs.length) * b.size * b.size;
  }
  const total = i.bands.reduce((a, b) => a + b.size, 0);
  const half = YESNO_TEST.rangeZ * Math.sqrt(variance);
  const estimate = { low: Math.max(0, Math.round(mid - half)), mid: Math.round(mid), high: Math.min(total, Math.round(mid + half)) };
  const k = corrected * YESNO_TEST.priorK;
  const knowledge: KnowledgeWrite[] =
    k > 0 ? real.filter((a) => a.yes).map((a): KnowledgeWrite => ({ unitId: a.item.unitId, skill: 'reading', K: k, mode: 'raise', source: 'probe', inferred: 1, confidence: 'low' })) : [];
  const modelUpdates = real.map((a) => ({ unitId: a.item.unitId, outcome: (a.yes ? 1 : 0) as 0 | 1, weight: YESNO_TEST.modelWeight, format: 'mc2' as const }));
  return { discarded: false, hit, fa, corrected, bands, estimate, knowledge, modelUpdates };
}
