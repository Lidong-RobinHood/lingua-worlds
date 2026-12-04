// LANGUAGE_PACK_SPEC §3.2 (es word details, ADR-0052 Proposed): part-of-speech label, gender with article, plural,
// adjective forms, the tense and person of a verb form, and the split of attached pronouns (dámelo → dá + me + lo).
// The lookup already knows the dictionary form; this file only reads the ending against the tables below (regular
// endings, strong preterite stems, a short table of irregular forms). Several readings are all listed; a form no
// table explains is only called "a form of …". Self-written rules and tables (own content, CC BY 4.0); not a full
// conjugation engine. Deliberately separate from the French file (different endings, clitics and gender rules).
import type { WordDetailProvider, WordPartNote } from '@lw/core';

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
  impf: n('imperfect (was …ing, used to)', 'Imperfecto (Verlauf, Gewohnheit)', '过去未完成时'),
  pret: n('simple past (preterite)', 'Indefinido (abgeschlossene Vergangenheit)', '简单过去时'),
  fut: n('future', 'Futur', '将来时'),
  cond: n('conditional (would …)', 'Konditional (würde …)', '条件式'),
  subj: n('subjunctive or polite command', 'Subjuntivo oder höfliche Aufforderung', '虚拟式或礼貌命令'),
  subjp: n('past subjunctive', 'Subjuntivo der Vergangenheit', '虚拟式过去时'),
  pp: n('past participle', 'Partizip Perfekt', '过去分词'),
  ger: n('gerund (…ing)', 'Gerundium', '副动词'),
  imp: n('command (tú)', 'Befehl (tú)', '命令式（tú）'),
  inf: n('infinitive', 'Infinitiv', '不定式'),
};
const PERSON = ['yo', 'tú', 'él/ella', 'nosotros', 'vosotros', 'ellos/ellas'];

type Row = [ending: string, tense: string, persons?: number[]];
const rows = (tense: string, endings: string, persons: number[][]): Row[] => endings.split(' ').map((e, i) => [e, tense, persons[i]!]);
const SIX = [[0], [1], [2], [3], [4], [5]];
const FIVE = [[0, 2], [1], [3], [4], [5]];
const AR: Row[] = [
  ...rows('pres', 'o as a amos áis an', SIX),
  ...rows('impf', 'aba abas ábamos abais aban', FIVE),
  ...rows('pret', 'é aste ó amos asteis aron', SIX),
  ...rows('fut', 'aré arás ará aremos aréis arán', SIX),
  ...rows('cond', 'aría arías aríamos aríais arían', FIVE),
  ...rows('subj', 'e es emos éis en', FIVE),
  ...rows('subjp', 'ara aras áramos arais aran ase ases ásemos aseis asen', [...FIVE, ...FIVE]),
  ['ando', 'ger'],
  ...['ado', 'ada', 'ados', 'adas'].map((e): Row => [e, 'pp']),
];
const ERIR: Row[] = [
  ...rows('pres', 'o es e emos imos éis ís en', [[0], [1], [2], [3], [3], [4], [4], [5]]),
  ...rows('impf', 'ía ías íamos íais ían', FIVE),
  ...rows('pret', 'í iste ió imos isteis ieron yó yeron', [[0], [1], [2], [3], [4], [5], [2], [5]]),
  ...rows('fut', 'eré erás erá eremos eréis erán iré irás irá iremos iréis irán', [...SIX, ...SIX]),
  ...rows('cond', 'ería erías eríamos eríais erían iría irías iríamos iríais irían', [...FIVE, ...FIVE]),
  ...rows('subj', 'a as amos áis an', FIVE),
  ...rows('subjp', 'iera ieras iéramos ierais ieran iese ieses iésemos ieseis iesen', [...FIVE, ...FIVE]),
  ['iendo', 'ger'],
  ['yendo', 'ger'],
  ...['ido', 'ida', 'idos', 'idas'].map((e): Row => [e, 'pp']),
];
// strong preterites: unstressed endings on a changed stem (dijo, tuvo, hizo)
const STRONG_ENDINGS: Row[] = [...rows('pret', 'e iste o imos isteis ieron eron', [[0], [1], [2], [3], [4], [5], [5]]), ...rows('subjp', 'iera ieras ieran era eras eran', [[0, 2], [1], [5], [0, 2], [1], [5]])];
const STRONG: Record<string, string[]> = { decir: ['dij'], hacer: ['hic', 'hiz'], tener: ['tuv'], venir: ['vin'], poner: ['pus'], querer: ['quis'], saber: ['sup'], poder: ['pud'], estar: ['estuv'], andar: ['anduv'], traer: ['traj'], haber: ['hub'], caber: ['cup'], ducir: ['duj'] };

