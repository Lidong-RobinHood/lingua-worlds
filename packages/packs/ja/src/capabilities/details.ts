// LANGUAGE_PACK_SPEC §3.2 (ja word details, ADR-0052 Proposed): part-of-speech labels, the inflection breakdown of a
// tap word in plain words, and the kanji offered for a breakdown. The pieces come from the build-time tokens
// (`parts` = "piece/base/form|…", written by tools/content-pipeline/py/tokenise_ja.py from UniDic); this file only
// explains them. Self-written notes (own content, CC BY 4.0); an unknown piece gets no note rather than a guess.
import type { WordDetailProvider, WordPartNote } from '@lw/core';

type Note = { en: string; de: string; zh: string };
const n = (en: string, de: string, zh: string): Note => ({ en, de, zh });

const POS: Record<string, Note> = {
  n: n('noun', 'Nomen', '名词'),
  name: n('name', 'Eigenname', '专有名词'),
  num: n('number', 'Zahlwort', '数词'),
  pron: n('pronoun', 'Pronomen', '代词'),
  v1: n('verb (る-verb, group 2)', 'Verb (る-Verb, Gruppe 2)', '动词（一段，二类）'),
  v5: n('verb (う-verb, group 1)', 'Verb (う-Verb, Gruppe 1)', '动词（五段，一类）'),
  vi: n('verb (irregular)', 'Verb (unregelmäßig)', '动词（不规则）'),
  vs: n('noun; verb with する', 'Nomen; Verb mit する', '名词；加する作动词'),
  'adj-i': n('い-adjective', 'い-Adjektiv', 'い形容词'),
  'adj-na': n('な-adjective', 'な-Adjektiv', 'な形容词'),
  adv: n('adverb', 'Adverb', '副词'),
  prt: n('particle', 'Partikel', '助词'),
  aux: n('auxiliary', 'Hilfsverb', '助动词'),
  conj: n('conjunction', 'Konjunktion', '接续词'),
  intj: n('interjection', 'Interjektion', '感叹词'),
  adn: n('pre-noun word', 'Attributivwort', '连体词'),
  pref: n('prefix', 'Präfix', '前缀'),
  suf: n('suffix', 'Suffix', '后缀'),
  exp: n('expression', 'Ausdruck', '惯用表达'),
  // ADR-0052 addendum 2: codes the JMdict senses add (tools/content-pipeline/src/lookup/edrdg.ts posCodes)
  'adj-no': n('noun; with の it describes a noun', 'Nomen; mit の beschreibt es ein Nomen', '名词；加の作定语'),
  ctr: n('counter', 'Zählwort', '量词'),
  cop: n('copula (“is”)', 'Kopula („ist“)', '系词'),
  tr: n('takes an object', 'mit Objekt (transitiv)', '他动词'),
  intr: n('no object', 'ohne Objekt (intransitiv)', '自动词'),
};

// KANJIDIC2 data of a character in plain words (readings by kind, school grade, the old four-level JLPT)
const ON = (r: string) => n(`On reading (from Chinese): ${r}`, `On-Lesung (aus dem Chinesischen): ${r}`, `音读：${r}`);
const KUN = (r: string) => n(`Kun reading (Japanese): ${r}`, `Kun-Lesung (japanisch): ${r}`, `训读：${r}`);
const GRADE = (g: number): Note | undefined =>
  g <= 6
    ? n(`Taught in primary school, year ${g}`, `Grundschule, Klasse ${g}`, `小学${g}年级学习`)
    : g === 8
      ? n('Everyday kanji (jōyō), taught at secondary school', 'Alltags-Kanji (Jōyō), ab der Mittelschule', '常用汉字（中学学习）')
      : g === 9 || g === 10
        ? n('Kanji for names (jinmeiyō)', 'Namens-Kanji (Jinmeiyō)', '人名用汉字')
        : undefined;
const OLD_JLPT: Record<number, string> = { 4: 'N5', 3: 'N4', 2: 'N3–N2', 1: 'N1' };
const JLPT = (l: number) => n(`JLPT ≈ ${OLD_JLPT[l]} (old level ${l})`, `JLPT ≈ ${OLD_JLPT[l]} (alte Stufe ${l})`, `日语能力考试 ≈ ${OLD_JLPT[l]}（旧${l}级）`);

