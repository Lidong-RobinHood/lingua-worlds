// Transfer fixtures: abridged maps of LANGUAGE_PACK_SPEC §8.3 (ids in the curriculum style) and target descriptions.
// Typologies come from the real registry in @lw/language-data; a synthetic `ko` typology covers the unmapped-pair case.
import { readsScript, typologyOf } from '@lw/language-data';
import type { Typology } from '@lw/language-data';
import type { KnownLanguage, TransferMap, TransferTarget } from '../../src';

const KO: Typology = {
  lang: 'ko', family: 'Koreanic', scripts: [{ id: 'Hang', name: 'hangul' }], borrowedScripts: [],
  wordOrder: 'SOV', morphology: 'agglutinative', prosody: ['syllable-timed'], gender: 'none', honorifics: 'grammaticalised',
  articles: 'none', caseMarking: 'particles', proDrop: true, cognateFamilies: ['Sino-xenic', 'English-loans'],
};
export const typologyOfFx = (lang: string): Typology | undefined => (lang === 'ko' ? KO : typologyOf(lang));
export const readsFx = readsScript;

const empty = { cognates: [], falseFriends: [], grammar: [], tips: [], phonology: [], supportRecommendation: {}, sources: ['fixture'] };
const map = (m: Partial<TransferMap> & { sourceLang: string; targetLang: string }): TransferMap => ({ version: '1', quality: 'curated', ...empty, ...m });

const hours = (k: number) => [{ label: 'M1', from: 100 * k, to: 150 * k }];
const hoursByCategory = { 1: hours(1), 2: hours(2), 3: hours(3), 4: hours(4), 5: hours(5) };

export const ES_TARGET: TransferTarget = {
  typology: typologyOf('es')!, version: '0.1.0', pronUnits: ['es.pron.rr', 'es.pron.vowels'], placementOrder: ['es.cl.NO', 'es.cl.VB', 'es.cl.PR', 'es.cl.SJ', 'es.cl.RG'],
  hoursByCategory, hoursSource: 'fixture', supportLanguages: ['en', 'de'], lexemeCount: 40,
};
export const JA_TARGET: TransferTarget = {
  typology: typologyOf('ja')!, version: '0.1.0', pronUnits: ['ja.pron.PA-F1', 'ja.pron.voicing'], placementOrder: ['ja.cl.C23', 'ja.cl.C30'],
  hoursByCategory, hoursSource: 'fixture', supportLanguages: ['en', 'de', 'zh'], lexemeCount: 100,
  featureClusters: { wordOrder: 'ja.cl.C23', honorifics: 'ja.cl.KG' }, prosodyPronUnits: { 'pitch-accent': 'ja.pron.PA-F1' },
};
export const FR_TARGET: TransferTarget = {
  typology: typologyOf('fr')!, version: '0.1.0', pronUnits: ['fr.pron.y', 'fr.pron.nasal'], placementOrder: ['fr.cl.AR', 'fr.cl.PT', 'fr.cl.RG'],
  hoursByCategory, hoursSource: 'fixture', supportLanguages: ['en', 'de', 'zh'], lexemeCount: 100,
};

export const DE_ES = map({
  sourceLang: 'de', targetLang: 'es',
  cognates: [
    { unitId: 'es.lex.nacion', sourceForm: 'Nation', confidence: 0.9, pattern: '-tion → -ción' },
    { unitId: 'es.lex.informacion', sourceForm: 'Information', confidence: 0.85 },
    { unitId: 'es.lex.familia', sourceForm: 'Familie', confidence: 0.7 },
  ],
  falseFriends: [{ unitId: 'es.lex.alto', sourceForm: 'alt', sourceMeaning: 'old', targetMeaning: 'tall/high', severity: 'medium' }],
  grammar: [
    { clusterId: 'es.cl.VB', unitIds: ['es.gram.ES033', 'es.gram.ES036'], effect: 'contrast', sourceStructure: 'sein', note: { de: 'sein = ser und estar.' } },
    { clusterId: 'es.cl.RG', effect: 'accelerate', sourceStructure: 'du/Sie', note: {} },
    { clusterId: 'es.cl.NO', effect: 'warn', sourceStructure: '3 genders', note: {} },
  ],
  phonology: [{ sound: '/x/', difficulty: 'easy', helper: 'ch', note: {} }, { pronUnitId: 'es.pron.rr', sound: 'rr', difficulty: 'hard', note: {} }],
  supportRecommendation: { pronunciation: 'source' },
});
export const EN_ES = map({
  sourceLang: 'en', targetLang: 'es',
  cognates: [
    { unitId: 'es.lex.nacion', sourceForm: 'nation', confidence: 0.95 },
    { unitId: 'es.lex.familia', sourceForm: 'family', confidence: 0.8 },
    { unitId: 'es.lex.actualmente', sourceForm: 'actually', confidence: 0.9 },
  ],
  falseFriends: [
    { unitId: 'es.lex.embarazada', sourceForm: 'embarrassed', sourceMeaning: 'ashamed', targetMeaning: 'pregnant', severity: 'high' },
    { unitId: 'es.lex.actualmente', sourceForm: 'actually', sourceMeaning: 'in fact', targetMeaning: 'currently', severity: 'high' },
    { unitId: 'es.lex.quitar', sourceForm: 'quit', sourceMeaning: 'stop', targetMeaning: 'remove', severity: 'medium' },
  ],
  grammar: [
    { clusterId: 'es.cl.VB', unitIds: ['es.gram.ES033', 'es.gram.ES036'], effect: 'contrast', sourceStructure: 'be', note: {} },
    { clusterId: 'es.cl.PR', effect: 'contrast', sourceStructure: 'I like X', note: {} },
  ],
  phonology: [{ pronUnitId: 'es.pron.vowels', sound: 'unstressed vowels', difficulty: 'interference', note: {} }],
  supportRecommendation: { falseFriend: 'source' },
});
export const FR_ES = map({
  sourceLang: 'fr', targetLang: 'es', interference: 'high',
  cognates: [{ unitId: 'es.lex.libertad', sourceForm: 'liberté', confidence: 0.9 }],
  falseFriends: [
    { unitId: 'es.lex.quitar', sourceForm: 'quitter', sourceMeaning: 'to leave', targetMeaning: 'to remove', severity: 'high' },
    { unitId: 'es.lex.salir', sourceForm: 'salir', sourceMeaning: 'to make dirty', targetMeaning: 'to go out', severity: 'high' },
  ],
  grammar: [
    { clusterId: 'es.cl.SJ', effect: 'accelerate', sourceStructure: 'subjonctif', note: {} },
    { clusterId: 'es.cl.VB', unitIds: ['es.gram.ES033', 'es.gram.ES036'], effect: 'contrast', sourceStructure: 'être', note: {} },
  ],
  supportRecommendation: { falseFriend: 'source', grammar: 'source' },
});
export const ES_MAPS = [DE_ES, EN_ES, FR_ES];

