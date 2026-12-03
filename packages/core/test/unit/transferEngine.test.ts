// ALGORITHMS §23.8 unit tests (ES cases = the "Spanish as proof" tests) + §23.1 distance, §23.4–§23.6 helpers.
import { describe, expect, it } from 'vitest';
import { typologyOf } from '@lw/language-data';
import {
  LearnerModel,
  morphDist,
  applyPriors,
  applyThetaBoosts,
  chooseSupport,
  closeness,
  computeTransferProfile,
  defaultMapFromTypology,
  distance,
  interferenceBetween,
  interferenceRate,
  interferenceTag,
  mayShareSession,
  parseInterferenceTag,
  quickCheckOutcome,
  resetQuickCheckCard,
  separationRule,
  spotCheckVerdict,
  transferSeedCard,
} from '../../src';
import type { PriorOp, PriorState, TransferInputs } from '../../src';
import {
  ES_MAPS, ES_TARGET, FR_ES, FR_MAPS, FR_TARGET, JA_MAPS, JA_SCRIPT_AIDS, JA_TARGET, NOW, OWNER, known, readsFx, typologyOfFx,
} from '../fixtures/transfer';

const inputs = (over: Partial<TransferInputs> & Pick<TransferInputs, 'repertoire' | 'target' | 'maps'>): TransferInputs => ({
  typologyOf: typologyOfFx, readsScript: readsFx, now: NOW, ...over,
});
const emptyState: PriorState = { knowledge: () => undefined, clusterK: () => undefined, hasCard: () => false };
const ofKind = <K extends PriorOp['op']>(ops: PriorOp[], k: K) => ops.filter((o): o is Extract<PriorOp, { op: K }> => o.op === k);
const T = (l: string) => typologyOf(l)!;

describe('§23.1 distance and closeness', () => {
  it('is 0 for identical typologies and symmetric', () => {
    expect(distance(T('es'), T('es'))).toBe(0);
    expect(distance(T('de'), T('es'))).toBe(distance(T('es'), T('de')));
  });
  it('reproduces the spec worked value zh→ja ≈ 0.76 (borrowed script with meaning transfer)', () => {
    expect(distance(T('zh'), T('ja'), readsFx)).toBeCloseTo(0.76, 6);
    expect(distance(T('zh'), T('ja'))).toBeCloseTo(0.9, 6); // without the reader relation the script is unrelated
  });
  it('fr–es is close, de–es medium, en–ja distant', () => {
    expect(closeness(distance(T('fr'), T('es')))).toBe('close');
    expect(closeness(distance(T('de'), T('es')))).toBe('medium');
    expect(closeness(distance(T('en'), T('ja')))).toBe('distant');
  });
});

