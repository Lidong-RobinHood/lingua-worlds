// ADR-0102 conversation threads: small prepared conversations (3 to 6 exchanges) inside a topic. Inside a thread the partner
// knows what it just asked, so the learner's short answers ("sí, mucho", "avec mes amis", "きのう") are read against the step's
// expected meanings, not against everything. Authored as compact files (`content/threads/<file>.json`, lines are
// `[text, en, de, zh]`), hosted on the app's own site, fetched when a topic comes near and held in memory only.
// Pure: no browser API, no language literal; every word the partner says is a line of a thread file.
import type { ChatLine } from './chatTypes';
import type { Prepared } from './textTools';

export type ThreadLevel = 'A1' | 'A2' | 'B1';
export const THREAD_LEVELS: readonly ThreadLevel[] = ['A1', 'A2', 'B1'];
export const levelRank = (l: ThreadLevel): number => THREAD_LEVELS.indexOf(l);

/** A line as authored: `[text, gloss in the 1st support language, 2nd, 3rd]` (order = the pack's support languages). */
export type RawLine = readonly string[];

export interface RawExpect {
  id: string;
  /** a yes / no answer (a short reply that leads with a yes- or no-word) */
  answer?: 'yes' | 'no';
  /** example learner wordings (target language; typical mistakes, missing accents, spoken short forms, kana and kanji) */
  examples?: string[];
  /** optional word groups: a free wording holding one alternative of every group is taken for this meaning */
  keys?: string[][];
  /** the reaction (no question: the next step's question follows it) */
  react: RawLine[];
  /** a step id, `@end` (the thread is over) or `@thread:<id>` (a neighbouring thread of the same file) */
  next: string;
  /** facts the thread learns (remembered in the chat, picked up later by a thread's `recall`) */
  facts?: string[];
}
export interface RawStep {
  id: string;
  /** the partner's question at this step (every line ends in a question) */
  say: RawLine[];
  expects: RawExpect[];
  /** the learner's line is none of the expected: neutral, never pretends to have understood; may quote the learner's word with `{word}`.
   *  Optional: the thread's own `other` lines are used when a step has none. */
  other?: RawLine[];
  /** the same question again, simpler or in other words (ends in a question) */
  again: RawLine[];
  /** what kind of answer the question takes: thing | person | place | time | amount | reason | feeling | yesno | any (a plausible answer of that kind is taken even when no listed meaning matches) */
  takes?: string[];
  /** where a plain taken answer goes on: a step id, `@end` or `@thread:<id>` (default: the first expected meaning's next) */
  then?: string;
  /** own "taken" reactions (default: the pack's lines for the kind) */
  taken?: RawLine[];
  /** "and you?": the partner's own answer; ends with a question that carries the thread on; the step stays */
  back?: RawLine[];
}
export interface RawThread {
  id: string;
  level: ThreadLevel;
  /** [target-language title, ...glosses]: shown in reports only */
  title: RawLine;
  /** the learner starts the thread with a statement */
  opener: { examples: string[]; keys?: string[][]; react: RawLine[]; /** when the learner's line is negated ("I do not cook much"); default: the pack's neutral line */ reactNeg?: RawLine[]; /** where a negated opening goes on (default: no thread, a new subject) */ negNext?: string; next: string };
  /** the tense of the opening statement: past | plan | habit | any (default). A thread never starts from a line of another tense. */
  when?: 'past' | 'plan' | 'habit' | 'any';
  first: string;
  /** only a thread with `start` can be begun by the partner: one statement of its own (no question) said before the first step's question */
  start?: RawLine[];
  /** "anything else" lines for every step of the thread that has no `other` of its own (at least 3) */
  other?: RawLine[];
  steps: RawStep[];
  /** later in the chat: `[fact, line]` (the line ends in a question and is said once, when the fact is known) */
  recall?: [string, ...RawLine][];
}
export interface RawThreadFile {
  version: 1;
  topic: string;
  /** unreviewed until a person approves */
  review: 'unreviewed' | 'approved';
  threads: RawThread[];
}

export interface Expect {
  id: string;
  answer?: 'yes' | 'no';
  examples: string[];
  keys?: string[][];
  react: ChatLine[];
  next: string;
  facts: string[];
}
export interface Step {
  id: string;
  say: ChatLine[];
  expects: Expect[];
  other: ChatLine[];
  again: ChatLine[];
  back: ChatLine[];
  takes: string[];
  then: string;
  taken: ChatLine[];
}
export interface Thread {
  id: string;
  file: string;
  topic: string;
  level: ThreadLevel;
  title: Record<string, string>;
  opener: { examples: string[]; keys?: string[][]; react: ChatLine[]; reactNeg: ChatLine[]; negNext?: string; next: string };
  when: 'past' | 'plan' | 'habit' | 'any';
  first: string;
  start: ChatLine[];
  steps: Map<string, Step>;
  recall: { fact: string; line: ChatLine }[];
}
export interface ThreadFile {
  file: string;
  topic: string;
  review: string;
  threads: Thread[];
}

