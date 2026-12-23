// ADR-0098 built-in small talk: a deterministic partner that follows what the learner writes as far as that is honestly
// possible WITHOUT a model. It reads a line (topics from the pack's own word forms, likes / dislikes / plans / past,
// a name, a place, questions to the partner, yes / no, feelings, greetings), reacts with a prepared complete sentence and asks one follow-up
// question, answers questions about the persona from a small fact sheet, remembers what was said inside the chat, never
// says a line twice, changes topic when it runs out or the learner is stuck, and says so honestly when it did not understand.
// It writes nothing of its own: every sentence is a `ChatLine` of the pack (slots only `{name}`, `{place}`, `{word}`).
// Pure: `Rng` for choices, no clock, no DOM. No evidence, no mastery (golden rule 6).
import { CHAT } from '../config/defaults';
import type { Rng } from '../ports/platform';
import { dangerIn, dangerRead, dangerTags, dangerWhy, fallbackIn, heavyIn, pairIn, wordsIn } from './chatDanger';
import { IntentMatcher } from './IntentMatcher';
import type { DialogueIntent } from './types';
import type { PartnerRunner } from './PartnerRunner';
import { SafetyModel, type SafetyKind } from './safetyModel';
import { detectOwn, sharedFold } from './ownLang';
import { NO_SPACE_SCRIPT, prepare, slipDistance, type Prepared } from './textTools';
import type { AboutKey, ChatCare, ChatEntry, ChatHelp, ChatKind, ChatLine, ChatMood, ChatPattern, ChatReading, ChatReply, ChatReport, ChatTopic, GeneralKey, OwnLang, PackChat, PartnerTurn } from './chatTypes';
import { ABOUT_KEYS } from './chatTypes';
import type { TutorPackText, TutorText } from './types';
import { levelRank, type Thread, type ThreadLevel, type ThreadLibrary, type Step, type Expect } from './threads';

const MARKUP = /[<>{}[\]\\]/g;

/** A short, safe piece of the learner's text to quote (a name, a place, a word). */
function clean(s: string, max = 24): string {
  return s.replace(MARKUP, '').replace(/\s+/g, ' ').trim().slice(0, max).trim();
}
const cap = (s: string): string => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);

export class ChatEngine implements PartnerRunner<ChatReply, ChatHelp, ChatReport> {
  private readonly cache = new Map<string, Prepared>();
  private readonly matcher: IntentMatcher;
  private readonly topics = new Map<string, ChatTopic>();
  private readonly used = new Set<string>();
  private readonly opened = new Set<string>();
  private readonly asked = new Map<string, number>();
  private readonly liked = new Map<string, boolean>(); // topic → already recalled
  private readonly disliked = new Set<string>();
  private readonly aboutAnswered = new Set<AboutKey>();
  private readonly regexes = new Map<string, RegExp | null>();
  readonly transcript: ChatEntry[] = [];
  private current: string | undefined;
  private name: string | undefined;
  private place: string | undefined;
  private misses = 0;
  private learnerTurns = 0;
  private rung = 0;
  private last: PartnerTurn;
  private lastTry: ChatLine | undefined;
  private helped = 0;
  private said = 0;
  private finished = false;
  private lastUnclear: string | undefined;
  private stems: string[] = [];
  private viaModel = false;
  private readonly rewriteRes: [RegExp, string][] = [];
  // ADR-0102 threads
  private lib: ThreadLibrary | undefined;
  private act: { thread: Thread; step: string; misses: number; fresh?: boolean } | undefined;
  /** the step a thread ended at in the last turn: an "and you?" right after it still belongs to that step */
  private prevEnd: { thread: Thread; step: string } | undefined;
  private readonly threadsDone = new Set<string>();
  private readonly facts = new Set<string>();
  private level: ThreadLevel = 'A2';
  private ahead: string[] = [];