describe('§23.8 transfer engine', () => {
  it('1. DE native on ES: cognates from the curated map, quick-check seeds, ser/estar contrast, nothing removed', () => {
    const tp = computeTransferProfile(inputs({ repertoire: [known('de', 'native')], target: ES_TARGET, maps: ES_MAPS }));
    expect(tp.cognateFastTrack.map((c) => c.unitId)).toEqual(['es.lex.familia', 'es.lex.informacion', 'es.lex.nacion']);
    expect(tp.sources).toEqual([expect.objectContaining({ lang: 'de', quality: 'curated' })]);
    expect(['mixed', 'contrastiveFirst']).toContain(tp.grammarOrdering);
    expect(tp.grammarOrdering).toBe('mixed'); // d(de, es) = 0.42
    expect(tp.clusterEffects['es.cl.VB']).toEqual({ effect: 'contrast', fromLang: 'de', unitIds: ['es.gram.ES033', 'es.gram.ES036'] });
    const ops = applyPriors({ profile: tp, now: NOW, state: emptyState });
    const seeds = ofKind(ops, 'seedCard');
    expect(seeds.map((s) => s.unitId)).toEqual(['es.lex.informacion', 'es.lex.nacion']); // 0.7 is cognateMed: K only
    for (const s of seeds) expect(s).toMatchObject({ stability: 4, seededBy: 'transfer', state: 2, due: NOW, taskVariant: 'quickCheck', facet: 'R' });
    expect(ofKind(ops, 'knowledge').find((k) => k.unitId === 'es.lex.familia')).toMatchObject({ k: 0.55, confidence: 'low', source: 'transfer' });
    const card = transferSeedCard(seeds[0]!, { profileId: 'p', schedulerVersion: 'v', paramsGroup: 'g' });
    expect(card).toMatchObject({ seededBy: 'transfer', stability: 4, state: 2, due: NOW, status: 'active' });
  });

  it('2. EN speaker (no CJK) on JA: full tracks, no meaning priors, category 5, intake 0.85', () => {
    const tp = computeTransferProfile(inputs({ repertoire: [known('en', 'native')], target: JA_TARGET, maps: JA_MAPS }));
    expect(tp.scriptTracks).toEqual({ Hira: 'full', Kana: 'full', Hani: 'full' });
    expect(tp.expectedHours.category).toBe(5);
    expect(tp.intakeMultiplier).toBe(0.85);
    expect(tp.grammarOrdering).toBe('foundationsFirst');
    const ops = applyPriors({ profile: tp, now: NOW, state: emptyState, scriptAids: JA_SCRIPT_AIDS, maps: JA_MAPS });
    expect(ofKind(ops, 'knowledge').filter((k) => k.aspect === 'reading-meaning')).toEqual([]);
  });

  it('3. ZH native on JA: kanji meaningKnown, meaning priors 0.75 low, readings untouched, 手紙 interference, category 4', () => {
    const tp = computeTransferProfile(inputs({ repertoire: [known('zh', 'native')], target: JA_TARGET, maps: JA_MAPS }));
    expect(tp.scriptTracks).toEqual({ Hira: 'full', Kana: 'full', Hani: 'meaningKnown' });
    expect(tp.expectedHours.category).toBe(4);
    expect(tp.thetaBoost.reading).toBeGreaterThanOrEqual(8);
    const ops = applyPriors({ profile: tp, now: NOW, state: emptyState, scriptAids: JA_SCRIPT_AIDS, maps: JA_MAPS });
    const meaning = ofKind(ops, 'knowledge').filter((k) => k.aspect === 'reading-meaning');
    expect(meaning.map((m) => m.unitId)).toEqual(['ja.kanji.学', 'ja.kanji.生']); // exceptions and the false friend stay out
    for (const m of meaning) expect(m).toMatchObject({ k: 0.75, confidence: 'low' });
    expect(ofKind(ops, 'knowledge').some((k) => k.unitId.startsWith('ja.kanji.') && k.aspect === 'reading')).toBe(false);
    expect(ofKind(ops, 'interferenceItem')).toEqual([expect.objectContaining({ unitId: 'ja.lex.tegami', fromLang: 'zh', severity: 'high' })]);
    const en = computeTransferProfile(inputs({ repertoire: [known('en', 'native')], target: JA_TARGET, maps: JA_MAPS }));
    expect(tp.expectedHours.category).toBe(en.expectedHours.category - 1);
  });

  it('3b. a Chinese speaker below B1 does not get the meaningKnown track', () => {
    const tp = computeTransferProfile(inputs({ repertoire: [known('en', 'native'), known('zh', 'A2')], target: JA_TARGET, maps: JA_MAPS }));
    expect(tp.scriptTracks['Hani']).toBe('full');
  });

  it('4. owner repertoire on ES: fr interference high, FR/ES separated, support choice, merged cognates', () => {
    const tp = computeTransferProfile(inputs({ repertoire: OWNER, target: ES_TARGET, maps: ES_MAPS, supportLangs: ['en', 'de'] }));
    expect(tp.interferenceWatch['fr']).toBe('high');
    const rule = separationRule(tp.interferenceWatch['fr']!, 'study', 'study');
    for (const m of [2, 5, 15, 30, 60]) expect(mayShareSession(rule, m)).toBe(false);
    expect(rule.cooldownHours).toBe(4);
    expect(separationRule('high', 'study', 'trial').sameSession).toBe('allowed'); // trial packs never impose it
    // false friend shared with French: fr only if ≥ B2, else en/de
    const profile = { repertoire: OWNER, supportLangs: ['en', 'de'], uiLang: 'de' };
    const ffLang = chooseSupport('falseFriend', { id: 'es.lex.quitar' }, tp, profile, { packSupport: ES_TARGET.supportLanguages });
    expect(['en', 'de']).toContain(ffLang);
    const ownerB2 = OWNER.map((k) => (k.lang === 'fr' ? { ...k, level: 'B2' as const } : k));
    const tp2 = computeTransferProfile(inputs({ repertoire: ownerB2, target: ES_TARGET, maps: ES_MAPS }));
    expect(chooseSupport('falseFriend', { id: 'es.lex.quitar' }, tp2, { ...profile, repertoire: ownerB2 }, {})).toBe('fr');
    // DE→ES (0.9) and EN→ES (0.95) cognates merged with the higher confidence
    const nacion = tp.cognateFastTrack.filter((c) => c.unitId === 'es.lex.nacion');
    expect(nacion).toEqual([{ unitId: 'es.lex.nacion', fromLang: 'en', confidence: 0.95 }]);
    // a false friend (actualmente from en) is never fast-tracked even when another map lists it as cognate
    expect(tp.cognateFastTrack.some((c) => c.unitId === 'es.lex.actualmente')).toBe(false);
    expect(tp.notes['es.lex.actualmente']).toMatchObject({ kind: 'falseFriend', fromLang: 'en', targetMeaning: 'currently' });
  });

  it('5. EN speaker on FR: faux amis flagged with contrast cards and audit weight 2.0', () => {
    const tp = computeTransferProfile(inputs({ repertoire: [known('en', 'native')], target: FR_TARGET, maps: FR_MAPS }));
    const ops = applyPriors({ profile: tp, now: NOW, state: emptyState });
    const items = ofKind(ops, 'interferenceItem');
    expect(items.map((i) => i.unitId)).toEqual(['fr.lex.actuellement', 'fr.lex.librairie']);
    for (const i of items) expect(i).toMatchObject({ auditWeight: 2, contrastCard: true, frontierWeight: 1.3, extraHeldOutProbe: true });
    expect(ofKind(ops, 'seedCard').some((s) => s.unitId === 'fr.lex.actuellement')).toBe(false);
  });

  it('6. unmapped pair (synthetic KO→JA): typology default map, SOV match accelerates the word-order cluster, no cognates', () => {
    const tp = computeTransferProfile(inputs({ repertoire: [known('ko', 'native')], target: JA_TARGET, maps: JA_MAPS }));
    expect(tp.sources).toEqual([expect.objectContaining({ lang: 'ko', quality: 'typology' })]);
    expect(tp.clusterEffects['ja.cl.C23']).toEqual({ effect: 'accelerate', fromLang: 'ko' });
    expect(tp.clusterEffects['ja.cl.KG']).toEqual({ effect: 'accelerate', fromLang: 'ko' }); // honorifics shared
    expect(tp.cognateFastTrack).toEqual([]);
    expect(tp.falseFriends).toEqual([]);
    expect(tp.probeOrder.slice(0, 2)).toEqual(['cluster:ja.cl.C23|written_production', 'cluster:ja.cl.C23|reading']);
    const m = defaultMapFromTypology('ko', typologyOfFx('ko'), JA_TARGET);
    expect(m.phonology).toContainEqual(expect.objectContaining({ pronUnitId: 'ja.pron.PA-F1', difficulty: 'hard' }));
  });

  it('7. correction by probing: failed quick check resets to New with K 0.3; two spot-check failures reopen', () => {
    expect(quickCheckOutcome({ correct: true, confidence: 'sure' })).toEqual({ keep: true });
    expect(quickCheckOutcome({ correct: true, confidence: 'unsure' })).toEqual({ keep: false, k: 0.3, note: 'looked-familiar-differs' });
    expect(quickCheckOutcome({ correct: false, confidence: 'sure' })).toMatchObject({ keep: false, k: 0.3 });
    const seed = transferSeedCard(
      { op: 'seedCard', unitId: 'u', facet: 'R', state: 2, stability: 4, difficulty: 4, due: NOW, seededBy: 'transfer', taskVariant: 'quickCheck', fromLang: 'de' },
      { profileId: 'p', schedulerVersion: 'v', paramsGroup: 'g' },
    );
    expect(resetQuickCheckCard(seed, NOW + 1)).toMatchObject({ state: 0, stability: 0, reps: 0, due: NOW + 1 });
    expect(spotCheckVerdict(1)).toEqual({ reopen: false });
    expect(spotCheckVerdict(2)).toEqual({ reopen: true, k: 0, descendantKMax: 0.3, source: 'probe' });
  });

  it('10. chooseSupport pronunciation for ZH+DE+EN on FR /y/ prefers de (/y/ ≈ ü)', () => {
    const rep = [known('zh', 'native'), known('de', 'native'), known('en', 'native')];
    const tp = computeTransferProfile(inputs({ repertoire: rep, target: FR_TARGET, maps: FR_MAPS }));
    expect(tp.pronunciationTargets.find((p) => p.unitId === 'fr.pron.y')).toMatchObject({ helperLang: 'de' });
    expect(chooseSupport('pronunciation', { id: 'fr.pron.y' }, tp, { repertoire: rep, supportLangs: ['en'], uiLang: 'en' }, { packSupport: FR_TARGET.supportLanguages })).toBe('de');
    // nasal vowels: hard from de → emphasised
    expect(tp.pronunciationTargets.find((p) => p.unitId === 'fr.pron.nasal')!.weight).toBeGreaterThan(1);
  });
});