// irregular future and conditional stems (tendré, podría)
const FUT_STEM: Record<string, string> = { tener: 'tendr', poder: 'podr', venir: 'vendr', salir: 'saldr', poner: 'pondr', querer: 'querr', saber: 'sabr', haber: 'habr', hacer: 'har', decir: 'dir', valer: 'valdr', caber: 'cabr' };
const FUT_ENDINGS: Row[] = [...rows('fut', 'é ás á emos éis án', SIX), ...rows('cond', 'ía ías íamos íais ían', FIVE)];

// irregular whole forms: form → "tense:persons", several joined by "|"
const SER_IR_PRET = { fui: 'pret:0', fuiste: 'pret:1', fue: 'pret:2', fuimos: 'pret:3', fueron: 'pret:5', fuera: 'subjp:02' };
const FULL: Record<string, Record<string, string>> = {
  ser: { soy: 'pres:0', eres: 'pres:1', es: 'pres:2', somos: 'pres:3', sois: 'pres:4', son: 'pres:5', era: 'impf:02', eras: 'impf:1', éramos: 'impf:3', eran: 'impf:5', sido: 'pp', siendo: 'ger', sea: 'subj:02', sean: 'subj:5', sé: 'imp', ...SER_IR_PRET },
  ir: { voy: 'pres:0', vas: 'pres:1', va: 'pres:2', vamos: 'pres:3', vais: 'pres:4', van: 'pres:5', iba: 'impf:02', ibas: 'impf:1', íbamos: 'impf:3', iban: 'impf:5', ido: 'pp', yendo: 'ger', vaya: 'subj:02', vayan: 'subj:5', ve: 'imp', ...SER_IR_PRET },
  estar: { estoy: 'pres:0', estás: 'pres:1', está: 'pres:2', están: 'pres:5', esté: 'subj:02', estén: 'subj:5' },
  haber: { he: 'pres:0', has: 'pres:1', ha: 'pres:2', hemos: 'pres:3', han: 'pres:5', hay: 'pres:2', haya: 'subj:02' },
  dar: { doy: 'pres:0', di: 'pret:0', dio: 'pret:2', dimos: 'pret:3', dieron: 'pret:5', da: 'pres:2|imp', dé: 'subj:02', den: 'subj:5' },
  ver: { veo: 'pres:0', ve: 'pres:2', vi: 'pret:0', vio: 'pret:2', visto: 'pp', vista: 'pp' },
  saber: { sé: 'pres:0' },
  hacer: { hecho: 'pp', hecha: 'pp', haz: 'imp' },
  decir: { dicho: 'pp', di: 'imp' },
  poner: { puesto: 'pp', pon: 'imp' },
  salir: { sal: 'imp' },
  tener: { ten: 'imp' },
  venir: { ven: 'imp' },
  volver: { vuelto: 'pp' },
  escribir: { escrito: 'pp' },
  abrir: { abierto: 'pp', abierta: 'pp' },
  morir: { muerto: 'pp' },
  romper: { roto: 'pp' },
};

const UNSTRESS: Record<string, string> = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u' };
const unstress = (s: string) => s.replace(/[áéíóú]/g, (c) => UNSTRESS[c]!);
type Reading = { tense: string; persons: number[] };