export function expandLine(raw: RawLine, id: string, support: readonly string[]): ChatLine {
  const gloss: Record<string, string> = {};
  support.forEach((s, i) => {
    gloss[s] = raw[i + 1] ?? '';
  });
  return { id, text: raw[0] ?? '', gloss };
}

export function expandThreadFile(raw: RawThreadFile, file: string, lang: string, support: readonly string[]): ThreadFile {
  const threads: Thread[] = raw.threads.map((t) => {
    const base = `${lang}.chat.${t.id}`;
    const lines = (rs: readonly RawLine[], key: string): ChatLine[] => rs.map((r, i) => expandLine(r, `${base}.${key}.${i + 1}`, support));
    const steps = new Map<string, Step>();
    const threadOther = lines(t.other ?? [], 'other');
    for (const s of t.steps)
      steps.set(s.id, {
        id: s.id,
        say: lines(s.say, `${s.id}.say`),
        other: s.other?.length ? lines(s.other, `${s.id}.other`) : threadOther,
        again: lines(s.again, `${s.id}.again`),
        back: lines(s.back ?? [], `${s.id}.back`),
        takes: s.takes ?? [],
        then: s.then ?? s.expects[0]?.next ?? '@end',
        taken: lines(s.taken ?? [], `${s.id}.taken`),
        expects: s.expects.map((e) => ({
          id: e.id,
          ...(e.answer ? { answer: e.answer } : {}),
          examples: e.examples ?? [],
          ...(e.keys ? { keys: e.keys } : {}),
          react: lines(e.react, `${s.id}.${e.id}`),
          next: e.next,
          facts: e.facts ?? [],
        })),
      });
    const title: Record<string, string> = { [lang]: t.title[0] ?? '' };
    support.forEach((s, i) => (title[s] = t.title[i + 1] ?? ''));
    return {
      id: t.id,
      file,
      topic: raw.topic,
      level: t.level,
      title,
      opener: { examples: t.opener.examples, ...(t.opener.keys ? { keys: t.opener.keys } : {}), react: lines(t.opener.react, 'open'), reactNeg: lines(t.opener.reactNeg ?? [], 'openNeg'), ...(t.opener.negNext ? { negNext: t.opener.negNext } : {}), next: t.opener.next },
      when: t.when ?? 'any',
      first: t.first,
      start: lines(t.start ?? [], 'start'),
      steps,
      recall: (t.recall ?? []).map((r, i) => ({ fact: r[0], line: expandLine(r.slice(1), `${base}.recall.${i + 1}`, support) })),
    };
  });
  return { file, topic: raw.topic, review: raw.review, threads };
}

// ---------------------------------------------------------------- the index (small: openers and the thread list)
export interface ThreadIndexEntry {
  id: string;
  file: string;
  topic: string;
  level: ThreadLevel;
  title: string[];
  examples: string[];
  keys?: string[][];
  when?: 'past' | 'plan' | 'habit';
}
export interface ThreadIndex {
  version: 1;
  lang: string;
  support: string[];
  /** `file` is the name under the language's folder (a content hash is part of it: a file never changes under its name) */
  files: { file: string; topic: string; bytes: number }[];
  threads: ThreadIndexEntry[];
}

export function buildThreadIndex(lang: string, support: readonly string[], files: { file: string; raw: RawThreadFile; bytes: number }[]): ThreadIndex {
  return {
    version: 1,
    lang,
    support: [...support],
    files: files.map((f) => ({ file: f.file, topic: f.raw.topic, bytes: f.bytes })),
    threads: files.flatMap((f) =>
      f.raw.threads.map((t) => ({ id: t.id, file: f.file, topic: f.raw.topic, level: t.level, title: [...t.title], examples: t.opener.examples, ...(t.opener.keys ? { keys: t.opener.keys } : {}), ...(t.when && t.when !== 'any' ? { when: t.when } : {}) })),
    ),
  };
}

// ---------------------------------------------------------------- the library (memory only)
export type ThreadLoader = (file: string) => Promise<RawThreadFile | undefined>;