describe('§23.3 applyPriors details', () => {
  it('never lowers an existing K and does not reseed an existing card', () => {
    const tp = computeTransferProfile(inputs({ repertoire: [known('de', 'native')], target: ES_TARGET, maps: ES_MAPS }));
    const state: PriorState = { knowledge: () => 0.9, clusterK: () => 0.9, hasCard: () => true };
    const ops = applyPriors({ profile: tp, now: NOW, state });
    expect(ofKind(ops, 'knowledge')).toEqual([]);
    expect(ofKind(ops, 'clusterPrior')).toEqual([]);
    expect(ofKind(ops, 'seedCard')).toEqual([]);
  });
  it('cluster effects: accelerate → prior 0.5; contrast/warn → contrast card', () => {
    const tp = computeTransferProfile(inputs({ repertoire: [known('de', 'native')], target: ES_TARGET, maps: ES_MAPS }));
    const ops = applyPriors({ profile: tp, now: NOW, state: emptyState });
    expect(ofKind(ops, 'clusterPrior')).toEqual([expect.objectContaining({ clusterId: 'es.cl.RG', k: 0.5, confidence: 'low' })]);
    expect(ofKind(ops, 'contrastCard').map((c) => c.clusterId)).toEqual(['es.cl.NO', 'es.cl.VB']);
  });
  it('θ boosts apply to the global skill cells', () => {
    const tp = computeTransferProfile(inputs({ repertoire: [known('zh', 'native')], target: JA_TARGET, maps: JA_MAPS }));
    const model = new LearnerModel({ targetSuccess: 0.85, band: [0.8, 0.9], widenTo: [0.7, 0.95], prereqThreshold: 0.7, thetaMax: 108, skillOffsets: {}, skillOffsetOverrides: {} });
    model.seedSkill('reading', 30);
    applyThetaBoosts(model, applyPriors({ profile: tp, now: NOW, state: emptyState }));
    expect(model.theta('skill:reading')).toBeCloseTo(30 + tp.thetaBoost.reading!, 6);
  });
});