function verbFacts(surface: string, lemma: string): Reading[] {
  const s = surface.toLowerCase();
  const full = FULL[lemma]?.[s];
  if (full)
    return full.split('|').map((x) => {
      const [tense = '', p = ''] = x.split(':');
      return { tense, persons: [...p].map(Number) };
    });
  if (s === lemma || s === `${lemma}se`) return [];
  const collect = (hits: Row[]): Reading[] => {
    const longest = Math.max(0, ...hits.map(([e]) => e.length));
    const out: Reading[] = [];
    for (const [e, tense, persons] of hits) {
      if (e.length !== longest) continue;
      const same = out.find((x) => x.tense === tense);
      if (same) same.persons = [...new Set([...same.persons, ...(persons ?? [])])];
      else out.push({ tense, persons: [...(persons ?? [])] });
    }
    return out;
  };
  for (const [inf, stems] of Object.entries(STRONG)) {
    if (!lemma.endsWith(inf)) continue;
    const prefix = lemma.slice(0, lemma.length - inf.length);
    const hits = STRONG_ENDINGS.filter(([e]) => stems.some((st) => s === prefix + st + e));
    if (hits.length) return collect(hits);
  }
  for (const [inf, st] of Object.entries(FUT_STEM)) {
    if (!lemma.endsWith(inf)) continue;
    const hits = FUT_ENDINGS.filter(([e]) => s === lemma.slice(0, lemma.length - inf.length) + st + e);
    if (hits.length) return collect(hits);
  }
  const stem = unstress(lemma.replace(/(ar|er|ir|ír)(se)?$/, ''));
  // the stem may change a little (pide, tiene, tengo, conozco), never by much: dámelo is not "dámel" + o
  const stemOk = (x: string) => {
    const a = unstress(x);
    if (!a || Math.abs(a.length - stem.length) > 2) return false;
    let k = 0;
    while (k < a.length && k < stem.length && a[k] === stem[k]) k++;
    return k >= Math.max(1, Math.min(a.length, stem.length) - 5);
  };
  const table = /ar(se)?$/.test(lemma) ? AR : ERIR;
  return collect(table.filter(([e]) => s.endsWith(e) && stemOk(s.slice(0, s.length - e.length))));
}

const CLITIC: Record<string, Note> = {
  me: n('me, to me', 'mich, mir', '我'),
  te: n('you, to you', 'dich, dir', '你'),
  se: n('himself, herself, themselves, oneself', 'sich', '自己（自反）'),
  nos: n('us, to us', 'uns', '我们'),
  os: n('you all, to you all', 'euch', '你们'),
  lo: n('it, him', 'es, ihn', '它、他'),
  la: n('it, her', 'es, sie', '它、她'),
  le: n('to him, to her', 'ihm, ihr', '给他、给她'),
  los: n('them', 'sie (Plural)', '他们、它们'),
  las: n('them (feminine)', 'sie (feminin Plural)', '她们、它们'),
  les: n('to them', 'ihnen', '给他们'),
};
const SE_LE = n('to him, her, them (se replaces le before lo/la)', 'ihm, ihr, ihnen (se ersetzt le vor lo/la)', '给他/她/他们（lo/la 前 le 变 se）');

/**
 * dámelo → dá + me + lo: only when the rest is the infinitive, a gerund or a command of the headword. A command of
 * two or more syllables always carries a written accent once a pronoun is attached (cómelo, mírame), so without one
 * only the short irregular commands split (dame, dime, ponlo) — hablase stays a verb form.
 */
function enclitics(surface: string, lemma: string): WordPartNote[] | undefined {
  const s = surface.toLowerCase();
  const m = /^(.+?)(me|te|se|nos|os)?(lo|la|le|los|las|les)?$/.exec(s);
  for (const cut of [m && m[2] && m[3] ? [m[2], m[3]] : undefined, /(me|te|se|nos|os|lo|la|le|los|las|les)$/.exec(s)?.slice(1)]) {
    if (!cut?.length) continue;
    const baseLen = s.length - cut.join('').length;
    const base = unstress(s.slice(0, baseLen));
    if (base.length < 2) continue;
    const inf = lemma.replace(/se$/, '');
    const accented = /[áéíóú]/.test(s.slice(0, baseLen));
    const reading = base === inf ? 'inf' : verbFacts(base, inf).find((r) => r.tense === 'ger' || r.tense === 'imp' || (accented && (r.tense === 'subj' || (r.tense === 'pres' && r.persons.includes(2)))));
    if (!reading) continue;
    const t = reading === 'inf' ? TENSE.inf! : reading.tense === 'ger' ? TENSE.ger! : reading.tense === 'subj' ? TENSE.subj! : TENSE.imp!;
    const head = reading === 'inf' ? t : n(`${t.en} of ${inf}`, `${t.de} von ${inf}`, `${inf} 的${t.zh}`);
    const out: WordPartNote[] = [{ text: surface.slice(0, baseLen), ...(reading === 'inf' ? {} : { base: inf }), note: head }];
    let at = baseLen;
    cut.forEach((c, i) => {
      out.push({ text: surface.slice(at, at + c.length), note: c === 'se' && i === 0 && cut.length === 2 && reading !== 'inf' ? SE_LE : CLITIC[c]! });
      at += c.length;
    });
    return out;
  }
  return undefined;
}