export class ThreadLibrary {
  private readonly loaded = new Map<string, ThreadFile>();
  private readonly loading = new Map<string, Promise<ThreadFile | undefined>>();
  private readonly byId = new Map<string, ThreadIndexEntry>();
  private readonly order: string[] = [];
  /** shortlist index: content token (or character pair without spaces) → thread ids */
  private inv?: Map<string, Set<string>>;

  constructor(
    readonly index: ThreadIndex,
    private readonly loader: ThreadLoader,
    /** files kept in memory at once (the ones used last) */
    private readonly keep = 6,
  ) {
    for (const t of index.threads) this.byId.set(t.id, t);
  }

  entry(id: string): ThreadIndexEntry | undefined {
    return this.byId.get(id);
  }
  /** Topics that have threads. */
  get topics(): string[] {
    return [...new Set(this.index.threads.map((t) => t.topic))];
  }
  filesOfTopic(topic: string): string[] {
    return this.index.files.filter((f) => f.topic === topic).map((f) => f.file);
  }
  has(file: string): boolean {
    return this.loaded.has(file);
  }
  hasTopic(topic: string): boolean {
    const fs = this.filesOfTopic(topic);
    return fs.length > 0 && fs.every((f) => this.loaded.has(f));
  }
  file(file: string): ThreadFile | undefined {
    const f = this.loaded.get(file);
    if (f) {
      this.order.splice(this.order.indexOf(file), 1);
      this.order.push(file);
    }
    return f;
  }
  /** A thread, when its file is in memory. */
  thread(id: string): Thread | undefined {
    const e = this.byId.get(id);
    return e ? this.file(e.file)?.threads.find((t) => t.id === id) : undefined;
  }
  /** Threads of a topic whose files are in memory. */
  threadsOf(topic: string): Thread[] {
    return this.index.files.filter((f) => f.topic === topic).flatMap((f) => this.file(f.file)?.threads ?? []);
  }

  async load(file: string): Promise<ThreadFile | undefined> {
    const have = this.file(file);
    if (have) return have;
    let p = this.loading.get(file);
    if (!p) {
      p = (async () => {
        try {
          const raw = await this.loader(file);
          if (!raw || raw.version !== 1) return undefined;
          const f = expandThreadFile(raw, file, this.index.lang, this.index.support);
          this.loaded.set(file, f);
          this.order.push(file);
          while (this.order.length > this.keep) this.loaded.delete(this.order.shift()!);
          return f;
        } catch {
          return undefined;
        } finally {
          this.loading.delete(file);
        }
      })();
      this.loading.set(file, p);
    }
    return p;
  }
  async loadMany(files: readonly string[]): Promise<void> {
    await Promise.all(files.map((f) => this.load(f)));
  }

  // ---- shortlist of opener candidates (cheap): threads that share a content token (or a character pair) with the line; a rare word ("mer", "bus") counts more than a common one
  private keysOf(p: Prepared): string[] {
    if (p.chars) return [...p.grams];
    return p.tokens.filter((t) => Array.from(t).length >= 3).map((t) => t.slice(0, 5));
  }
  buildShortlist(prep: (s: string) => Prepared): void {
    const inv = new Map<string, Set<string>>();
    for (const t of this.index.threads)
      for (const ex of t.examples)
        for (const k of this.keysOf(prep(ex))) {
          let s = inv.get(k);
          if (!s) inv.set(k, (s = new Set()));
          s.add(t.id);
        }
    this.inv = inv;
  }
  shortlist(line: Prepared, prep: (s: string) => Prepared, max = 20): ThreadIndexEntry[] {
    if (!this.inv) this.buildShortlist(prep);
    const score = new Map<string, number>();
    const all = this.index.threads.length;
    for (const k of new Set(this.keysOf(line))) {
      const ids = this.inv!.get(k);
      if (!ids) continue;
      const w = Math.log(1 + all / ids.size);
      for (const id of ids) score.set(id, (score.get(id) ?? 0) + w);
    }
    return [...score.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, max)
      .map(([id]) => this.byId.get(id)!);
  }
}

/** Where thread files come from (the app's own site; a folder in tools and tests). Nothing is stored by the caller. */
export interface ThreadSource {
  /** The language's small index; undefined when the language has no threads. */
  index(lang: string): Promise<ThreadIndex | undefined>;
  file(lang: string, file: string): Promise<RawThreadFile | undefined>;
}
/** A library for a language through a source (undefined without an index). */
export async function openThreadLibrary(source: ThreadSource, lang: string, keep = 6): Promise<ThreadLibrary | undefined> {
  const index = await source.index(lang);
  if (!index || !index.threads.length) return undefined;
  return new ThreadLibrary(index, (f) => source.file(lang, f), keep);
}