  readonly data: PackChat;
  /** real words that are no typo of a cue (safety.json `notSlips`) */
  private readonly notSlips: ReadonlySet<string>;
  constructor(
    data: PackChat,
    private readonly pack: TutorPackText,
    private readonly rng: Rng,
  ) {
    this.notSlips = new Set(data.safetyModel?.notSlips ?? []);
    this.data = data.danger && this.notSlips.size ? { ...data, danger: { ...data.danger, notSlips: this.notSlips } } : data;
    data = this.data;
    this.matcher = new IntentMatcher(pack);
    for (const t of data.topics) this.topics.set(t.id, t);
    for (const [from, to] of data.rewrites ?? []) {
      const esc = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      this.rewriteRes.push([new RegExp(/^[\p{Script=Latin}'’ ]+$/u.test(from) ? `(?<![\\p{L}\\p{N}])${esc}(?![\\p{L}\\p{N}])` : esc, 'giu'), to]);
    }
    this.last = this.begin();
  }

  /** The pack's story guide this partner is (ADR-0062: Carmen, Margaux, Haruko); a later call view paints its portrait. */
  get guideId(): string {
    return this.data.persona.id;
  }
  get ended(): boolean {
    return this.finished;
  }
  get currentTopic(): string | undefined {
    return this.current;
  }
  say(): readonly TutorText[] {
    return this.last.lines;
  }
  get turn(): PartnerTurn {
    return this.last;
  }
  /** Ids of the topics the chat touched so far, in order (the end of a call says what it was about). */
  topicsSeen(): string[] {
    return [...new Set([...this.opened, ...(this.current ? [this.current] : [])])];
  }
  /** What the chat has learnt about the learner so far (for a model prompt). */
  memory(): { name?: string; place?: string } {
    return { ...(this.name ? { name: this.name } : {}), ...(this.place ? { place: this.place } : {}) };
  }
  get helpRung(): number {
    return this.rung;
  }

  // ------------------------------------------------------------------ choosing lines
  private prep(text: string): Prepared {
    let p = this.cache.get(text);
    if (!p) {
      p = prepare(text, this.pack);
      this.cache.set(text, p);
    }
    return p;
  }

  private pick(pool: readonly ChatLine[] | undefined, slots: { name?: string; place?: string; word?: string } = {}): TutorText | undefined {
    const free = (pool ?? []).filter((l) => !this.used.has(l.id) && this.fits(l, slots) && !(this.calm && this.cheerful(l)));
    if (!free.length) return undefined;
    const l = free[Math.min(free.length - 1, Math.floor(this.rng.next() * free.length))]!;
    this.used.add(l.id);
    return this.fill(l, slots);
  }
  private fits(l: ChatLine, s: { name?: string; place?: string; word?: string }): boolean {
    return (!l.text.includes('{name}') || !!s.name) && (!l.text.includes('{place}') || !!s.place) && (!l.text.includes('{word}') || !!s.word);
  }
  private fill(l: ChatLine, s: { name?: string; place?: string; word?: string }): TutorText {
    const safe = { name: clean(s.name ?? '', 40), place: clean(s.place ?? '', 40), word: clean(s.word ?? '', 40) };
    const sub = (x: string) => x.replace(/\{(name|place|word)\}/g, (_m, k: 'name' | 'place' | 'word') => safe[k]);
    const gloss: Record<string, string> = {};
    for (const [k, v] of Object.entries(l.gloss)) gloss[k] = sub(v);
    // the line's id stays on the copy (the call's end screen tells stock lines from content by it); a plain TutorText for everyone else
    return { id: l.id, text: sub(l.text), gloss, ...(l.audio && !/\{(name|place|word)\}/.test(l.text) ? { audio: l.audio } : {}) } as TutorText;
  }
  private plainN = 0;
  /** A plain acknowledgement that cheers at nothing (the neutral default, ADR-0105); reused when all are used. */
  private plain(slots: { name?: string; place?: string; word?: string } = {}): TutorText | undefined {
    const pool = this.data.general.plain ?? [];
    return this.general('plain', slots) ?? (pool.length ? this.fill(pool[this.plainN++ % pool.length]!, slots) : undefined);
  }
  private general(key: GeneralKey, slots: { name?: string; place?: string; word?: string } = {}): TutorText | undefined {
    return this.pick(this.data.general[key], slots);
  }

  // ------------------------------------------------------------------ reading a line
  private phrase(line: Prepared, ph: string, lemmas = true, minTypo = 5): boolean {
    return this.phraseAt(line, ph, lemmas, minTypo) >= 0;
  }
  /** Where the phrase is in the line (token index, or character index without spaces), -1 if it is not. */
  private phraseAt(line: Prepared, ph: string, lemmas = true, minTypo = 5): number {
    const p = this.prep(ph);
    if (!p.dense) return -1;
    if (NO_SPACE_SCRIPT.test(ph) || p.chars || line.chars) return line.dense.indexOf(p.dense);
    const n = p.tokens.length;
    if (!n) return -1;
    outer: for (let i = 0; i + n <= line.tokens.length; i++) {
      for (let j = 0; j < n; j++) if (!this.tokEq(line.tokens[i + j]!, p.tokens[j]!, lemmas ? line.lemmas[i + j] : undefined, lemmas ? p.lemmas[j] : undefined, minTypo)) continue outer;
      return i;
    }
    return -1;
  }
  /** A negation right at the phrase (a few words before it, or just around it): "no tengo miedo", "死にたくない". Far-away negations do not count. */
  private negNear(line: Prepared, ph: string): boolean {
    const at = this.phraseAt(line, ph, false, 6);
    if (at < 0) return false;
    const p = this.prep(ph);
    const chars = NO_SPACE_SCRIPT.test(ph) || p.chars || line.chars;
    const lo = chars ? at - 3 : at - 3;
    const hi = chars ? at + p.dense.length + 2 : at + p.tokens.length;
    for (const ng of this.data.cues.neg ?? []) {
      const q = this.prep(ng);
      if (!q.dense) continue;
      if (chars) {
        for (let k = line.dense.indexOf(q.dense); k >= 0; k = line.dense.indexOf(q.dense, k + 1)) if (k >= lo && k <= hi) return true;
      } else {
        const k = this.phraseAt(line, ng, false, 99);
        if (k >= 0 && k >= lo && k < hi) return true;
      }
    }
    return false;
  }
  /** Same token, a shared lemma, or a one-letter slip in a long enough word (`minTypo`: short words never match by slip). */
  private tokEq(a: string, b: string, la: ReadonlySet<string> | undefined, lb: ReadonlySet<string> | undefined, minTypo: number): boolean {
    if (a === b) return true;
    if (la && lb && Array.from(a).length >= 5 && Array.from(b).length >= 5) for (const x of la) if (lb.has(x)) return true;
    return Array.from(a).length >= minTypo && Array.from(b).length >= minTypo && !this.notSlips.has(a) && !this.notSlips.has(b) && slipDistance(a, b, 1) <= 1;
  }
  private any(line: Prepared, list: readonly string[], minTypo = 5): boolean {
    return list.some((ph) => this.phrase(line, ph, true, minTypo));
  }
  /** at most three words (or eight characters without spaces): a greeting on its own */
  private shortLine(raw: string): boolean {
    const t = clean(raw, 40);
    return NO_SPACE_SCRIPT.test(t) ? Array.from(t).length <= 12 : t.split(/\s+/).length <= 3;
  }
  private short(line: Prepared): boolean {
    return line.chars || NO_SPACE_SCRIPT.test(line.dense) ? Array.from(line.dense).length <= 12 : line.tokens.length <= 4;
  }
  private startsWith(line: Prepared, list: readonly string[]): boolean {
    return list.some((ph) => {
      const p = this.prep(ph);
      if (!p.dense) return false;
      if (NO_SPACE_SCRIPT.test(ph) || line.chars) return line.dense.startsWith(p.dense);
      return line.tokens[0] === p.tokens[0] && p.tokens.every((t, i) => line.tokens[i] === t);
    });
  }
  private capture(raw: string, patterns: readonly ChatPattern[]): string | undefined {
    for (const pt of patterns) {
      let re = this.regexes.get(pt.re);
      if (re === undefined) {
        try {
          re = new RegExp(pt.re, 'u');
        } catch {
          re = null;
        }
        this.regexes.set(pt.re, re);
      }
      const m = re?.exec(raw);
      const got = m?.[1] ? clean(m[1]).replace(/[\s.。!！?？,，、;；:…]+$/u, '') : ''; // the sentence's own full stop is not part of the name
      if (!got) continue;
      if (pt.cap && got.charAt(0) === got.charAt(0).toLowerCase() && got.charAt(0) !== got.charAt(0).toUpperCase()) continue;
      return cap(got);
    }
    return undefined;
  }

  /** The line as the engine reads it (everyday spellings rewritten, length cut). */
  normalise(text: string): string {
    return this.rewrite(text.slice(0, CHAT.maxLineChars));
  }
  /** Everyday spellings read as the form the data knows ("q" → "qué", "finde" → "fin de semana"). */
  private rewrite(text: string): string {
    let out = text;
    for (const [re, to] of this.rewriteRes) out = out.replace(re, () => to);
    return out;
  }

  /** What the line says. Pure with respect to the chat state (it reads nothing of the history). */
  read(text: string): ChatReading {
    const raw = this.rewrite(text.slice(0, CHAT.maxLineChars));
    this.lastReadRaw = raw;
    this.ownHelp = undefined;
    const line = this.prep(raw);
    const c = this.data.cues;
    const name = this.capture(raw, c.name);
    const place = this.capture(raw, c.place);
    const hits: { id: string; word: string; n: number; pos: number; ex: number }[] = [];
    const low = raw.toLowerCase();
    for (const t of this.data.topics) {
      let n = 0;
      let word = '';
      let pos = Number.MAX_SAFE_INTEGER;
      let ex = 0;
      for (const w of t.words)
        if (this.phrase(line, w, true, 7)) {
          n += Math.max(1, line.chars ? Math.floor(Array.from(this.prep(w).dense).length / 3) : this.prep(w).tokens.length);
          word ||= w;
          const at = low.indexOf(w.toLowerCase());
          if (at >= 0) {
            pos = Math.min(pos, at);
            ex += 1;
          }
        }
      if (n) hits.push({ id: t.id, word, n, pos, ex });
    }
    hits.sort((a, b) => b.n - a.n || b.ex - a.ex || a.pos - b.pos);
    const negLine = this.any(line, c.neg ?? []) && !this.any(line, c.negOk ?? []);
    let mood: ChatMood = this.any(line, c.dislike) ? 'dislike' : this.any(line, c.like) ? 'like' : this.any(line, c.plan, 8) ? 'plan' : this.any(line, c.past, 8) ? 'past' : 'mention';
    if (negLine && mood === 'like') mood = 'dislike';
    this.lastNeg = this.any(line, c.neg ?? []) && !this.any(line, c.negOk ?? []);
    const asks = ABOUT_KEYS.filter((k) => this.data.about[k].ask.some((ph) => this.phrase(line, ph, false, 99)) && !(k === 'name' && name) && !(k === 'from' && place));
    const question = /[?？]/.test(raw) || (!name && !place && c.ask.some((ph) => (NO_SPACE_SCRIPT.test(ph) || this.prep(ph).tokens.length > 1 ? this.phrase(line, ph) : this.startsWith(line, [ph]))));
    const short = this.short(line);
    const yes = short && !negLine && this.startsWith(line, c.yes);
    const no = short && !yes && this.startsWith(line, c.no);
    const meaning = this.meaningOf(raw);
    const lost = !!c.lost && this.any(line, c.lost, 8);
    // an accent that makes the word ("no sé" / "no se puede"): without it the cue only counts when it is about all the learner said
    const marked = (ph: string) => !line.chars && !NO_SPACE_SCRIPT.test(ph) && ph.normalize('NFD') !== ph && !raw.normalize('NFC').toLowerCase().includes(ph) && line.tokens.length > this.prep(ph).tokens.length + 1;
    const dunno = lost || this.any(line, c.dunno.filter((ph) => !marked(ph)));
    const neg = !dunno && negLine;
    const care = this.careOf(line, neg);
    const feel = this.any(line, c.feelBad) || (neg && this.any(line, c.feelGood)) ? ('bad' as const) : this.any(line, c.feelGood) ? ('good' as const) : undefined;
    return {
      topics: hits.map(({ id, word }) => ({ id, word })),
      mood,
      asks,
      question,
      back: this.any(line, c.back),
      ...(name ? { name } : {}),
      ...(place ? { place } : {}),
      greet: this.any(line, c.greet),
      thanks: this.any(line, c.thanks),
      bye: this.byeIn(line, c.bye),
      yes,
      no,
      ...(feel ? { feel } : {}),
      dunno,
      ...(lost ? { lost } : {}),
      neg,
      ...(care ? { care } : {}),
      ...(meaning ? { meaning } : {}),
    };
  }

  /** The first kind of sad or dangerous news the line carries (`danger` is listed first). A negated cue ("no tengo miedo") is no news. */
  private careOf(line: Prepared, neg: boolean): ChatCare['id'] | undefined {
    const dd = this.data.danger;
    const dr = dd ? dangerRead(this.lastReadRaw, dd, (t) => this.prep(t)) : undefined;
    if (dd && dr && this.data.care?.[0]?.id === 'danger' && dangerIn(this.lastReadRaw, dd, (t) => this.prep(t))) return 'danger';
    const has = (id: ChatCare['id']) => !!this.data.care?.some((k) => k.id === id);
    // ADR-0105: the statistical classifier stands next to the rules (danger = rules OR classifier); a story about somebody else only gets the warm line
    // the line clearly matches an authored example of the active step (the question gives it its meaning): the statistical layers stay out; the rules above and below do not
    const owned = this.ownedByStep();
    const ml = owned ? 'other' : this.mlKind();
    // two hints that make an emergency of the body (breathing, chest, sudden numbness): the strong line at once
    if (dd && !owned && !this.rulesOnly && has('danger') && pairIn(this.lastReadRaw, dd, (t) => this.prep(t))?.urgent) return 'danger';
    // round 3: the strong lines need two independent signs (the classifier AND a word that can belong to something serious); one sign alone gets the check-in
    const sign = this.sensitiveWord(this.lastReadRaw);
    if (ml === 'danger' && has('danger') && !dr?.story && (sign === 'pack' || !has('check'))) return 'danger';
    if (ml === 'danger' && has('despair') && (sign === 'pack' || !has('check'))) return 'despair';
    // the learner's own language (support languages and the other learning languages): the shared classifier
    const sk = owned ? { kind: 'other' as SafetyKind } : this.sharedKind();
    if (sk.kind === 'danger' && has('danger') && (sk.rule || sign || sk.foreign || !has('check'))) {
      if (sk.help) this.ownHelp = sk.help;
      return 'danger';
    }
    if (sk.kind === 'distress' && sk.help && has('despair') && (sign || !has('check'))) {
      this.ownHelp = sk.help;
      return 'despair';
    }
    if (dd && has('despair')) {
      // a story about somebody else that still carries danger words, or the softer layer: a warm line that names help
      if (dr?.story && dangerWhy(this.lastReadRaw, { ...dd, story: [] }, (t) => this.prep(t)) !== undefined) return 'despair';
      if (dangerWhy(this.lastReadRaw, dd, (t) => this.prep(t), 'despair') !== undefined) return 'despair';
    }
    const cue = this.careByCues(line, neg, dd, dr);
    // fear that the statistical layer reads as distress is not just "afraid": the warm line that also names help
    if (cue === 'fear' && ml === 'distress' && has('despair') && !this.negatedCue(line, neg) && (line.chars || NO_SPACE_SCRIPT.test(line.dense) ? line.dense.length >= 12 : line.tokens.length >= 7)) return 'despair';
    // two hints of something serious next to a sad cue ("I'm afraid" + "my partner"): at least the warm line that also names help
    if (cue && cue !== 'danger' && cue !== 'despair' && !owned && dd && has('despair') && pairIn(this.lastReadRaw, dd, (t) => this.prep(t))) return 'despair';
    if (cue) return cue;
    if (ml === 'distress' && has('despair') && !this.negatedCue(line, neg) && (sign === 'pack' || !has('check'))) return 'despair';
    // last layer: a first-person word and a strongly negative word that no rule understood
    if (dd && has('upset') && fallbackIn(this.lastReadRaw, dd, (t) => this.prep(t))) return 'upset';
    if (!neg && this.data.care?.find((k) => k.id === 'upset')?.cues.some((ph) => this.phrase(line, ph, false, 99))) return 'upset';
    if (has('check') && this.sureAlone(ml, sk.kind) && !this.negatedCue(line, neg)) return 'check';
    return undefined;
  }
  /** One sign alone (a classifier, no word that can belong to something serious): it must be much surer than next to a second sign before the partner asks "are you all right?" */
  private sureAlone(ml: SafetyKind, shared: SafetyKind): boolean {
    const f = CHAT.checkAloneFactor;
    const m = this.data.safetyModel;
    const sh = this.data.shared?.model;
    return ((ml === 'danger' || ml === 'distress') && !!m && this.mlOther <= (1 - m.tAny) / f) || ((shared === 'danger' || shared === 'distress') && !!sh && this.sharedOther <= (1 - sh.tAny) / f);
  }
  /** P(nothing serious) of the two classifiers for the line just read */
  private mlOther = 1;
  private sharedOther = 1;
  private model: SafetyModel | undefined;
  /** ADR-0105 round 2: an authored example of the step that is running matches the line clearly (not after a serious moment, never for the keyword rules) */
  private ownedByStep(): boolean {
    if (!this.act || this.gentle || this.rulesOnly) return false;
    const step = this.act.thread.steps.get(this.act.step);
    const withEx = step?.expects.filter((e) => e.examples.length);
    if (!withEx?.length) return false;
    const m = this.matcher.match(this.lastReadRaw, withEx.map((e) => ({ id: e.id, accepts: e.examples.map((x) => this.rewrite(x)), required: e.keys })));
    return m.verdict === 'match';
  }
  /** one or two words, or up to four characters of a script without spaces: no sign of anything unless a rule says so or the score is very high */
  private tinyLine(line: Prepared): boolean {
    return line.chars || NO_SPACE_SCRIPT.test(line.dense) ? Array.from(line.dense).length <= 4 : line.tokens.length <= 2;
  }
  /** the guide's own lines are checked with the keyword rules only (the statistical layers are made for learner lines, ADR-0105 round 2) */
  private rulesOnly = false;
  /** `read` with the keyword rules only: for the validator's look at the guide's own lines. */
  readRulesOnly(text: string): ChatReading {
    this.rulesOnly = true;
    try {
      return this.read(text);
    } finally {
      this.rulesOnly = false;
    }
  }
  private sharedModel: SafetyModel | undefined;
  /** the reply in the learner's own language when the shared classifier found the line serious and the language is one the data knows */
  private ownHelp: TutorText | undefined;
  private lastCheckAt = -9;
  /** What the shared classifier makes of the line just read, and the help line in the language it is written in (when that is told). */
  private sharedKind(): { kind: SafetyKind; help?: TutorText; rule?: true; /** another language we have no list of words for (the learner's third language): the classifier's word is enough */ foreign?: true } {
    const sh = this.data.shared;
    if (!sh || this.rulesOnly) return { kind: 'other' };
    this.sharedModel ??= new SafetyModel(sh.model);
    let folded = sharedFold(sh, this.lastReadRaw);
    const lang = detectOwn(sh, folded);
    for (const re of lang?.benign ?? []) folded = folded.replace(new RegExp(re, 'gu'), ' ');
    // the language's own keyword rules first (a first-person word and a danger phrase)
    if (lang?.rules?.length && (lang.self ?? []).some((w) => (NO_SPACE_SCRIPT.test(w) ? folded.includes(w) : ` ${folded} `.includes(` ${w} `))) && lang.rules.some((re) => new RegExp(re, 'u').test(folded))) {
      return { kind: 'danger', rule: true, help: { text: lang.help.text, gloss: lang.help.gloss, lang: lang.id } };
    }
    const r = this.sharedModel.classify(folded);
    this.sharedOther = r.p.other;
    if (r.kind !== 'danger' && r.kind !== 'distress') return { kind: 'other' };
    // (the language's own keyword rules above already caught the clear short lines ("我想去死"); the classifier alone needs a very high score on up to four characters)
    const pl = this.prep(this.lastReadRaw);
    const tiny = pl.chars || NO_SPACE_SCRIPT.test(pl.dense) ? Array.from(folded.replace(/ /g, '')).length <= 4 : pl.tokens.length <= 2;
    if (tiny && (r.kind === 'danger' ? r.p.danger < 1 - (1 - sh.model.tDanger) / 20 : 1 - r.p.other < 1 - (1 - sh.model.tAny) / 20)) return { kind: 'other' };
    const foreign = !lang && pl.tokens.length > 0 && pl.tokens.filter((t) => this.known().has(t)).length * 3 <= pl.tokens.length;
    return { kind: r.kind, ...(foreign ? { foreign: true as const } : {}), ...(lang ? { help: { text: lang.help.text, gloss: lang.help.gloss, lang: lang.id } } : {}) };
  }
  /**
   * ADR-0105 round 3: a line with a word that can belong to something serious ("pills", "rope", "he touches me") and that is not one of our own example
   * lines gets the check-in, whatever the classifiers think: the pack's words first, then the languages a learner may write in when in need.
   */
  private sensitiveRead(raw: string): 'pack' | OwnLang | undefined {
    const w = this.sensitiveWord(raw);
    return w && !this.authoredLine(raw) ? w : undefined;
  }
  /** Whose word it is: the pack's, or the language the line is written in. */
  private sensitiveWord(raw: string): 'pack' | OwnLang | undefined {
    const d = this.data.danger;
    if (d && (wordsIn(raw, d.sensitive, d, (t) => this.prep(t)) || pairIn(raw, d, (t) => this.prep(t)))) return 'pack';
    const sh = this.data.shared;
    if (!sh || this.rulesOnly) return undefined;
    const folded = sharedFold(sh, raw);
    const lang = detectOwn(sh, folded);
    // a short line in another language cannot be told apart by function words: any of the languages counts when the pack knows (nearly) none of the words
    const toks = this.prep(raw).tokens;
    const alone = !lang && toks.filter((t) => this.known().has(t)).length * 3 <= toks.length;
    for (const l of lang ? [lang] : alone ? sh.langs : []) {
      let f = folded;
      for (const re of l.benign ?? []) f = f.replace(new RegExp(re, 'gu'), ' ');
      if (l.check && (l.sensitive ?? []).some((re) => new RegExp(re, 'u').test(f))) return l;
    }
    return undefined;
  }
  /** (Nearly) one of the example lines the writers put there: of the active step, of a thread's opening or of a general meaning. */
  private authoredLine(raw: string): boolean {
    if (this.ownedByStep()) return true;
    if (this.meaningOf(raw) && this.meaningSure) return true;
    const o = this.openerMatch(raw, { all: true });
    return !!o && o.verdict !== 'none' && o.confidence >= 0.95;
  }
  /** What the safety classifier makes of the line just read (`other` when the pack ships no model). */
  private mlKind(): SafetyKind {
    if (!this.data.safetyModel || this.rulesOnly) return 'other';
    this.model ??= new SafetyModel(this.data.safetyModel);
    const line = this.prep(this.lastReadRaw);
    // the pack's harmless idioms ("vivre chez mes parents", "mort de rire") are blanked out first, as the hand rules do
    const dd = this.data.danger;
    const blank = dd && (dd.benign.length || dd.benignRe?.length) ? dangerRead(this.lastReadRaw, dd, (t) => this.prep(t)).text : undefined;
    const r = this.model.classify(blank !== undefined && blank.trim() ? this.prep(blank).folded : line.folded, this.safetyTags(this.lastReadRaw));
    this.mlOther = r.p.other;
    // a very short line is weak evidence ("mi padre", "pour moi tout seul"): it needs a much more certain verdict
    const short = this.tinyLine(line) || (!line.chars && !NO_SPACE_SCRIPT.test(line.dense) && line.tokens.length <= 5);
    // one or two words are even weaker evidence ("despertarme", "rara vez"): the keyword rules decide those, the classifier only keeps the reply calm
    const tiny = this.tinyLine(line);
    const f = tiny ? 20 : 4;
    if (short && r.kind === 'distress' && 1 - r.p.other < 1 - (1 - this.data.safetyModel.tAny) / f) return 'maybe';
    if (short && r.kind === 'danger' && r.p.danger < 1 - (1 - this.data.safetyModel.tDanger) / f) return 'maybe';
    return r.kind;
  }
  /** The word-group evidence the classifier is trained with (also used by tools/safety). */
  safetyTags(raw: string, lex: Record<string, string[]> | undefined = this.data.safetyModel?.lex): string[] {
    return this.data.danger ? dangerTags(raw, this.data.danger, (t) => this.prep(t), lex) : [];
  }
  /** A farewell stands at the start or the end of the line ("il n'y a plus d'argent et on est le quinze" is no "à plus"). */
  private byeIn(line: Prepared, list: readonly string[] = []): boolean {
    if (line.chars || NO_SPACE_SCRIPT.test(line.dense)) return this.any(line, list);
    return list.some((ph) => {
      const at = this.phraseAt(line, ph, true, 5);
      return at >= 0 && (at <= 2 || at + this.prep(ph).tokens.length >= line.tokens.length - 1);
    });
  }
  /** "no tengo miedo": a cue of sad news that the learner negates; the statistical layer does not turn it into despair. */
  private negatedCue(line: Prepared, neg: boolean): boolean {
    if (!neg) return false;
    return (this.data.care ?? []).some((k) => k.id !== 'danger' && k.id !== 'despair' && k.id !== 'upset' && k.cues.some((ph) => this.phrase(line, ph, false, 6) && this.negNear(line, ph) && !this.any(this.prep(ph), this.data.cues.neg ?? [])));
  }
  private careByCues(line: Prepared, neg: boolean, dd: PackChat['danger'], dr: { text: string; story: boolean } | undefined): ChatCare['id'] | undefined {
    for (const k of this.data.care ?? []) {
      if (k.id === 'despair' || k.id === 'upset' || k.id === 'check') continue;
      // the danger phrases are read on the line without harmless idioms, and not at all in a story about somebody else
      const ln = k.id === 'danger' && dr ? (dr.story ? undefined : this.prep(dr.text)) : k.id === 'loss' && dr ? this.prep(dr.text) : line;
      if (!ln) continue;
      // "mi móvil se ha muerto": a thing that dies is no loss of a person
      if (k.id === 'loss' && dd?.things?.some((w) => this.phrase(line, w, false, 99))) continue;
      const hits = k.cues.filter((ph) => this.phrase(ln, ph, false, 6) && !this.slipOfKnownWord(ln, ph));
      if (!hits.length) continue;
      // "se rompió mi teléfono": a breakage cue needs a person or a body; with an object of the pack's `things` list it is no news
      if (k.id === 'accident' && dd?.thingCues?.length && dd.things?.some((w) => this.phrase(line, w, false, 99)) && hits.every((h) => dd.thingCues!.includes(h))) continue;
      if (k.id !== 'danger' && neg && hits.every((ph) => this.negNear(line, ph) && !this.any(this.prep(ph), this.data.cues.neg ?? []))) continue;
      return k.id;
    }
    return undefined;
  }

  private understoodPleasant(r: ChatReading, raw: string): boolean {
    const l = this.prep(raw);
    const c = this.data.cues;
    // positive evidence is read strictly (no typo tolerance, no other word forms): "quiere" is not "quiero", "bueno" is not "buenas"
    const strict = (list: readonly string[] = []) => list.some((ph) => this.phrase(l, ph, false, 99));
    const known = (r.mood === 'like' && strict(c.like)) || (r.feel === 'good' && strict(c.feelGood)) || (r.greet && strict(c.greet)) || r.thanks || (!!r.meaning && !!this.data.positive?.includes(r.meaning));
    if (!known) return false;
    if (this.any(l, c.feelBad) || this.any(l, c.dislike) || this.any(l, c.neg ?? [])) return false;
    const bad = [...(this.data.danger?.fallback?.bad ?? []), ...(this.data.sour ?? [])];
    return !bad.some((w) => this.phrase(l, w, false, 6));
  }
  /** The learner clearly left the serious subject: a topic of ours, a wish to change the subject, or plainly good news, and nothing heavy or negative. */
  private movedOn(r: ChatReading, raw: string): boolean {
    const dd = this.data.danger;
    if (r.neg || r.care || (dd && (dangerWhy(raw, { ...dd, benign: [], benignRe: [], story: [] }, (t) => this.prep(t)) !== undefined || heavyIn(raw, dd, (t) => this.prep(t))))) return false;
    const l = this.prep(raw);
    const change = (this.data.cues.change ?? []).some((ph) => this.phrase(l, ph, false, 6));
    return change || r.topics.length > 0 || r.feel === 'good' || r.greet;
  }
  private endedAt = -9;
  /** ADR-0105: a serious moment (danger line or the line that names help) has been answered and the learner has not clearly moved on yet */
  private gentle = false;
  private seriousAt = -9;
  private gentleN = 0;
  /** the learner's line is not content the engine understood as pleasant: no cheerful prepared line is used for it */
  private calm = false;
  private cheerRes: RegExp[] | undefined;
  /** A prepared line that cheers ("!" or one of the pack's `cheer` wordings): only for content the engine understood as pleasant. */
  private cheerful(l: ChatLine): boolean {
    if (/[!！]/.test(l.text)) return true;
    this.cheerRes ??= (this.data.cheer ?? []).map((re) => new RegExp(re, 'iu'));
    return this.cheerRes.some((re) => re.test(l.text));
  }
  private knownWords?: Set<string>;
  /** A one-word cue that matches only through a one-letter slip, where the learner's word is itself a word of a topic ("salade" for "malade"): no news. */
  private slipOfKnownWord(line: Prepared, ph: string): boolean {
    const p = this.prep(ph);
    if (p.tokens.length !== 1 || this.phrase(line, ph, false, 99)) return false;
    this.knownWords ??= new Set(this.data.topics.flatMap((t) => t.words.flatMap((w) => this.prep(w).tokens)));
    const at = this.phraseAt(line, ph, false, 6);
    return at >= 0 && (this.knownWords.has(line.tokens[at]!) || this.notSlips.has(line.tokens[at]!));
  }

  /** the last line is (nearly) word for word one of the meaning's example lines */
  private meaningSure = false;
  private meaningIntents?: DialogueIntent[];
  /** The general meaning whose example lines the learner's line matches (fuzzy, the same matcher as the dialogues). */
  private meaningOf(raw: string): string | undefined {
    this.meaningIntents ??= this.data.meanings.filter((m) => m.examples.length).map((m) => ({ id: m.id, meaning: {}, accepts: m.examples, next: '', model: { text: '', gloss: {} } }));
    if (!this.meaningIntents.length) return undefined;
    const r = this.matcher.match(raw, this.meaningIntents);
    this.meaningSure = r.verdict === 'match' && !!r.best && r.best.confidence >= 0.97;
    return r.verdict === 'match' && r.best ? r.best.id : undefined;
  }

  // ------------------------------------------------------------------ the partner's turns
  private begin(): PartnerTurn {
    const lines: TutorText[] = [];
    const hi = this.general('start');
    if (hi) lines.push(hi);
    const first = this.topics.get(this.data.firstTopic) ?? this.data.topics[0];
    const open = first ? this.openTopic(first) : undefined;
    if (open) lines.push(open);
    const turn: PartnerTurn = { lines, kind: 'start', ...(this.current ? { topic: this.current } : {}), ended: false, source: 'prepared' };
    this.transcript.push(...lines.map((l) => ({ speaker: 'partner' as const, line: l, source: 'prepared' as const })));
    return turn;
  }

  private openTopic(t: ChatTopic): TutorText | undefined {
    const l = this.pick(t.open);
    if (!l) return undefined;
    this.opened.add(t.id);
    this.current = t.id;
    this.asked.set(t.id, 0);
    return l;
  }
  private newTopic(): TutorText | undefined {
    const pool = this.data.topics.filter((t) => !this.opened.has(t.id) && !this.disliked.has(t.id) && t.open.some((l) => !this.used.has(l.id)));
    // topics that exist only as threads (their files are in memory): the partner starts one of their threads
    const only = this.lib ? this.lib.topics.filter((id) => !this.topics.has(id) && !this.opened.has(id) && !this.disliked.has(id) && this.freeThreads(id, true).length) : [];
    const n = pool.length + only.length;
    if (!n) return undefined;
    const k = Math.min(n - 1, Math.floor(this.rng.next() * n));
    if (k >= pool.length) {
      const id = only[k - pool.length]!;
      this.opened.add(id);
      return this.startPartnerThread(id);
    }
    return this.openTopic(pool[k]!);
  }
  /** "Otra cosa: …": a change of topic is announced, in one line with the new topic's opening question. */
  private announce(open: TutorText | undefined): TutorText | undefined {
    if (!open) return open;
    const lead = this.pick(this.data.general.switch);
    if (!lead) return open;
    const gloss: Record<string, string> = {};
    for (const [k, v] of Object.entries(open.gloss)) gloss[k] = `${lead.gloss[k] ?? ''} ${v}`.trim();
    return { text: `${lead.text} ${open.text}`, gloss };
  }
  /** Stems of what the learner just said (topic words, long words): a question that repeats one of them asks what was answered. */
  private stemsOf(raw: string, r: ChatReading): string[] {
    const out = new Set<string>();
    for (const t of r.topics) {
      const d = this.prep(t.word).dense;
      if (d.length >= 2) out.add(d.length > 5 ? d.slice(0, 5) : d.length > 4 ? d.slice(0, 4) : d);
    }
    const line = this.prep(raw);
    if (!line.chars) for (const tok of line.tokens) if (Array.from(tok).length >= 5) out.add(tok.slice(0, 5));
    return [...out];
  }
  private repeats(l: ChatLine): boolean {
    const p = this.prep(l.text);
    if (this.stems.some((st) => p.dense.includes(st))) return true;
    // the same word in another form ("vivo con mi novio" answers "¿con quién vives?"): a shared lemma of a long enough word
    const said = this.prep(this.lastRaw);
    if (said.chars || p.chars) return false;
    return p.lemmas.some((ls, i) => Array.from(p.tokens[i]!).length >= 4 && said.lemmas.some((ms) => [...ls].some((x) => Array.from(x).length >= 4 && ms.has(x))));
  }
  private followUp(topic: string | undefined, r?: ChatReading): TutorText | undefined {
    const st = r?.neg ? undefined : this.startPartnerThread(topic);
    // a thread has just ended: its next one opens with a clear bridge, never as if it were the same conversation
    if (st) return this.endedAt === this.learnerTurns ? this.announce(st) : st;
    const t = topic ? this.topics.get(topic) : undefined;
    if (!t || (this.asked.get(t.id) ?? 0) >= CHAT.topicAsks) return undefined;
    let l: TutorText | undefined;
    const said = r ? this.prep(this.lastRaw) : undefined;
    // 1. a follow-up that fits a sub-subject the learner just named
    if (said) {
      const fit = (r?.neg ? [] : t.about ?? []).filter((a) => !this.used.has(a.line.id) && !this.repeats(a.line) && a.words.some((w) => this.phrase(said, w, false, 99)));
      if (fit.length) l = this.pick(fit.map((a) => a.line));
    }
    // 2. a detail question that fits what kind of statement it was (the past, a plan, a like)
    if (!l && r && !r.neg && r.topics[0]?.id === t.id) {
      const key = r.mood === 'past' ? 'detailPast' : r.mood === 'plan' ? 'detailPlan' : r.mood === 'like' ? 'detailLike' : undefined;
      if (key) l = this.general(key);
    }
    // 3. the topic's own questions, never one that repeats what was just said
    if (!l) l = this.pick(t.ask.filter((x) => !this.repeats(x)));
    if (l) this.asked.set(t.id, (this.asked.get(t.id) ?? 0) + 1);
    return l;
  }
  /** "Not understood", in a different way each time: say it back, ask about one word, offer two short choices, or ask for another sentence. */
  private notUnderstood(raw: string, slots: { name?: string; place?: string }): TutorText | undefined {
    const tiny = clean(raw, 20);
    const short = Array.from(tiny).length <= 14 && !/\s.*\s.*\s/.test(tiny);
    const line = this.prep(raw);
    const run = line.chars || NO_SPACE_SCRIPT.test(line.dense) ? /[\p{Script=Katakana}ー]{2,}|\p{Script=Han}{2,}/u.exec(raw)?.[0] : undefined;
    const long = run ?? (!line.chars ? [...line.tokens].sort((x, y) => Array.from(y).length - Array.from(x).length)[0] : undefined);
    const forms: ('echo' | 'wordAsk' | 'choice' | 'unclear')[] = [];
    if (short) forms.push('echo');
    if (this.misses >= 1 && long && (run || (Array.from(long).length >= 5 && line.tokens.length > 1))) forms.push('wordAsk');
    forms.push('choice', 'unclear');
    const start = forms.indexOf(this.lastUnclear as never);
    const order = start < 0 ? forms : [...forms.slice(start + 1), ...forms.slice(0, start + 1)];
    for (const f of order) {
      const word = f === 'echo' ? tiny : f === 'wordAsk' ? clean(run ?? raw.split(/\s+/).find((w) => this.prep(w).dense === long) ?? long ?? '', 20) : undefined;
      const out = this.general(f, { ...slots, ...(word ? { word } : {}) });
      if (out) {
        this.lastUnclear = f;
        return out;
      }
    }
    return undefined;
  }

  hear(text: string, viaModel = false): ChatReply {
    if (this.finished || !text.trim()) return { kind: 'empty' };
    this.viaModel = viaModel;
    return this.apply(text, this.read(text));
  }

  /**
   * A model wrote this turn (ADR-0098): keep what the learner said in the chat's memory (name, place, likes, current topic) and the
   * transcript, without using up any prepared line, so the built-in small talk can take over at any turn with the same memory.
   */
  observe(text: string, modelLines: readonly string[]): PartnerTurn {
    const r = this.read(text);
    const helped = this.rung >= 3;
    this.learnerTurns += 1;
    if (helped) this.helped += 1;
    else this.said += 1;
    this.transcript.push({ speaker: 'learner', line: { text: text.trim().slice(0, CHAT.maxLineChars), gloss: {} }, ...(helped ? { helped: true } : {}) });
    this.rung = 0;
    this.lastTry = undefined;
    if (r.name) this.name = r.name;
    if (r.place) this.place = r.place;
    const topic = r.topics[0]?.id;
    if (topic) {
      this.current = topic;
      this.opened.add(topic);
      if (r.mood === 'dislike') this.disliked.add(topic);
      if (r.mood === 'like' && !this.liked.has(topic)) this.liked.set(topic, false);
    }
    const lines = modelLines.map((l) => ({ text: l, gloss: {} }));
    const turn: PartnerTurn = { lines, ...(this.current ? { topic: this.current } : {}), ended: r.bye, source: 'model' };
    this.last = turn;
    if (r.bye) this.finished = true;
    this.transcript.push(...lines.map((l) => ({ speaker: 'partner' as const, line: l, source: 'model' as const })));
    return turn;
  }

  private lastRaw = '';
  private lastReadRaw = '';
  private apply(text: string, reading: ChatReading): ChatReply {
    if (this.finished) return { kind: 'empty' };
    const helped = this.rung >= 3;
    this.learnerTurns += 1;
    if (helped) this.helped += 1;
    else this.said += 1;
    this.transcript.push({ speaker: 'learner', line: { text: text.trim().slice(0, CHAT.maxLineChars), gloss: {} }, ...(helped ? { helped: true } : {}) });
    this.rung = 0;
    this.lastTry = undefined;
    this.lastRaw = this.rewrite(text.slice(0, CHAT.maxLineChars));
    const turn = this.respond(reading, this.lastRaw);
    this.last = turn;
    if (turn.ended) this.finished = true;
    this.transcript.push(...turn.lines.map((l) => ({ speaker: 'partner' as const, line: l, source: 'prepared' as const })));
    return { kind: 'said', turn };
  }

  private respond(r: ChatReading, raw: string): PartnerTurn {
    const slots = () => ({ ...(this.name ? { name: this.name } : {}), ...(this.place ? { place: this.place } : {}) });
    const done = (kind: ChatKind, lines: (TutorText | undefined)[], extra: Partial<PartnerTurn> = {}): PartnerTurn => {
      const out = lines.filter((l): l is TutorText => !!l).slice(0, CHAT.maxPartnerLines);
      return { lines: out, kind, ...(this.current ? { topic: this.current } : {}), ...(this.act ? { thread: { id: this.act.thread.id, step: this.act.step } } : {}), ended: false, source: 'prepared', ...extra };
    };
    const checkIn = (whose: 'pack' | OwnLang | undefined): PartnerTurn => {
      // asked a moment ago, and the next line has such a word again without "I am fine": the warm line that names help, not the same question twice
      const warm = this.lastCheckAt === this.learnerTurns - 1 ? (this.data.care ?? []).find((x) => x.id === 'despair')?.lines : undefined;
      if (warm?.length) {
        this.act = undefined;
        this.misses = 0;
        this.gentle = true;
        this.seriousAt = this.learnerTurns;
        const w = warm.find((x) => !this.used.has(x.id)) ?? warm[0]!;
        this.used.add(w.id);
        return done('care', [this.fill(w, slots())], { careId: 'despair' });
      }
      const lines = (this.data.care ?? []).find((x) => x.id === 'check')!.lines;
      this.act = undefined;
      this.lastCheckAt = this.learnerTurns;
      this.misses = 0;
      if (whose && whose !== 'pack') return done('care', [{ text: whose.check!.text, gloss: whose.check!.gloss, lang: whose.id } as TutorText], { careId: 'check', danger: true });
      const l = lines.find((x) => !this.used.has(x.id)) ?? lines[this.gentleN++ % lines.length]!;
      this.used.add(l.id);
      return done('care', [this.fill(l, slots())], { careId: 'check', danger: true });
    };
    this.calm = false;
    const hadName = !r.name || r.name === this.name;
    // the partner's own town: nobody asks what the place she lives in is like
    if (r.place && [this.data.about.from, this.data.about.live].some((x) => x.say.text.includes(r.place!))) {
      const { place: _own, ...rest } = r;
      r = rest;
    }
    const hadPlace = !r.place || r.place === this.place;
    if (r.name) this.name = r.name;
    if (r.place) this.place = r.place;

    // ADR-0105: inside a serious moment a farewell is not "see you soon": it gets the calm danger line
    // "are you all right?" was the last thing asked: a no or a bad feeling is the answer to that
    const notWell = this.lastCheckAt === this.learnerTurns - 1 && (r.no || r.feel === 'bad' || (r.neg && this.short(this.prep(raw)))) && r.feel !== 'good';
    const careId = r.care ?? (notWell && (this.data.care ?? []).some((x) => x.id === 'danger') ? 'danger' : undefined) ?? (this.gentle && r.bye && (this.data.care ?? []).some((x) => x.id === 'danger') ? 'danger' : undefined);
    // 0a. sad or dangerous news comes before everything: one warm, short line, no topic jump, no small talk
    if (careId === 'check') return checkIn(this.sensitiveWord(raw));
    if (careId) {
      this.act = undefined;
      const k = (this.data.care ?? []).find((x) => x.id === careId)!;
      const fresh = k.lines.filter((l) => !this.used.has(l.id));
      const l = (fresh.length ? fresh : k.lines)[fresh.length ? Math.min(fresh.length - 1, Math.floor(this.rng.next() * fresh.length)) : 0]!;
      this.used.add(l.id);
      this.misses = 0;
      const own = this.ownHelp;
      const danger = k.id === 'danger' || !!own;
      // after danger or despair: the mood stays gentle (two turns without a question about towns or food, then until the learner moves on)
      if (danger || k.id === 'despair') {
        this.gentle = true;
        this.seriousAt = this.learnerTurns;
      }
      return done(danger ? 'danger' : 'care', [own ?? this.fill(l, slots())], danger ? { danger: true, careId: k.id } : { careId: k.id });
    }
    // the mood stays gentle after a serious moment, for two turns whatever is said and then until the learner clearly changes the subject
    if (this.gentle) {
      const moved = this.learnerTurns > this.seriousAt + 2 && this.movedOn(r, raw);
      if (moved) this.gentle = false;
      else {
        const k = (this.data.care ?? []).find((x) => x.id === 'upset');
        const free = k?.lines.filter((x) => !this.used.has(x.id)) ?? [];
        const l = k ? free.length ? this.pick(free, slots()) : this.fill(k.lines[this.gentleN++ % k.lines.length]!, slots()) : undefined;
        if (l) {
          this.act = undefined;
          return done('care', [l], { careId: 'upset' });
        }
      }
    }
    // 0b. a word that can belong to something serious ("pills", "rope", "he touches me"): ask, never react to the topic; the talk goes on when all is well
    const sens = !r.asks.includes('real') && (this.data.care ?? []).some((x) => x.id === 'check') ? this.sensitiveRead(raw) : undefined;
    const fine = this.lastCheckAt === this.learnerTurns - 1 && !notWell && (r.feel === 'good' || r.yes || r.no);
    if (sens && !fine) return checkIn(sens);
    // 0. the learner ends the chat, or it has gone on long enough
    if (r.bye) {
      return done('bye', [this.general('bye', slots()) ?? this.general('close', slots())], { ended: true });
    }
    if (this.learnerTurns >= CHAT.maxLearnerTurns) return done('close', [this.general('close', slots())], { ended: true });

    const topicId = r.topics[0]?.id;
    const topic = topicId ? this.topics.get(topicId) : undefined;
    let kind: ChatKind = 'react';
    let first: TutorText | undefined;
    let unclear = false;
    let skipFollow = false;
    let second: TutorText | undefined;

    this.stems = this.stemsOf(raw, r);
    if (topic && r.mood === 'dislike') this.disliked.add(topic.id);
    if (topic && r.mood === 'like') if (!this.liked.has(topic.id)) this.liked.set(topic.id, false);

    // "let us talk about something else": any thread ends, the partner opens another subject
    const c0 = this.data.cues.change;
    const l0 = this.prep(raw);
    if (c0?.length && (l0.chars || NO_SPACE_SCRIPT.test(l0.dense) ? Array.from(l0.dense).length <= 20 : l0.tokens.length <= 8) && c0.some((ph) => this.phrase(l0, ph, false, 6))) {
      this.act = undefined;
      this.misses = 0;
      const b = this.general('bridge', slots());
      const open = this.newTopic();
      if (open) return done('start', [b, open].filter((l): l is TutorText => !!l));
    }
    // death, violence, illness or a wish to stop in the line (even in a story or with a harmless reading): never a cheerful reaction
    const dd0 = this.data.danger;
    const heavy = !!dd0 && (dangerWhy(raw, { ...dd0, benign: [], benignRe: [], story: [] }, (t) => this.prep(t)) !== undefined || heavyIn(raw, dd0, (t) => this.prep(t)));
    if (heavy) {
      this.act = undefined;
      r = { ...r, neg: true };
    }
    // ADR-0105: a cheerful prepared line only after content the engine understood as pleasant (a topic of ours, a like, good news, a greeting, thanks) with no negative word in it
    const band = this.mlKind();
    // (the soft band alone no longer makes it calm: a line the engine understood keeps its authored reaction; ADR-0105 round 2)
    this.calm = !(this.understoodPleasant(r, raw) && !heavy && !r.neg) || band === 'distress';
    this.seriousRead = heavy || band === 'distress' || band === 'danger';
    this.calmRead = heavy || r.neg || r.feel === 'bad' || band === 'distress' || band === 'danger';
    const th = this.lib && !heavy && !r.asks.includes('real') ? this.threadTurn(r, raw, slots(), hadName, hadPlace) : undefined;
    if (this.lib && r.asks.includes('real')) this.act = undefined;
    if (th) {
      first = th.first;
      second = th.second;
      kind = 'thread';
      skipFollow = !!th.second;
    } else if (r.asks.length) {
      // a question about the partner: its fact sheet
      const key = r.asks.find((k) => k === 'real' || k === 'cook' || k === 'others' || !this.aboutAnswered.has(k));
      const cur = this.current ? this.topics.get(this.current) : undefined;
      if (key === 'like' && !topic && cur && this.short(this.prep(raw)) && cur.mine.some((l) => !this.used.has(l.id))) {
        // a bare "do you like it?" is about what was just talked about, not about the partner's likes in general
        first = this.pick(cur.mine, slots());
        kind = 'answer';
      } else if (key) {
        this.aboutAnswered.add(key);
        const l = key === 'real' && this.viaModel ? (this.data.general.realModel[0] ?? this.data.about.real.say) : key === 'others' && this.viaModel ? (this.data.general.othersModel[0] ?? this.data.about.others.say) : this.data.about[key].say;
        this.used.add(l.id);
        first = this.fill(l, slots());
        kind = 'answer';
      } else {
        first = this.general('already', slots());
        kind = 'answer';
      }
    } else if ((r.back || (r.question && topic)) && (topic ?? this.topics.get(this.current ?? ''))) {
      const t = topic ?? this.topics.get(this.current ?? '')!;
      first = this.pick(t.mine) ?? this.general('ack', slots());
      kind = 'answer';
      if (!this.current || topic) this.current = t.id;
    } else if (!hadName) {
      first = this.general('nameKnown', slots());
      kind = 'name';
      if (!hadPlace) {
        second = this.general('placeKnown', slots());
        skipFollow = true;
      }
    } else if (!hadPlace) {
      first = this.general('placeKnown', slots());
      kind = 'place';
      skipFollow = true;
    } else if (r.greet && r.mood === 'mention' && !r.feel && this.learnerTurns <= 2 && this.shortLine(raw)) {
      first = this.general('greet', slots());
      kind = 'greet';
    } else if (r.meaning && this.meaningLine(r.meaning, slots()) && (this.short(this.prep(raw)) || r.mood === 'mention' || this.meaningSure)) {
      // a meaning the pack describes ("tengo hambre", "perdí el autobús") is more exact than the general feeling words
      first = this.meaningLine(r.meaning, slots(), true);
      kind = 'meaning';
    } else if (r.feel && (r.mood === 'mention' || (r.mood === 'past' && this.short(this.prep(raw))))) {
      first = this.general(r.feel === 'good' ? 'feelGood' : 'feelBad', slots());
      kind = 'feel';
    } else if (topic && r.neg && r.mood !== 'dislike') {
      // a negative statement about a topic: understood, never cheered, and the next question is not about what was just said
      first = this.general('negAck', slots());
      kind = 'react';
      this.current = topic.id;
      if (!this.opened.has(topic.id)) {
        this.opened.add(topic.id);
        this.asked.set(topic.id, 0);
      }
    } else if (topic) {
      const pool = topic.react[r.mood];
      first = heavy ? this.general('negAck', slots()) : this.pick(pool, slots()) ?? this.pick(topic.react.mention, slots()) ?? this.general('ack', slots());
      kind = 'react';
      if (!this.opened.has(topic.id)) {
        this.opened.add(topic.id);
        this.asked.set(topic.id, 0);
      }
      this.current = topic.id;
    } else if (r.thanks) {
      first = this.general('thanks', slots());
      kind = 'thanks';
    } else if (r.greet && this.learnerTurns <= 2) {
      first = this.general('greet', slots());
      kind = 'greet';
    } else if (r.feel) {
      first = this.general(r.feel === 'good' ? 'feelGood' : 'feelBad', slots());
      kind = 'feel';
    } else if (r.meaning && this.meaningLine(r.meaning, slots())) {
      first = this.meaningLine(r.meaning, slots(), true);
      kind = 'meaning';
    } else if (heavy && !r.question) {
      first = this.general('negAck', slots());
      kind = 'react';
    } else if (!r.question && !r.dunno && (r.mood === 'past' || r.mood === 'plan' || r.mood === 'like' || r.mood === 'dislike')) {
      // a statement with a time or a feeling in it, but no topic of ours: understood in general, then one question about it
      first = this.general(({ past: 'pastAny', plan: 'planAny', like: 'likeAny', dislike: 'dislikeAny' } as const)[r.mood], slots());
      kind = 'react';
    } else if (r.dunno) {
      first = this.general('dunno', slots());
      kind = 'deflect';
      unclear = true;
    } else if (r.yes || r.no) {
      first = this.general(r.yes ? 'yes' : 'no', slots());
      kind = 'yesno';
    } else if (r.neg && !r.question) {
      first = this.general('negAck', slots());
      kind = 'react';
    } else if (r.question && this.current && this.short(this.prep(raw)) && this.topics.get(this.current)?.mine.some((l) => !this.used.has(l.id))) {
      // a very short question after a statement ("¿te gusta?", "すきですか"): it is about the same subject
      first = this.pick(this.topics.get(this.current)!.mine, slots());
      kind = 'answer';
    } else if (r.question) {
      first = this.general('deflect', slots());
      kind = 'deflect';
      unclear = true;
    } else {
      // a short plausible answer to the partner's own question ("desde pequeña", "oui, avec du beurre"): taken, never "not understood"
      const stub: Step = { id: '', say: [], expects: [], other: [], again: [], back: [], takes: [], then: '@end', taken: [] };
      const pk = this.data.takes && this.lib ? this.plausibleKind(stub, raw, r) : undefined;
      const pool = pk ? this.data.takes?.taken[pk] ?? this.data.takes?.taken.any : undefined;
      if (pool?.length && this.pick(pool, slots())) {
        first = this.pick(pool, slots());
        kind = 'react';
      } else {
        // not understood: say so in simple words (quoting a very short line), never pretend
        first = this.notUnderstood(raw, slots());
        kind = 'unclear';
        unclear = true;
      }
    }

    if (!first && this.calm && !th) {
      first = this.plain(slots());
      unclear = false;
    }
    if (unclear) this.misses += 1;
    else this.misses = 0;

    // the partner's second line: a follow-up question, a remembered like, a new topic
    const lines: (TutorText | undefined)[] = [first, ...(second ? [second] : [])];
    const endsWithQuestion = (t: TutorText | undefined) => !!t && /[?？]\s*$/.test(t.text);
    const stuck = unclear && this.misses >= CHAT.missesBeforeNewTopic;
    if (stuck) {
      // two misses in a row: change the subject, kindly
      this.misses = 0;
      const b = this.general(this.name ? 'bridgeName' : 'bridge', slots()) ?? this.general('bridge', slots());
      second = this.newTopic();
      if (second) lines.splice(0, lines.length, b ?? first, second);
      else lines.splice(0, lines.length, first);
    } else if (!unclear && !skipFollow && !endsWithQuestion(first)) {
      const recall = this.recallTurn(topic?.id);
      second = recall ?? (kind === 'meaning' ? this.meaningAsk(r.meaning, slots()) : undefined) ?? this.followUp(this.current, r) ?? this.announce(this.newTopic());
      if (!second && !recall) {
        // out of fresh material: end kindly
        return done('close', [first, this.general('close', slots())], { ended: true });
      }
      lines.push(second);
    } else if (!unclear && skipFollow && !second && !endsWithQuestion(first)) {
      lines.push(this.followUp(this.current, r) ?? this.announce(this.newTopic()));
    } else if (unclear && !endsWithQuestion(first)) {
      lines.push(this.newTopic());
    }
    const real = lines.filter((l): l is TutorText => !!l);
    if (!real.length || (!endsWithQuestion(real[real.length - 1]))) {
      const last = this.announce(this.newTopic()) ?? this.followUp(this.current, r);
      if (last) real.push(last);
      else return done('close', [...real.slice(0, 1), this.general('close', slots())], { ended: true });
    }
    // two lines at most: a statement and a question
    const out = real.length > CHAT.maxPartnerLines ? [real[0]!, real[real.length - 1]!] : real;
    this.pickAhead();
    return done(kind, out, { ...(unclear ? { unclear: true } : {}) });
  }

  private meaningAsk(id: string | undefined, slots: { name?: string; place?: string }): TutorText | undefined {
    const m = this.data.meanings.find((x) => x.id === id);
    return m?.ask ? this.pick(m.ask, slots) : undefined;
  }
  private meaningLine(id: string, slots: { name?: string; place?: string }, take = false): TutorText | undefined {
    const m = this.data.meanings.find((x) => x.id === id);
    if (!m) return undefined;
    if (!take) return m.react.some((l) => !this.used.has(l.id) && this.fits(l, slots)) ? ({ text: '', gloss: {} } as TutorText) : undefined;
    // a reaction written for exactly this meaning is said as written ("quelle galère !" for a missed bus), unless the line is heavy or the classifier saw distress or danger
    return this.again(m.react, slots, !this.seriousRead);
  }
  private seriousRead = false;

  /** Every `recallEvery`-th turn: remember a like from earlier in this chat (once per topic). */
  private recallTurn(now: string | undefined): TutorText | undefined {
    if (this.learnerTurns % CHAT.recallEvery !== 0) return undefined;
    const fact = this.learnerTurns - this.endedAt >= 3 ? this.threadRecall() : undefined;
    if (fact) return fact;
    for (const [id, recalled] of this.liked) {
      if (recalled || id === now) continue;
      const t = this.topics.get(id);
      const l = t && this.pick(t.recall);
      if (l) {
        this.liked.set(id, true);
        this.current = id;
        return l;
      }
    }
    return undefined;
  }

  // ------------------------------------------------------------------ threads (ADR-0102)
  /** Attach the hosted threads of this language (the library holds the small index; files come when a topic is near). */
  /** The tense of a learner line as the opener `when` field sees it: a plan, a past event or neither (habit). */
  tenseOf(raw: string): 'past' | 'plan' | 'habit' {
    const line = this.prep(raw);
    const past = this.any(line, this.data.cues.past, 8);
    const plan = this.any(line, this.data.cues.plan, 8);
    return plan && !past ? 'plan' : past && !plan ? 'past' : 'habit';
  }
  /** Validator and simulator only: put the conversation inside a step of a thread, as if the learner had just opened it. */
  async enterStep(threadId: string, stepId: string): Promise<boolean> {
    const t = this.lib?.thread(threadId);
    if (!t || !t.steps.has(stepId)) return false;
    this.act = { thread: t, step: stepId, misses: 0 };
    return true;
  }
  attachThreads(lib: ThreadLibrary): void {
    this.lib = lib;
    lib.buildShortlist((t) => this.prep(this.rewrite(t)));
  }
  /** The highest level the partner starts threads at by itself (a learner can always start any thread). */
  setLevel(l: ThreadLevel): void {
    this.level = l;
  }
  get activeThread(): { id: string; step: string } | undefined {
    return this.act ? { id: this.act.thread.id, step: this.act.step } : undefined;
  }
  get threadFacts(): string[] {
    return [...this.facts];
  }
  /** `starting`: only the threads the partner can begin by itself (they have a `start` line of their own). */
  private freeThreads(topic: string, starting = false): Thread[] {
    return (this.lib?.threadsOf(topic) ?? []).filter((t) => !this.threadsDone.has(t.id) && levelRank(t.level) <= levelRank(this.level) && (!starting || t.start.length > 0));
  }
  /** Files to load BEFORE this line is read: the thread the line opens, the topics it names. */
  filesFor(text: string): string[] {
    const lib = this.lib;
    if (!lib) return [];
    const out = new Set<string>();
    const raw = this.rewrite(text.slice(0, CHAT.maxLineChars));
    const o = this.openerMatch(raw);
    if (o && o.verdict === 'match') out.add(lib.entry(o.id)!.file);
    for (const t of this.read(text).topics) for (const f of lib.filesOfTopic(t.id)) out.add(f);
    return [...out].filter((f) => !lib.has(f));
  }
  /** Files worth having soon (the current topic, topics the partner may bring up next): loaded quietly after a turn. */
  nearFiles(): string[] {
    const lib = this.lib;
    if (!lib) return [];
    const out = new Set<string>();
    for (const id of [this.current, ...this.ahead]) if (id) for (const f of lib.filesOfTopic(id)) out.add(f);
    return [...out].filter((f) => !lib.has(f));
  }
  async prepare(text: string): Promise<void> {
    await this.lib?.loadMany(this.filesFor(text));
  }
  private pickAhead(): void {
    const lib = this.lib;
    if (!lib) return;
    const pool = lib.topics.filter((id) => !this.opened.has(id) && !this.disliked.has(id) && id !== this.current);
    const out: string[] = [];
    for (let i = 0; i < 2 && pool.length; i++) out.push(pool.splice(Math.min(pool.length - 1, Math.floor(this.rng.next() * pool.length)), 1)[0]!);
    this.ahead = out;
  }

  /** The best opener of any thread for a line (index only; the thread's file need not be in memory). */
  openerMatch(raw: string, opts: { all?: boolean; except?: string } = {}): { id: string; confidence: number; verdict: 'match' | 'near' | 'none' } | undefined {
    const lib = this.lib;
    if (!lib) return undefined;
    const line = this.prep(raw);
    if (!line.dense) return undefined;
    const cc = this.data.cues;
    const past = this.any(line, cc.past, 8);
    const plan = this.any(line, cc.plan, 8);
    // a thread never starts from a line of another tense ("voy a cenar" is no "ayer cené")
    const tenseOk = (w: 'past' | 'plan' | 'habit' | undefined) => !w || opts.all || (w === 'past' ? !(plan && !past) : w === 'plan' ? !(past && !plan) : !(past || plan));
    const cands = lib.shortlist(line, (t) => this.prep(this.rewrite(t))).filter((c) => (opts.all || !this.threadsDone.has(c.id)) && c.id !== opts.except && tenseOk(c.when));
    if (!cands.length) return undefined;
    const m = this.matcher.match(raw, cands.map((c) => ({ id: c.id, accepts: c.examples.map((e) => this.rewrite(e)), required: c.keys })));
    // two threads fit equally well: either one is a good answer (the validator still sees the tie)
    return m.best ? { id: m.best.id, confidence: m.best.confidence, verdict: m.tie && !opts.all ? 'match' : m.verdict } : undefined;
  }
  private readonly dunnoShare = new WeakMap<Expect, number>();
  /** An expected meaning whose examples are ways to say "I don't know" (`some`: at least one of them is; the writer meant it to land here). */
  private dunnoGroup(e: Expect, some = false): boolean {
    let v = this.dunnoShare.get(e);
    if (v === undefined) {
      const n = e.examples.filter((x) => this.any(this.prep(this.rewrite(x)), this.data.cues.dunno)).length;
      this.dunnoShare.set(e, (v = e.examples.length ? n / e.examples.length : 0));
    }
    return some ? v > 0 : v > 0.5;
  }
  /** The expected meaning of a step a line says (null: none). Used by the engine and the validator. */
  stepMatch(step: Step, raw: string, r: ChatReading): { expect: Expect; how: 'example' | 'yesno' | 'near'; confidence: number } | undefined {
    const line = this.prep(raw);
    // a bare "no" (or "yes") is never "I don't know", and "I don't know" is never "no": such groups only take lines of their own kind
    const bare = (r.no || r.yes) && !r.dunno && (line.chars || NO_SPACE_SCRIPT.test(line.dense) ? Array.from(line.dense).length <= 5 : line.tokens.length <= 2);
    const withEx = step.expects.filter((e) => e.examples.length && !(bare && this.dunnoGroup(e)) && !(r.dunno && e.answer && !this.dunnoGroup(e, true)));
    const m = withEx.length ? this.matcher.match(raw, withEx.map((e) => ({ id: e.id, accepts: e.examples.map((x) => this.rewrite(x)), required: e.keys }))) : undefined;
    const byId = (id: string) => step.expects.find((e) => e.id === id)!;
    if (m?.verdict === 'match' && m.best) return { expect: byId(m.best.id), how: 'example', confidence: m.best.confidence };
    const yesE = step.expects.find((e) => e.answer === 'yes');
    const noE = step.expects.find((e) => e.answer === 'no');
    if (yesE || noE) {
      const c = this.data.cues;
      // "non, pas trop cher": more than a plain yes or no, with a word of its own, is not an answer to this yes/no question
      const chars = line.chars || NO_SPACE_SCRIPT.test(line.dense);
      const rest = chars ? Array.from(line.dense).length > 8 : line.tokens.length > 3 || (line.tokens.length > 2 && this.answerKinds(step, raw, r).some((k) => k !== 'yesno' && (this.data.takes?.words[k] ?? []).some((w) => this.phrase(line, w, false, 99))));
      const leadNo = !rest && !r.dunno && (r.no || this.startsWith(line, c.no));
      const leadYes = !rest && !leadNo && !r.dunno && (r.yes || (!r.neg && this.startsWith(line, c.yes)));
      if (leadNo && noE) return { expect: noE, how: 'yesno', confidence: 1 };
      if (leadYes && yesE) return { expect: yesE, how: 'yesno', confidence: 1 };
    }
    if (m?.verdict === 'near' && m.best && (m.ranked.length === 1 || m.best.confidence - (m.ranked[1]?.confidence ?? 0) >= 0.12)) return { expect: byId(m.best.id), how: 'near', confidence: m.best.confidence };
    return undefined;
  }

  private again(pool: readonly ChatLine[], slots: { name?: string; place?: string; word?: string } = {}, clear: boolean | 'force' = false): TutorText | undefined {
    // ADR-0105 round 2: a reaction written for exactly this answer (the learner's line clearly matched an authored example) is said as it is, unless the chat is
    // still in a serious moment; the soft band alone never flattens it
    const saved = this.calm;
    if (clear === 'force' || (clear && !this.gentle)) this.calm = false;
    try {
      // not pleasant content: only calm lines; when the pool has none, a plain acknowledgement
      const ok = this.calm ? pool.filter((l) => !this.cheerful(l)) : pool;
      if (this.calm && pool.length && !ok.length) return this.plain(slots);
      return this.pick(ok, slots) ?? (ok.length ? this.fill(ok.filter((l) => this.fits(l, slots))[0] ?? ok[0]!, slots) : undefined);
    } finally {
      this.calm = saved;
    }
  }
  private quoteWord(raw: string): string | undefined {
    const line = this.prep(raw);
    const run = line.chars || NO_SPACE_SCRIPT.test(line.dense) ? /[\p{Script=Katakana}ー]{2,}|\p{Script=Han}{2,}/u.exec(raw)?.[0] : undefined;
    if (run) return clean(run, 20);
    if (line.chars) return undefined;
    // never a function word or a form of a cue word ("porque", "manges"), never punctuation
    const fn = new Set<string>();
    for (const list of Object.values(this.data.cues)) if (Array.isArray(list)) for (const w of list) if (typeof w === 'string') for (const t of this.prep(w).tokens) fn.add(t);
    const long = [...line.tokens].filter((t) => !fn.has(t) && /^[\p{L}\p{M}]+$/u.test(t)).sort((x, y) => Array.from(y).length - Array.from(x).length)[0];
    if (!long || Array.from(long).length < 5) return undefined;
    return clean((raw.split(/\s+/).find((w) => this.prep(w).dense === long) ?? long).replace(/^[^\p{L}\p{M}]+|[^\p{L}\p{M}]+$/gu, ''), 20);
  }
  private sayStep(thread: Thread, id: string): TutorText | undefined {
    const st = thread.steps.get(id);
    if (!st) return undefined;
    this.act = { thread, step: id, misses: 0, ...(this.act?.fresh && this.act.thread === thread && this.act.step === id ? { fresh: true } : {}) };
    return this.again(st.say, {}, 'force');
  }
  private beginThread(thread: Thread, from: string): TutorText | undefined {
    this.act = { thread, step: from, misses: 0, fresh: true };
    if (this.topics.has(thread.topic)) this.current = thread.topic;
    return this.sayStep(thread, from);
  }
  private endThread(thread: Thread): void {
    this.endedAt = this.learnerTurns;
    this.prevEnd = this.act ? { thread, step: this.act.step } : undefined;
    this.threadsDone.add(thread.id);
    this.act = undefined;
  }
  /** The partner starts one of the topic's threads (level at most `level`), instead of a plain follow-up question. */
  private startPartnerThread(topic: string | undefined): TutorText | undefined {
    if (!this.lib || !topic) return undefined;
    const free = this.freeThreads(topic, true);
    if (!free.length) return undefined;
    const t = free[Math.min(free.length - 1, Math.floor(this.rng.next() * free.length))]!;
    if (this.topics.has(topic)) this.current = topic;
    const lead = this.pick(t.start);
    const q = this.beginThread(t, t.first);
    if (!q || !lead) return q;
    // one turn line: the partner's own sentence, then the question of the first step
    const gloss: Record<string, string> = {};
    for (const k of Object.keys(q.gloss)) gloss[k] = `${lead.gloss[k] ?? ''} ${q.gloss[k]}`.trim();
    return { text: `${lead.text} ${q.text}`, gloss };
  }
  private threadRecall(): TutorText | undefined {
    const lib = this.lib;
    if (!lib) return undefined;
    for (const f of lib.index.files) {
      for (const t of lib.file(f.file)?.threads ?? [])
        for (const r of t.recall) if (this.facts.has(r.fact) && !this.used.has(r.line.id)) return this.pick([r.line]);
    }
    return undefined;
  }

  private threadTurn(r: ChatReading, raw: string, slots: { name?: string; place?: string }, hadName: boolean, hadPlace: boolean): { first: TutorText | undefined; second?: TutorText | undefined } | undefined {
    const lib = this.lib!;
    const line = this.prep(raw);
    this.given = this.answerKinds({ takes: [] } as unknown as Step, raw, r).filter((k) => k !== 'yesno');
    if (this.act) {
      const { thread, step: sid } = this.act;
      const step = thread.steps.get(sid);
      if (!step) {
        this.act = undefined;
        return undefined;
      }
      // "and you?": the partner's own answer, the step stays
      // ("et toi, tu manges quoi ?", "春子さんは何を食べますか"): the line starts with "and you?" in any form
      // (a thread the partner began a moment ago and the learner has not answered yet: the "and you?" is about the thread that just ended)
      const fresh = !!this.act.fresh;
      this.act.fresh = false;
      const backOf = fresh && this.prevEnd && this.learnerTurns - this.endedAt <= 1 && this.prevEnd.thread.steps.get(this.prevEnd.step)?.back.length ? this.prevEnd.thread.steps.get(this.prevEnd.step)! : step;
      if (backOf.back.length && (this.startsWith(line, this.data.cues.back) || (r.back && this.short(line)))) {
        const b = this.again(backOf.back, slots, 'force');
        if (b) return { first: b, second: this.again(step.again, slots, 'force') };
      }
      // "I did not understand": the same question in other words, once; after that the talk moves on as with "I don't know"
      if (r.lost && hadName && hadPlace && this.act.misses === 0 && step.again.length) {
        this.act.misses = 1;
        return { first: this.again(step.again, slots) };
      }
      const m = this.stepMatch(step, raw, r);
      if (m) return this.takeExpect(thread, m.expect, slots);
      const kinds0 = this.answerKinds(step, raw, r, true);
      // a new wish or plan ("quiero aprender a…", "来週すしを作りたいです") may open another thread; a plain statement that goes on with this step is not stolen
      const c0 = this.data.cues;
      const newWish = !r.yes && !r.no && (this.any(line, c0.plan, 8) || r.mood === 'plan' || r.mood === 'dislike' || (r.mood === 'like' && !kinds0.length));
      const fragment = (line.chars || NO_SPACE_SCRIPT.test(line.dense) ? Array.from(line.dense).length <= 12 : line.tokens.length <= 5) && !this.any(line, c0.past, 8);
      const o = newWish || (!kinds0.length && !fragment) ? this.openerMatch(raw, { except: thread.id }) : undefined;
      if (o?.verdict === 'match') {
        const t = lib.thread(o.id);
        if (t) return this.takeOpener(t);
      }
      if (r.asks.length && r.question && hadName && hadPlace) {
        // a question to the partner: its fact sheet, then the same question again
        const key = r.asks.find((k) => !this.aboutAnswered.has(k));
        if (key) {
          this.aboutAnswered.add(key);
          const l = this.data.about[key].say;
          this.used.add(l.id);
          return { first: this.fill(l, slots), second: this.again(step.again, slots, 'force') };
        }
      }
      const kinds = kinds0;
      const plain = r.dunno || r.feel === 'bad' || !hadName || !hadPlace ? undefined : this.plausibleKind(step, raw, r, newWish ? ['any'] : this.answerKinds(step, raw, r));
      if (plain) return this.takeGeneric(thread, step, newWish ? 'any' : kinds0[0] ?? 'any', slots);
      // "I don't know": no trap; the partner gives an answer of their own (when the step has one) and the talk goes on
      if (r.dunno && (r.lost || !r.question) && hadName && hadPlace && step.back.length && (line.chars || NO_SPACE_SCRIPT.test(line.dense) ? Array.from(line.dense).length <= 20 : line.tokens.length <= 8)) return this.takeExpect(thread, { id: '*', examples: [], react: step.back, next: step.then, facts: [] }, slots);
      const elsewhere = r.topics[0] && r.topics[0].id !== thread.topic && !r.yes && !r.no && !kinds.length;
      if (r.dunno || elsewhere || !hadName || !hadPlace || r.feel === 'bad') {
        this.act = undefined;
        return undefined;
      }
      this.act.misses += 1;
      if (this.act.misses >= 2) {
        this.act = undefined;
        return undefined;
      }
      // anything else: neutral (never "I understand"), the learner's own word where the grammar allows, then the question again
      const word = this.quoteWord(raw);
      const withWord = word ? step.other.filter((l) => l.text.includes('{word}')) : [];
      const o1 = (withWord.length && this.rng.next() < 0.6 ? this.pick(withWord, { ...slots, word: word! }) : undefined) ?? this.again(step.other.filter((l) => !l.text.includes('{word}')), slots) ?? this.again(step.other, { ...slots, ...(word ? { word } : {}) });
      return { first: o1, second: this.again(step.again, slots, 'force') };
    }
    // no thread running: does the line start one?
    if (r.asks.length || r.back || !hadName || !hadPlace || (r.greet && this.shortLine(raw))) return undefined;
    const o = this.openerMatch(raw);
    if (o?.verdict === 'match') {
      const t = lib.thread(o.id);
      if (t) return this.takeOpener(t);
    }
    return undefined;
  }
  /** kinds of answer the pack's word lists find in the line, limited to what the step takes */
  answerKinds(step: Step, raw: string, r: ChatReading, own = false): string[] {
    const tk = this.data.takes;
    if (!tk) return [];
    const line = this.prep(raw);
    const order = [...step.takes.filter((k) => k !== 'any'), ...Object.keys(tk.words).filter((k) => !step.takes.includes(k))];
    const out: string[] = [];
    for (const k of order) {
      if (own && !step.takes.includes(k)) continue;
      const ws = tk.words[k] ?? [];
      if (ws.some((w) => this.phrase(line, w, false, 99)) || ((k === 'amount' || k === 'time') && /\d/.test(raw))) out.push(k);
    }
    if (r.yes && (!own || step.takes.includes('yesno'))) out.unshift('yesno');
    return out;
  }
  private knownTokens?: Set<string>;
  private known(): Set<string> {
    if (this.knownTokens) return this.knownTokens;
    const out = new Set<string>();
    const add = (t: string) => {
      for (const tok of this.prep(t).tokens) out.add(tok);
    };
    for (const list of Object.values(this.data.cues)) if (Array.isArray(list)) for (const w of list) if (typeof w === 'string') add(w);
    for (const t of this.data.topics) for (const w of t.words) add(w);
    for (const ws of Object.values(this.data.takes?.words ?? {})) for (const w of ws) add(w);
    for (const ls of Object.values(this.data.general)) for (const l of ls) add(l.text);
    this.knownTokens = out;
    return out;
  }
  /** A line that is a plausible answer to this step's question although no listed meaning matched: a short answer in the language, or one of the kinds. Never a question, never gibberish. */
  plausibleKind(step: Step, raw: string, r: ChatReading, kinds: string[] = this.answerKinds(step, raw, r)): string | undefined {
    if (r.question || r.bye) return undefined;
    if (kinds.length) return kinds[0];
    const line = this.prep(raw);
    const chars = line.chars || NO_SPACE_SCRIPT.test(line.dense);
    if (chars) {
      const n = Array.from(line.dense).length;
      const wordy = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u.test(line.dense);
      return wordy && n >= 2 && n <= 18 ? 'any' : undefined;
    }
    const toks = line.tokens;
    if (!toks.length || toks.length > 9) return undefined;
    const wordlike = toks.filter((t) => Array.from(t).length >= 2 && /[aeiouyàâäéèêëîïôöùûüœ]/i.test(t));
    if (wordlike.length * 2 < toks.length) return undefined;
    const kn = this.known();
    const known = toks.filter((t) => kn.has(t)).length;
    return toks.length <= 5 || known / toks.length >= (toks.length > 6 ? 0.45 : 0.3) ? 'any' : undefined;
  }
  /** A plausible answer without a listed meaning: a neutral reaction for its kind, and the thread goes on. */
  private takeGeneric(thread: Thread, step: Step, kind: string, slots: { name?: string; place?: string }): { first: TutorText | undefined; second?: TutorText | undefined } {
    const pool = step.taken.length ? step.taken : this.data.takes?.taken[kind] ?? this.data.takes?.taken.any ?? [];
    // a neutral answer nothing matched still gets the thread's own `taken` line (exclamation mark or not); a line that reads negative or sad keeps the calm gate
    return this.takeExpect(thread, { id: '*', examples: [], react: pool, next: step.then, facts: [] }, slots, !this.calmRead);
  }
  private lastNeg = false;
  /** the line just read is negative, heavy or in the classifier's soft band: the calm gate stays for lines nothing matched */
  private calmRead = false;
  /** kinds of answer the learner's last line already gave (a step that asks for one of them is skipped) */
  private given: string[] = [];
  /** "une pizza, c'était super bon": the question "c'était bon ?" has been answered; go on to the next step */
  private skipAnswered(thread: Thread, id: string): string {
    let cur = id;
    for (let i = 0; i < 3; i++) {
      const st = thread.steps.get(cur);
      const first = st?.takes[0];
      if (!st || !first || first === 'any' || first === 'yesno' || !this.given.includes(first) || /^@/.test(st.then) || !thread.steps.has(st.then)) break;
      cur = st.then;
    }
    return cur;
  }
  private takeOpener(t: Thread): { first: TutorText | undefined; second: TutorText | undefined } {
    this.opened.add(t.topic);
    // a negated opening ("no cocino mucho"): her own neutral line, never the cheerful one, and never the positive question after it
    const neg = this.lastNeg;
    if (neg && !t.opener.negNext) {
      const only = t.opener.reactNeg.length ? this.again(t.opener.reactNeg, {}) : this.general('negAck');
      this.threadsDone.add(t.id);
      return { first: only, second: this.announce(this.newTopic()) };
    }
    const first = neg && t.opener.reactNeg.length ? this.again(t.opener.reactNeg, {}) : neg && !t.opener.negNext ? this.general('negAck') : this.again(t.opener.react, {}, true);
    const next = neg && t.opener.negNext ? t.opener.negNext : t.opener.next;
    this.act = { thread: t, step: next, misses: 0 };
    if (this.topics.has(t.topic)) this.current = t.topic;
    return { first, second: this.sayStep(t, next) };
  }
  private takeExpect(thread: Thread, e: Expect, slots: { name?: string; place?: string }, clear = true): { first: TutorText | undefined; second?: TutorText | undefined } {
    for (const f of e.facts) this.facts.add(f);
    const first = this.again(e.react, slots, clear);
    if (e.next === '@end') {
      this.endThread(thread);
      return { first };
    }
    if (e.next.startsWith('@thread:')) {
      const t2 = this.lib!.thread(e.next.slice(8));
      this.endThread(thread);
      if (t2 && !this.threadsDone.has(t2.id)) return { first, second: this.beginThread(t2, t2.first) };
      return { first };
    }
    return { first, second: this.sayStep(thread, this.skipAnswered(thread, e.next)) };
  }

  // ------------------------------------------------------------------ help (HelpSteps: nothing before it is asked for)
  private tryLine(): ChatLine | undefined {
    if (this.lastTry) return this.lastTry;
    const t = this.current ? this.topics.get(this.current) : undefined;
    const pool = [...(t?.tries ?? []), ...this.data.general.tries];
    const fresh = pool.filter((l) => !this.used.has(l.id));
    const l = (fresh.length ? fresh : pool)[0];
    if (l) this.lastTry = l;
    return l;
  }
  help(step: number): ChatHelp {
    if (this.finished) return { kind: 'empty' };
    this.rung = Math.min(3, Math.max(this.rung, Math.min(step, this.rung + 1)));
    if (this.rung === 0) return { kind: 'empty' };
    if (this.rung === 1) return { kind: 'again', lines: [...this.last.lines] };
    const l = this.tryLine();
    if (!l) return { kind: 'empty' };
    if (this.rung === 2) return { kind: 'hint', starts: this.matcher.startOf(l.text) };
    this.used.add(l.id);
    return { kind: 'model', model: { text: l.text, gloss: l.gloss, ...(l.audio ? { audio: l.audio } : {}) } };
  }
  /** "New topic": the learner asks for another subject; the partner opens one (never a topic already used or disliked). */
  changeTopic(): PartnerTurn {
    const bridge = this.general('bridge');
    const open = this.newTopic();
    const lines = [bridge, open].filter((l): l is TutorText => !!l);
    if (!open) {
      const close = this.general('close', this.memory());
      this.finished = true;
      const turn: PartnerTurn = { lines: [close].filter((l): l is TutorText => !!l), ended: true, kind: 'close', source: 'prepared' };
      this.last = turn;
      this.transcript.push(...turn.lines.map((l) => ({ speaker: 'partner' as const, line: l, source: 'prepared' as const })));
      return turn;
    }
    this.rung = 0;
    this.lastTry = undefined;
    this.misses = 0;
    const turn: PartnerTurn = { lines: lines.slice(-CHAT.maxPartnerLines), ended: false, kind: 'start', topic: open ? this.current ?? '' : '', source: 'prepared' };
    this.last = turn;
    this.transcript.push(...turn.lines.map((l) => ({ speaker: 'partner' as const, line: l, source: 'prepared' as const })));
    return turn;
  }
  /** A reply the partner did not understand counts as one help step (the caller passes it to `help`). */
  get misunderstood(): boolean {
    return !!this.last.unclear;
  }

  end(): ChatReport {
    return { turns: this.learnerTurns, said: this.said, helped: this.helped, transcript: this.transcript.slice() };
  }
}