function plural(w: string): string {
  if (/[aeiouáéó]$/.test(w)) return `${w}s`;
  if (/z$/.test(w)) return `${w.slice(0, -1)}ces`;
  if (/[áéíóú][ns]$/.test(w)) return `${unstress(w)}es`;
  if (/s$/.test(w) && !/[áéíóú]/.test(w) && w.length > 3) return w;
  return `${w}es`;
}
const EL_FEM = new Set(['agua', 'águila', 'alma', 'área', 'arma', 'aula', 'ave', 'hacha', 'hada', 'hambre']);

export const details: WordDetailProvider = {
  describe(q) {
    const pos = q.pos ? POS[q.pos] : undefined;
    const h = q.headword.toLowerCase();
    const s = q.surface.toLowerCase();
    const facts: Note[] = [];
    let parts: WordPartNote[] | undefined;
    if (q.pos === 'nm' || q.pos === 'nf' || q.pos === 'n') {
      if (q.pos === 'nm') facts.push(n(`masculine: el ${h}, un ${h}`, `maskulin: el ${h}, un ${h}`, `阳性：el ${h}，un ${h}`));
      else if (q.pos === 'nf' && EL_FEM.has(h)) facts.push(n(`feminine, but with el before the stressed a: el ${h}, un ${h}`, `feminin, aber mit el vor betontem a: el ${h}, un ${h}`, `阴性，但重读 a 前用 el：el ${h}，un ${h}`));
      else if (q.pos === 'nf') facts.push(n(`feminine: la ${h}, una ${h}`, `feminin: la ${h}, una ${h}`, `阴性：la ${h}，una ${h}`));
      const pl = plural(h);
      const art = q.pos === 'nm' ? 'los ' : q.pos === 'nf' ? 'las ' : '';
      if (s !== h && s === pl) facts.push(n(`${s} is the plural`, `${s} ist der Plural`, `${s} 是复数形式`));
      else if (s === h && pl !== h) facts.push(n(`plural: ${art}${pl}`, `Plural: ${art}${pl}`, `复数：${art}${pl}`));
    } else if (q.pos === 'nmpl' || q.pos === 'nfpl') {
      const m = q.pos === 'nmpl';
      facts.push(n(`${m ? 'masculine' : 'feminine'} plural: ${m ? 'los' : 'las'} ${h}`, `${m ? 'maskulin' : 'feminin'} Plural: ${m ? 'los' : 'las'} ${h}`, `${m ? '阳性' : '阴性'}复数：${m ? 'los' : 'las'} ${h}`));
    } else if (q.pos === 'adj') {
      const f = /o$/.test(h) ? h.replace(/o$/, 'a') : h;
      const which = s === h ? undefined : s === f && f !== h ? n('feminine', 'das Femininum', '阴性形式') : s === plural(h) ? (f !== h ? n('masculine plural', 'der maskuline Plural', '阳性复数') : n('plural', 'der Plural', '复数形式')) : s === plural(f) ? n('feminine plural', 'der feminine Plural', '阴性复数') : undefined;
      if (which) facts.push(n(`${s} is the ${which.en} of ${h}`, `${s} ist ${which.de} von ${h}`, `${s} 是 ${h} 的${which.zh}`));
      else if (s === h && f !== h) facts.push(n(`feminine: ${f}`, `feminin: ${f}`, `阴性：${f}`));
    } else if (q.pos === 'v') {
      const lemma = h.replace(/se$/, '');
      parts = s !== lemma ? enclitics(q.surface, lemma) : undefined;
      const found = parts ? [] : verbFacts(s, lemma);
      for (const v of found.slice(0, 3)) {
        const t = TENSE[v.tense];
        if (!t) continue;
        const who = v.persons.length ? `, ${v.persons.map((p) => PERSON[p]).join(' / ')}` : '';
        facts.push(n(`${s}: ${t.en}${who}`, `${s}: ${t.de}${who}`, `${s}：${t.zh}${who.replace(', ', '，')}`));
      }
      if (!parts && !found.length && s !== lemma && s !== h) facts.push(n(`a form of ${lemma}`, `eine Form von ${lemma}`, `${lemma} 的变位形式`));
    }
    return { ...(pos ? { pos } : {}), facts, ...(parts ? { parts } : {}), chars: [] };
  },
};
