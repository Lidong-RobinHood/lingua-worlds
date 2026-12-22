// ADR-0098 built-in small talk: a deterministic partner that follows what the learner writes as far as that is honestly
// possible WITHOUT a model. It reads a line (topics from the pack's own word forms, likes / dislikes / plans / past,
// a name, a place, questions to the partner, yes / no, feelings, greetings), reacts with a prepared complete sentence and asks one follow-up
// question, answers questions about the persona from a small fact sheet, remembers what was said inside the chat, never
// says a line twice, changes topic when it runs out or the learner is stuck, and says so honestly when it did not understand.
// It writes nothing of its own: every sentence is a `ChatLine` of the pack (slots only `{name}`, `{place}`, `{word}`).
// Pure: `Rng` for choices, no clock, no DOM. No evidence, no mastery (golden rule 6).
import { CHAT } from '../config/defaults';
import type { Rng } from '../ports/platform';
import { IntentMatcher } from './IntentMatcher';
import type { DialogueIntent } from './types';
import type { PartnerRunner } from './PartnerRunner';
import { NO_SPACE_SCRIPT, prepare, slipDistance, type Prepared } from './textTools';
import type { AboutKey, ChatEntry, ChatHelp, ChatKind, ChatLine, ChatMood, ChatPattern, ChatReading, ChatReply, ChatReport, ChatTopic, GeneralKey, PackChat, PartnerTurn } from './chatTypes';
import { ABOUT_KEYS } from './chatTypes';
import type { TutorPackText, TutorText } from './types';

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

  constructor(
    readonly data: PackChat,
    private readonly pack: TutorPackText,
    private readonly rng: Rng,
  ) {
    this.matcher = new IntentMatcher(pack);
    for (const t of data.topics) this.topics.set(t.id, t);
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
    const free = (pool ?? []).filter((l) => !this.used.has(l.id) && this.fits(l, slots));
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
    return { text: sub(l.text), gloss, ...(l.audio && !/\{(name|place|word)\}/.test(l.text) ? { audio: l.audio } : {}) };
  }
  private general(key: GeneralKey, slots: { name?: string; place?: string; word?: string } = {}): TutorText | undefined {
    return this.pick(this.data.general[key], slots);
  }

  // ------------------------------------------------------------------ reading a line
  private phrase(line: Prepared, ph: string, lemmas = true, minTypo = 5): boolean {
    const p = this.prep(ph);
    if (!p.dense) return false;
    if (NO_SPACE_SCRIPT.test(ph) || p.chars || line.chars) return line.dense.includes(p.dense);
    const n = p.tokens.length;
    if (!n) return false;
    outer: for (let i = 0; i + n <= line.tokens.length; i++) {
      for (let j = 0; j < n; j++) if (!this.tokEq(line.tokens[i + j]!, p.tokens[j]!, lemmas ? line.lemmas[i + j] : undefined, lemmas ? p.lemmas[j] : undefined, minTypo)) continue outer;
      return true;
    }
    return false;
  }
  /** Same token, a shared lemma, or a one-letter slip in a long enough word (`minTypo`: short words never match by slip). */
  private tokEq(a: string, b: string, la: ReadonlySet<string> | undefined, lb: ReadonlySet<string> | undefined, minTypo: number): boolean {
    if (a === b) return true;
    if (la && lb && Array.from(a).length >= 4 && Array.from(b).length >= 4) for (const x of la) if (lb.has(x)) return true;
    return Array.from(a).length >= minTypo && Array.from(b).length >= minTypo && slipDistance(a, b, 1) <= 1;
  }
  private any(line: Prepared, list: readonly string[]): boolean {
    return list.some((ph) => this.phrase(line, ph));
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
      const got = m?.[1] ? clean(m[1]) : '';
      if (!got) continue;
      if (pt.cap && got.charAt(0) === got.charAt(0).toLowerCase() && got.charAt(0) !== got.charAt(0).toUpperCase()) continue;
      return cap(got);
    }
    return undefined;
  }

  /** What the line says. Pure with respect to the chat state (it reads nothing of the history). */
  read(text: string): ChatReading {
    const raw = text.slice(0, CHAT.maxLineChars);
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
          n += 1;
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
    const mood: ChatMood = this.any(line, c.dislike) ? 'dislike' : this.any(line, c.like) ? 'like' : this.any(line, c.plan) ? 'plan' : this.any(line, c.past) ? 'past' : 'mention';
    const asks = ABOUT_KEYS.filter((k) => this.data.about[k].ask.some((ph) => this.phrase(line, ph, false, 99)) && !(k === 'name' && name) && !(k === 'from' && place));
    const question = /[?？]/.test(raw) || (!name && !place && c.ask.some((ph) => (NO_SPACE_SCRIPT.test(ph) || this.prep(ph).tokens.length > 1 ? this.phrase(line, ph) : this.startsWith(line, [ph]))));
    const short = this.short(line);
    const yes = short && this.startsWith(line, c.yes);
    const no = short && !yes && this.startsWith(line, c.no);
    const meaning = this.meaningOf(raw);
    const feel = this.any(line, c.feelBad) ? ('bad' as const) : this.any(line, c.feelGood) ? ('good' as const) : undefined;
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
      bye: this.any(line, c.bye),
      yes,
      no,
      ...(feel ? { feel } : {}),
      dunno: this.any(line, c.dunno),
      ...(meaning ? { meaning } : {}),
    };
  }

  private meaningIntents?: DialogueIntent[];
  /** The general meaning whose example lines the learner's line matches (fuzzy, the same matcher as the dialogues). */
  private meaningOf(raw: string): string | undefined {
    this.meaningIntents ??= this.data.meanings.filter((m) => m.examples.length).map((m) => ({ id: m.id, meaning: {}, accepts: m.examples, next: '', model: { text: '', gloss: {} } }));
    if (!this.meaningIntents.length) return undefined;
    const r = this.matcher.match(raw, this.meaningIntents);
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
    if (!pool.length) return undefined;
    const t = pool[Math.min(pool.length - 1, Math.floor(this.rng.next() * pool.length))]!;
    return this.openTopic(t);
  }
  private followUp(topic: string | undefined): TutorText | undefined {
    const t = topic ? this.topics.get(topic) : undefined;
    if (!t || (this.asked.get(t.id) ?? 0) >= CHAT.topicAsks) return undefined;
    const l = this.pick(t.ask);
    if (l) this.asked.set(t.id, (this.asked.get(t.id) ?? 0) + 1);
    return l;
  }

  hear(text: string): ChatReply {
    if (this.finished || !text.trim()) return { kind: 'empty' };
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

  private apply(text: string, reading: ChatReading): ChatReply {
    if (this.finished) return { kind: 'empty' };
    const helped = this.rung >= 3;
    this.learnerTurns += 1;
    if (helped) this.helped += 1;
    else this.said += 1;
    this.transcript.push({ speaker: 'learner', line: { text: text.trim().slice(0, CHAT.maxLineChars), gloss: {} }, ...(helped ? { helped: true } : {}) });
    this.rung = 0;
    this.lastTry = undefined;
    const turn = this.respond(reading, text);
    this.last = turn;
    if (turn.ended) this.finished = true;
    this.transcript.push(...turn.lines.map((l) => ({ speaker: 'partner' as const, line: l, source: 'prepared' as const })));
    return { kind: 'said', turn };
  }

  private respond(r: ChatReading, raw: string): PartnerTurn {
    const slots = () => ({ ...(this.name ? { name: this.name } : {}), ...(this.place ? { place: this.place } : {}) });
    const done = (kind: ChatKind, lines: (TutorText | undefined)[], extra: Partial<PartnerTurn> = {}): PartnerTurn => {
      const out = lines.filter((l): l is TutorText => !!l).slice(0, CHAT.maxPartnerLines);
      return { lines: out, kind, ...(this.current ? { topic: this.current } : {}), ended: false, source: 'prepared', ...extra };
    };
    const hadName = !r.name || r.name === this.name;
    const hadPlace = !r.place || r.place === this.place;
    if (r.name) this.name = r.name;
    if (r.place) this.place = r.place;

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

    if (topic && r.mood === 'dislike') this.disliked.add(topic.id);
    if (topic && r.mood === 'like') if (!this.liked.has(topic.id)) this.liked.set(topic.id, false);

    if (r.asks.length) {
      // a question about the partner: its fact sheet
      const key = r.asks.find((k) => !this.aboutAnswered.has(k));
      if (key) {
        this.aboutAnswered.add(key);
        const l = this.data.about[key].say;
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
    } else if (r.feel && r.mood === 'mention') {
      first = this.general(r.feel === 'good' ? 'feelGood' : 'feelBad', slots());
      kind = 'feel';
    } else if (topic) {
      const pool = topic.react[r.mood];
      first = this.pick(pool, slots()) ?? this.pick(topic.react.mention, slots()) ?? this.general('ack', slots());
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
    } else if (r.dunno) {
      first = this.general('dunno', slots());
      kind = 'deflect';
      unclear = true;
    } else if (r.yes || r.no) {
      first = this.general(r.yes ? 'yes' : 'no', slots());
      kind = 'yesno';
    } else if (r.question) {
      first = this.general('deflect', slots());
      kind = 'deflect';
      unclear = true;
    } else {
      // not understood: say so in simple words (quoting a very short line), never pretend
      const tiny = clean(raw, 20);
      const quoted = Array.from(tiny).length <= 14 && !/\s.*\s.*\s/.test(tiny) ? this.general('echo', { ...slots(), word: tiny }) : undefined;
      first = quoted ?? this.general('unclear', slots());
      kind = 'unclear';
      unclear = true;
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
      second = recall ?? this.followUp(this.current) ?? this.newTopic();
      if (!second && !recall) {
        // out of fresh material: end kindly
        return done('close', [first, this.general('close', slots())], { ended: true });
      }
      lines.push(second);
    } else if (!unclear && skipFollow && !second && !endsWithQuestion(first)) {
      lines.push(this.followUp(this.current) ?? this.newTopic());
    } else if (unclear && !endsWithQuestion(first)) {
      lines.push(this.newTopic());
    }
    const real = lines.filter((l): l is TutorText => !!l);
    if (!real.length || (!endsWithQuestion(real[real.length - 1]))) {
      const last = this.newTopic() ?? this.followUp(this.current);
      if (last) real.push(last);
      else return done('close', [...real.slice(0, 1), this.general('close', slots())], { ended: true });
    }
    // two lines at most: a statement and a question
    const out = real.length > CHAT.maxPartnerLines ? [real[0]!, real[real.length - 1]!] : real;
    return done(kind, out, { ...(unclear ? { unclear: true } : {}) });
  }

  private meaningLine(id: string, slots: { name?: string; place?: string }, take = false): TutorText | undefined {
    const m = this.data.meanings.find((x) => x.id === id);
    if (!m) return undefined;
    if (!take) return m.react.some((l) => !this.used.has(l.id) && this.fits(l, slots)) ? ({ text: '', gloss: {} } as TutorText) : undefined;
    return this.pick(m.react, slots);
  }

  /** Every `recallEvery`-th turn: remember a like from earlier in this chat (once per topic). */
  private recallTurn(now: string | undefined): TutorText | undefined {
    if (this.learnerTurns % CHAT.recallEvery !== 0) return undefined;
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