const TE = n('て-form: links to the next verb', 'て-Form: verbindet mit dem nächsten Verb', 'て形：连接后面的动词');
const PAST = n('past', 'Vergangenheit', '过去');
const NEG = n('not', 'nicht', '否定');
const ONGOING = n('is …ing; is in that state', 'gerade dabei; Zustand', '正在……；处于该状态');
const AUX: Record<string, Note> = {
  て: TE,
  で: TE,
  た: PAST,
  だ: PAST,
  ます: n('polite', 'höflich', '礼貌体'),
  です: n('polite', 'höflich', '礼貌体'),
  ない: NEG,
  ぬ: NEG,
  いる: ONGOING,
  てる: ONGOING,
  でる: ONGOING,
  おる: n('is …ing (humble or formal)', 'gerade dabei (bescheiden oder förmlich)', '正在……（自谦或书面）'),
  ある: n('has been done and stays so', 'ist getan und bleibt so', '（有意做好后）保持着'),
  くる: n('comes this way; has been …ing until now', 'kommt hierher; bis jetzt andauernd', '朝这边来；一直……到现在'),
  いく: n('goes away; goes on …ing from now', 'geht weg; von nun an weiter', '离去；今后继续……'),
  てく: n('goes away; goes on …ing from now', 'geht weg; von nun an weiter', '离去；今后继续……'),
  しまう: n('completely; or with regret', 'ganz und gar; oder leider', '彻底……；或表示遗憾'),
  ちゃう: n('completely; or with regret (casual)', 'ganz und gar; oder leider (locker)', '彻底……；或表示遗憾（口语）'),
  じゃう: n('completely; or with regret (casual)', 'ganz und gar; oder leider (locker)', '彻底……；或表示遗憾（口语）'),
  みる: n('try doing', 'ausprobieren', '试着……'),
  おく: n('do in advance; leave as it is', 'im Voraus tun; so lassen', '事先做好；保持原样'),
  とく: n('do in advance; leave as it is (casual)', 'im Voraus tun; so lassen (locker)', '事先做好；保持原样（口语）'),
  あげる: n('do it for someone', 'für jemanden tun', '为别人做'),
  やる: n('do it for someone (to a junior, or roughly)', 'für jemanden tun (zu Jüngeren, oder derb)', '为（晚辈）做；较粗鲁'),
  くれる: n('someone does it for me', 'jemand tut es für mich', '别人为我做'),
  くださる: n('someone kindly does it for me (honorific)', 'jemand tut es freundlich für mich (ehrend)', '（尊敬）为我做'),
  もらう: n('have someone do it for me', 'sich etwas tun lassen', '请别人为我做'),
  いただく: n('have someone kindly do it for me (humble)', 'sich etwas tun lassen (bescheiden)', '（自谦）承蒙……'),
  みせる: n('show by doing', 'vorführen', '做给……看'),
  たい: n('want to', 'möchte', '想要……'),
  たがる: n('shows a wish to (someone else)', 'will offenbar (andere Person)', '（别人）显得想……'),
  れる: n('passive: is …ed (or honorific)', 'Passiv: wird … (oder ehrend)', '被动：被……（或尊敬）'),
  られる: n('passive: is …ed; or can', 'Passiv: wird …; oder können', '被动：被……；或可能'),
  せる: n('make or let someone do it', 'jemanden etwas tun lassen', '使役：让……做'),
  させる: n('make or let someone do it', 'jemanden etwas tun lassen', '使役：让……做'),
  う: n("let's …; I will …", 'lass uns …; ich werde …', '……吧；打算……'),
  よう: n("let's …; I will …", 'lass uns …; ich werde …', '……吧；打算……'),
  らしい: n('it seems; I hear', 'anscheinend; man sagt', '好像；听说'),
  やすい: n('easy to', 'leicht zu', '容易……'),
  にくい: n('hard to', 'schwer zu', '难以……'),
  がち: n('tends to', 'neigt dazu', '容易……；往往'),
  かねる: n('cannot bring oneself to', 'kann nicht recht', '难以……'),
  がる: n('shows the feeling (someone else)', 'zeigt das Gefühl (andere Person)', '（别人）显得……'),
  さ: n('makes a noun: …ness', 'macht ein Nomen: -heit', '名词化：……的程度'),
  かた: n('way of …ing', 'Art und Weise', '……的方法'),
  っぽい: n('…-ish; tends to', '-artig; neigt zu', '有点……；容易……'),
  だらけ: n('covered in; full of', 'voller', '满是……'),
  ぶり: n('manner; after (so long)', 'Art; nach (so langer Zeit)', '样子；时隔……'),
  べし: n('should', 'sollte', '应该'),
};
// conjugation form of a piece (tokeniser code) → what it adds
const FORM: Record<string, Note> = {
  ba: n('if', 'wenn', '如果'),
  imp: n('request or command', 'Bitte oder Befehl', '请求或命令'),
  vol: n("let's …; I will …", 'lass uns …; ich werde …', '……吧；打算……'),
};
const HEAD: Record<string, (b: string) => Note> = {
  '': (b) => n(`form of ${b}`, `Form von ${b}`, `${b} 的变形`),
  i: (b) => n(`stem of ${b}`, `Stamm von ${b}`, `${b} 的连用形`),
  a: (b) => n(`stem of ${b}`, `Stamm von ${b}`, `${b} 的未然形`),
  ba: (b) => n(`if-form of ${b}`, `Wenn-Form von ${b}`, `${b} 的假定形`),
  imp: (b) => n(`request or command form of ${b}`, `Bitt- oder Befehlsform von ${b}`, `${b} 的命令形`),
  vol: (b) => n(`let's-form of ${b}`, `Lass-uns-Form von ${b}`, `${b} 的意志形`),
};
const join = (a: Note | undefined, b: Note | undefined): Partial<Note> => (a && b ? n(`${a.en} · ${b.en}`, `${a.de} · ${b.de}`, `${a.zh} · ${b.zh}`) : (a ?? b ?? {}));
// pieces that are their own dictionary form in practice (no "base" line)
const SELF = new Set(['て', 'で', 'た', 'だ', 'ぬ']);

