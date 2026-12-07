// LANGUAGE_PACK_SPEC §3.2 (fr word details, ADR-0052 Proposed): part-of-speech label, gender with article, plural,
// adjective forms, and the tense and person of a verb form. The lookup already knows the dictionary form (glossary
// form list or lemma candidates); this file only reads the ending against the ending tables below and a short table
// of irregular forms. Several readings are all listed (finit: present or simple past); a form no table explains is
// only called "a form of …". Self-written rules and tables (own content, CC BY 4.0); not a full conjugation engine.
import type { WordDetailProvider } from '@lw/core';

type Note = { en: string; de: string; zh: string };
const n = (en: string, de: string, zh: string): Note => ({ en, de, zh });

const POS: Record<string, Note> = {
  nm: n('noun, masculine', 'Nomen, maskulin', '名词（阳性）'),
  nf: n('noun, feminine', 'Nomen, feminin', '名词（阴性）'),
  n: n('noun (masculine or feminine)', 'Nomen (maskulin oder feminin)', '名词（阴阳性皆可）'),
  nmpl: n('noun, masculine plural', 'Nomen, maskulin Plural', '名词（阳性复数）'),
  nfpl: n('noun, feminine plural', 'Nomen, feminin Plural', '名词（阴性复数）'),
  v: n('verb', 'Verb', '动词'),
  adj: n('adjective', 'Adjektiv', '形容词'),
  adv: n('adverb', 'Adverb', '副词'),
  det: n('determiner', 'Begleiter', '限定词'),
  prep: n('preposition', 'Präposition', '介词'),
  conj: n('conjunction', 'Konjunktion', '连词'),
  pron: n('pronoun', 'Pronomen', '代词'),
  num: n('number', 'Zahlwort', '数词'),
  int: n('interjection', 'Interjektion', '感叹词'),
  exp: n('expression', 'Ausdruck', '惯用表达'),
  name: n('name', 'Eigenname', '专有名词'),
};

const TENSE: Record<string, Note> = {
  pres: n('present', 'Präsens', '现在时'),
  impf: n('imperfect (was …ing, used to)', 'Imparfait (Verlauf, Gewohnheit)', '未完成过去时'),
  ps: n('simple past (story tense)', 'Passé simple (Erzählzeit)', '简单过去时（书面叙事）'),
  fut: n('future', 'Futur', '将来时'),
  cond: n('conditional (would …)', 'Konditional (würde …)', '条件式'),
  subj: n('subjunctive', 'Subjonctif', '虚拟式'),
  pp: n('past participle', 'Partizip Perfekt', '过去分词'),
  ppres: n('present participle (…ing)', 'Partizip Präsens', '现在分词'),
};
const PERSON = ['je', 'tu', 'il/elle', 'nous', 'vous', 'ils/elles'];

type Row = [ending: string, tense: string, persons?: number[]];
const rows = (tense: string, endings: string, persons: number[][]): Row[] => endings.split(' ').map((e, i) => [e, tense, persons[i]!]);
const SIX = [[0], [1], [2], [3], [4], [5]];
const IMPF = rows('impf', 'ais ait ions iez aient', [[0, 1], [2], [3], [4], [5]]);
const PP = (endings: string): Row[] => endings.split(' ').map((e) => [e, 'pp']);
const PPRES: Row[] = ['ant', 'ante', 'ants', 'antes'].map((e) => [e, 'ppres']);
const ER: Row[] = [
  ...rows('pres', 'e es ons ez ent', [[0, 2], [1], [3], [4], [5]]),
  ...IMPF,
  ...rows('ps', 'ai as a âmes âtes èrent', SIX),
  ...rows('fut', 'erai eras era erons erez eront', SIX),
  ...rows('cond', 'erais erait erions eriez eraient', [[0, 1], [2], [3], [4], [5]]),
  ...PP('é ée és ées'),
  ...PPRES,
];
const PS_I = rows('ps', 'is it îmes îtes irent', [[0, 1], [2], [3], [4], [5]]);
const G3: Row[] = [
  ...IMPF,
  ...rows('fut', 'rai ras ra rons rez ront', SIX),
  ...rows('cond', 'rais rait rions riez raient', [[0, 1], [2], [3], [4], [5]]),
  ...rows('pres', 'ons ez ent', [[3], [4], [5]]),
  ...rows('ps', 'us ut ûmes ûtes urent ins int inrent', [[0, 1], [2], [3], [4], [5], [0, 1], [2], [5]]),
  ...PPRES,
];
const PRES_ST = rows('pres', 's t', [[0, 1], [2]]);
// finir type: present in -is, -it, -issons …
const IR_ISS: Row[] = [...rows('pres', 'is it issons issez issent', [[0, 1], [2], [3], [4], [5]]), ...PS_I, ...PP('i ie is ies'), ...G3];
// partir, venir, ouvrir type (no -iss-)
const IR_S: Row[] = [...PRES_ST, ...rows('pres', 'iens ient', [[0, 1], [2]]), ...PS_I, ...PP('i ie is ies u ue us ues ert erte erts ertes'), ...G3];
const NOT_ISS = /(partir|sortir|sentir|mentir|dormir|servir|courir|mourir|venir|tenir|vrir|frir|cueillir|fuir|quérir|vêtir|bouillir)$/;
// ouvrir, offrir, cueillir …: present like an -er verb
const IR_E: Row[] = rows('pres', 'e es', [[0, 2], [1]]);
const OI: Row[] = rows('pres', 'ois oit', [[0, 1], [2]]);
// the participle first where a form is both (pris, mis)
const RE: Row[] = [...PP('is'), ...rows('pres', 'ds d', [[0, 1], [2]]), ...PRES_ST, ...OI, ...PS_I, ...PP('u ue us ues ise ises'), ...G3];
// dire, écrire, conduire …: present, simple past and participle share -it
const IRE: Row[] = [...rows('pres', 'is it', [[0, 1], [2]]), ...RE];
const IT_PP = /(dire|crire|uire)$/;
const OIR: Row[] = [...rows('pres', 's x t eux eut aux aut', [[0, 1], [0, 1], [2], [0, 1], [2], [0, 1], [2]]), ...OI, ...PS_I, ...PP('u ue us ues'), ...G3];