export const ZH_JA = map({
  sourceLang: 'zh', targetLang: 'ja', interference: 'medium',
  sharedScript: {
    targetScript: 'Hani', sourceScript: 'Hani', transfers: ['meaning'],
    exceptions: [{ unitId: 'ja.lex.tegami', kind: 'meaningDiffers' }, { unitId: 'ja.kanji.働', kind: 'notInSource' }],
  },
  cognates: [{ unitId: 'ja.lex.keizai', sourceForm: '经济', confidence: 0.9 }, { unitId: 'ja.lex.gakusei', sourceForm: '学生', confidence: 0.9 }],
  falseFriends: [{ unitId: 'ja.lex.tegami', sourceForm: '手纸', sourceMeaning: 'toilet paper', targetMeaning: 'letter', severity: 'high' }],
  grammar: [{ clusterId: 'ja.cl.C23', effect: 'contrast', sourceStructure: 'SVO', note: {} }, { clusterId: 'ja.cl.C30', effect: 'accelerate', sourceStructure: 'measure words', note: {} }],
  supportRecommendation: { scriptNote: 'source', falseFriend: 'source', grammar: 'avoid' },
});
export const EN_JA = map({ sourceLang: 'en', targetLang: 'ja', grammar: [{ clusterId: 'ja.cl.C23', effect: 'contrast', sourceStructure: 'SVO', note: {} }] });
export const JA_MAPS = [ZH_JA, EN_JA];
/** what the ja pack's scriptAids would report for a meaningKnown kanji track. */
export const JA_SCRIPT_AIDS = {
  unitsWithTransferredMeaning: (tracks: Record<string, string>) =>
    tracks['Hani'] === 'meaningKnown' ? ['ja.kanji.学', 'ja.kanji.生', 'ja.kanji.働', 'ja.lex.tegami'] : [],
};

export const DE_FR = map({
  sourceLang: 'de', targetLang: 'fr',
  cognates: [{ unitId: 'fr.lex.information', sourceForm: 'Information', confidence: 0.95 }],
  falseFriends: [{ unitId: 'fr.lex.chance', sourceForm: 'Chance', sourceMeaning: 'opportunity', targetMeaning: 'luck', severity: 'high' }],
  grammar: [{ clusterId: 'fr.cl.AR', effect: 'warn', sourceStructure: '3 genders', note: {} }],
  phonology: [{ pronUnitId: 'fr.pron.y', sound: '/y/', difficulty: 'easy', helper: 'ü', note: { de: 'Wie ü in über.' } }, { pronUnitId: 'fr.pron.nasal', sound: 'nasal vowels', difficulty: 'hard', note: {} }],
  supportRecommendation: { pronunciation: 'source', falseFriend: 'source' },
});
export const EN_FR = map({
  sourceLang: 'en', targetLang: 'fr',
  falseFriends: [
    { unitId: 'fr.lex.actuellement', sourceForm: 'actually', sourceMeaning: 'in fact', targetMeaning: 'currently', severity: 'high' },
    { unitId: 'fr.lex.librairie', sourceForm: 'library', sourceMeaning: 'library', targetMeaning: 'bookshop', severity: 'high' },
  ],
  grammar: [{ clusterId: 'fr.cl.AR', effect: 'contrast', sourceStructure: 'no gender', note: {} }],
  phonology: [{ pronUnitId: 'fr.pron.y', sound: '/y/ vs /u/', difficulty: 'hard', note: {} }],
  supportRecommendation: { falseFriend: 'source' },
});
export const FR_MAPS = [DE_FR, EN_FR];

export const known = (lang: string, level: KnownLanguage['level'], extra: Partial<KnownLanguage> = {}): KnownLanguage => ({
  lang, level, source: 'self', acquisition: level === 'native' ? 'native' : 'learned', ...extra,
});
export const OWNER = [known('zh', 'native'), known('de', 'native'), known('en', 'native'), known('fr', 'B1')];
export const NOW = Date.UTC(2026, 11, 3, 9);