describe('§23.5–§23.6 interference helpers', () => {
  it('interferenceBetween is symmetric and honours curated overrides', () => {
    expect(interferenceBetween(T('fr'), T('es'), [])).toBe('high');
    expect(interferenceBetween(T('es'), T('fr'), [FR_ES])).toBe('high');
    expect(interferenceBetween(T('en'), T('ja'), [])).toBe('none');
    expect(interferenceBetween(T('es'), T('en'), [])).toBe('medium');
    expect(interferenceBetween(T('es'), T('en'), [{ ...FR_ES, sourceLang: 'en', interference: 'none' }])).toBe('none');
  });
  it('medium separates only micro sessions', () => {
    const r = separationRule('medium', 'study', 'study');
    expect(mayShareSession(r, 5)).toBe(false);
    expect(mayShareSession(r, 15)).toBe(true);
    expect(r.cooldownScope).toBe('micro');
  });
  it('INT tags and the 8/100 pause rule', () => {
    expect(interferenceTag('fr')).toBe('INT-FR');
    expect(parseInterferenceTag('INT-FR')).toBe('fr');
    expect(parseInterferenceTag('GR-AGR')).toBeUndefined();
    expect(interferenceRate(8, 100)).toMatchObject({ per100: 8, pauseContrastive: false });
    expect(interferenceRate(9, 100)).toMatchObject({ pauseContrastive: true, offerLab: true });
  });
});