// irregular whole forms (suppletive stems): form → "tense:persons", several joined by "|"
const FULL: Record<string, Record<string, string>> = {
  être: { suis: 'pres:0', es: 'pres:1', est: 'pres:2', sommes: 'pres:3', êtes: 'pres:4', sont: 'pres:5', été: 'pp', soit: 'subj:2', sois: 'subj:01', soient: 'subj:5', étant: 'ppres' },
  avoir: { ai: 'pres:0', as: 'pres:1', a: 'pres:2', ont: 'pres:5', eu: 'pp', eus: 'ps:01', eut: 'ps:2', eurent: 'ps:5', ait: 'subj:2', aie: 'subj:0', ayant: 'ppres' },
  aller: { vais: 'pres:0', vas: 'pres:1', va: 'pres:2', vont: 'pres:5', aille: 'subj:02' },
  faire: { font: 'pres:5', faites: 'pres:4', fait: 'pres:2|pp', faite: 'pp', faits: 'pp' },
  dire: { dites: 'pres:4' },
};
// stems that do not start like the infinitive
const EXTRA: Record<string, string[]> = { être: ['f', 'se', 'so'], aller: ['i'] };

const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function tableOf(lemma: string, s: string): Row[] {
  if (lemma === 'aller' && s.startsWith('ir')) return G3;
  if (/oir$/.test(lemma)) return OIR;
  if (/er$/.test(lemma)) return ER;
  if (/ir$/.test(lemma)) return NOT_ISS.test(lemma) ? [...(/(vrir|frir|llir)$/.test(lemma) ? IR_E : []), ...IR_S] : IR_ISS;
  if (/ire$/.test(lemma)) return IT_PP.test(lemma) ? [...IRE, ...PP('it ite its ites')] : IRE;
  return RE;
}

function verbFacts(surface: string, lemma: string): { tense: string; persons: number[] }[] {
  const s = surface.toLowerCase();
  const full = FULL[lemma]?.[s];
  if (full)
    return full.split('|').map((x) => {
      const [tense = '', p = ''] = x.split(':');
      return { tense, persons: [...p].map(Number) };
    });
  if (s === lemma) return [];
  const present = fold(lemma.replace(/(ir|re|oir)$/, ''));
  const stemOk = (stem: string, e: string, tense: string) =>
    stem.length > 0 &&
    // a plural -ent needs a stem with a vowel (il sent, il ment are singular)
    (e !== 'ent' || /[aeiouy]/.test(fold(stem))) &&
    // ouvrez, mourait: the r belongs to the stem, so this is not a future or conditional
    !((tense === 'fut' || tense === 'cond') && e.startsWith('r') && fold(stem) + 'r' === present) &&
    (fold(stem)[0] === fold(lemma)[0] || (EXTRA[lemma] ?? []).some((x) => stem.startsWith(x)));
  const hits = tableOf(lemma, s).filter(([e, tense]) => s.endsWith(e) && stemOk(s.slice(0, s.length - e.length), e, tense));
  const longest = Math.max(0, ...hits.map(([e]) => e.length));
  const out: { tense: string; persons: number[] }[] = [];
  for (const [e, tense, persons] of hits) {
    if (e.length !== longest) continue;
    const same = out.find((x) => x.tense === tense);
    if (same) same.persons = [...new Set([...same.persons, ...(persons ?? [])])];
    else out.push({ tense, persons: [...(persons ?? [])] });
  }
  return out;
}