function partsOf(headword: string, spec: string): WordPartNote[] {
  const pieces = spec.split('|').map((p) => p.split('/'));
  return pieces.map(([text = '', base = '', form = ''], i) => {
    if (i === 0) {
      // an adjective's or lone verb's linking form is the whole word: say which form it is
      const alone = pieces.length === 1;
      const note = alone && form === 'i' ? n(`linking form of ${headword}`, `Verbindungsform von ${headword}`, `${headword} 的连用形`) : (HEAD[form] ?? HEAD['']!)(headword);
      return { text, ...(text !== headword ? { base: headword } : {}), note };
    }
    const tail = i === pieces.length - 1 ? FORM[form] : form === 'ba' ? FORM.ba : undefined;
    return { text, ...(base && !SELF.has(base) && base !== text ? { base } : {}), note: join(AUX[base], tail) as Record<string, string> };
  });
}

const KANJI = /[㐀-鿿]/u;

export const details: WordDetailProvider = {
  describe(q) {
    const pos = q.pos ? POS[q.pos] : undefined;
    return {
      ...(pos ? { pos } : {}),
      ...(q.parts ? { parts: partsOf(q.headword, q.parts) } : {}),
      chars: [...new Set([...q.headword].filter((c) => KANJI.test(c)))],
    };
  },
  charFacts(c) {
    const out: Note[] = [];
    if (c.rd?.on?.length) out.push(ON(c.rd.on.join('、')));
    if (c.rd?.kun?.length) out.push(KUN(c.rd.kun.join('、')));
    const g = c.lv?.grade !== undefined ? GRADE(c.lv.grade) : undefined;
    if (g) out.push(g);
    if (c.lv?.jlpt && OLD_JLPT[c.lv.jlpt]) out.push(JLPT(c.lv.jlpt));
    return out;
  },
};