describe('§23.4 chooseSupport fallbacks', () => {
  it('grammar: item-specific source (closest contrast) when known ≥ B2', () => {
    const tp = computeTransferProfile(inputs({ repertoire: OWNER, target: ES_TARGET, maps: ES_MAPS }));
    expect(chooseSupport('grammar', { id: 'es.gram.ES033', clusterId: 'es.cl.VB' }, tp, { repertoire: OWNER, supportLangs: ['de'], uiLang: 'de' })).toBe('en');
  });
  it("a curated 'avoid' blocks the item-specific source too", () => {
    const rep = [known('zh', 'native'), known('en', 'C1')];
    const tp = computeTransferProfile(inputs({ repertoire: rep, target: JA_TARGET, maps: JA_MAPS }));
    expect(tp.clusterEffects['ja.cl.C23']!.fromLang).toBe('zh');
    expect(tp.supportPolicy.grammar).toEqual(['en']);
    expect(chooseSupport('grammar', { id: 'ja.gram.X', clusterId: 'ja.cl.C23' }, tp, { repertoire: rep, supportLangs: ['zh'], uiLang: 'zh' })).toBe('en');
    expect(chooseSupport('scriptNote', { id: 'ja.kanji.学' }, tp, { repertoire: rep, supportLangs: [], uiLang: 'en' })).toBe('zh');
  });
  it('falls back to support languages, the caller-given fallback, then the UI language, within pack coverage', () => {
    const rep = [known('fr', 'B1')];
    const tp = computeTransferProfile(inputs({ repertoire: rep, target: ES_TARGET, maps: ES_MAPS }));
    const p = { repertoire: rep, supportLangs: [] as string[], uiLang: 'de' };
    expect(chooseSupport('gloss', { id: 'u' }, tp, p, { packSupport: ['en', 'de'], fallbackLang: 'en' })).toBe('en');
    expect(chooseSupport('gloss', { id: 'u' }, tp, p, { packSupport: ['en', 'de'] })).toBe('de');
    expect(chooseSupport('gloss', { id: 'u' }, tp, { ...p, supportLangs: ['zh', 'en'] }, { packSupport: ['en', 'de'] })).toBe('en');
    expect(chooseSupport('gloss', { id: 'u' }, tp, p, { packSupport: ['xx'] })).toBe('xx');
  });
  it('morphology matrix and unrestricted separation', () => {
    expect(morphDist('agglutinative', 'polysynthetic')).toBe(0.5);
    expect(morphDist('fusional', 'polysynthetic')).toBe(0.75);
    expect(morphDist('isolating', 'fusional')).toBe(1);
    expect(mayShareSession(separationRule('none', 'study', 'study'), 2)).toBe(true);
  });
});