const VOWEL = /^[aeiouyàâäéèêëîïôöùûüœ]/i;
function plural(w: string): string {
  if (/[sxz]$/.test(w)) return w;
  if (/(eau|au|eu)$/.test(w) && !['bleu', 'pneu'].includes(w)) return `${w}x`;
  if (/al$/.test(w) && !['bal', 'carnaval', 'chacal', 'festival', 'récital', 'régal'].includes(w)) return w.replace(/al$/, 'aux');
  if (['bijou', 'caillou', 'chou', 'genou', 'hibou', 'joujou', 'pou'].includes(w)) return `${w}x`;
  if (['travail', 'corail', 'émail', 'vitrail'].includes(w)) return w.replace(/ail$/, 'aux');
  return `${w}s`;
}
const FEM: Record<string, string> = { beau: 'belle', nouveau: 'nouvelle', vieux: 'vieille', blanc: 'blanche', long: 'longue', doux: 'douce', gros: 'grosse', bas: 'basse', bon: 'bonne', frais: 'fraîche', sec: 'sèche', fou: 'folle', faux: 'fausse', gentil: 'gentille', public: 'publique', roux: 'rousse', bref: 'brève', pareil: 'pareille', favori: 'favorite', discret: 'discrète', complet: 'complète', inquiet: 'inquiète', secret: 'secrète', concret: 'concrète', épais: 'épaisse', las: 'lasse', gras: 'grasse', franc: 'franche', grec: 'grecque', turc: 'turque', malin: 'maligne', mou: 'molle' };
function feminine(w: string): string {
  if (FEM[w]) return FEM[w];
  if (/e$/.test(w)) return w;
  const rules: [RegExp, string][] = [[/eux$/, 'euse'], [/if$/, 'ive'], [/er$/, 'ère'], [/el$/, 'elle'], [/en$/, 'enne'], [/on$/, 'onne'], [/et$/, 'ette'], [/eur$/, 'euse']];
  for (const [re, to] of rules) if (re.test(w)) return w.replace(re, to);
  return `${w}e`;
}

export const details: WordDetailProvider = {
  describe(q) {
    const pos = q.pos ? POS[q.pos] : undefined;
    const h = q.headword;
    const s = q.surface.toLowerCase();
    const facts: Note[] = [];
    if (q.pos === 'nm' || q.pos === 'nf' || q.pos === 'n') {
      const lower = h.toLowerCase();
      if (q.pos !== 'n') {
        const [g, de, zh, def, indef] = q.pos === 'nm' ? ['masculine', 'maskulin', '阳性', 'le', 'un'] : ['feminine', 'feminin', '阴性', 'la', 'une'];
        // before h the article depends on the word (l’homme, le héros): only the indefinite article is shown
        const forms = /^h/i.test(lower) ? `${indef} ${lower}` : `${VOWEL.test(lower) ? `l’${lower}` : `${def} ${lower}`}, ${indef} ${lower}`;
        facts.push(n(`${g}: ${forms}`, `${de}: ${forms}`, `${zh}：${forms}`));
      }
      const pl = plural(lower);
      if (s !== lower && s === pl) facts.push(n(`${s} is the plural`, `${s} ist der Plural`, `${s} 是复数形式`));
      else if (s === lower) facts.push(n(`plural: les ${pl}`, `Plural: les ${pl}`, `复数：les ${pl}`));
    } else if (q.pos === 'nmpl' || q.pos === 'nfpl') {
      const m = q.pos === 'nmpl';
      facts.push(n(`${m ? 'masculine' : 'feminine'} plural: les ${h}`, `${m ? 'maskulin' : 'feminin'} Plural: les ${h}`, `${m ? '阳性' : '阴性'}复数：les ${h}`));
    } else if (q.pos === 'adj') {
      const lower = h.toLowerCase();
      const f = feminine(lower);
      const which = s === lower ? undefined : s === f && f !== lower ? n('feminine', 'das Femininum', '阴性形式') : s === plural(lower) ? n('masculine plural', 'der maskuline Plural', '阳性复数') : s === `${f}s` ? n('feminine plural', 'der feminine Plural', '阴性复数') : undefined;
      if (which) facts.push(n(`${s} is the ${which.en} of ${lower}`, `${s} ist ${which.de} von ${lower}`, `${s} 是 ${lower} 的${which.zh}`));
      else if (s === lower && f !== lower) facts.push(n(`feminine: ${f}`, `feminin: ${f}`, `阴性：${f}`));
    } else if (q.pos === 'v') {
      const lemma = h.toLowerCase();
      const found = verbFacts(s, lemma);
      for (const v of found.slice(0, 3)) {
        const t = TENSE[v.tense];
        if (!t) continue;
        const who = v.persons.length ? `, ${v.persons.map((p) => PERSON[p]).join(' / ')}` : '';
        facts.push(n(`${s}: ${t.en}${who}`, `${s}: ${t.de}${who}`, `${s}：${t.zh}${who.replace(', ', '，')}`));
      }
      if (!found.length && s !== lemma) facts.push(n(`a form of ${lemma}`, `eine Form von ${lemma}`, `${lemma} 的变位形式`));
    }
    return { ...(pos ? { pos } : {}), facts, chars: [] };
  },
};
