// ADR-0102: the validator of a language's thread files (`pnpm chat:check <lang>`, and a fast form in the normal test run).
// Everything the writers must keep, in one readable report: schema-level shape, no dead ends, every thread reachable, no duplicate
// or near-duplicate partner lines, length per level, glosses, register, sensitive topics, no changing real-world facts, and the
// KEY check: every example learner line lands on its own meaning in its own step and every opener example on its own thread against
// all the others (the confusion list). Pure (no file access): the caller passes the files. Deterministic.
import { seededRng } from '../util/rng';
import { ChatEngine } from './ChatEngine';
import type { ChatLine, PackChat } from './chatTypes';
import { NO_SPACE_SCRIPT, dice, prepare } from './textTools';
import { ThreadLibrary, buildThreadIndex, type RawThreadFile, type Thread, type ThreadFile, type ThreadLevel } from './threads';
import type { TutorPackText } from './types';

/** Longest partner line per level: words (scripts with spaces) and characters (without). */
export const THREAD_LIMITS: Record<ThreadLevel, { words: number; chars: number }> = { A1: { words: 12, chars: 26 }, A2: { words: 17, chars: 36 }, B1: { words: 24, chars: 50 } };
export const THREAD_FILE_MAX_BYTES = 60_000;

export interface Confusion {
  where: string;
  line: string;
  wanted: string;
  got: string;
  confidence?: number;
}
export interface ThreadCheckReport {
  errors: string[];
  warnings: string[];
  confusions: Confusion[];
  stats: { files: number; threads: number; steps: number; lines: number; examples: number; openerExamples: number; bytes: Record<string, number>; /** examples the safety classifier alone (no hand rule) would read as sad or dangerous if said cold, outside their step: a runtime step that matches its own example skips the classifier, so this is information, not an error */ classifierFlagged: string[] };
}

interface PLine {
  line: ChatLine;
  kind: 'say' | 'again' | 'other' | 'back' | 'react' | 'open' | 'recall';
  thread: Thread;
}

const Q = /[?？]/g;
const ENDQ = /[?？]\s*$/;
const SLOT = /\{(\w+)\}/g;

function linesOf(t: Thread): PLine[] {
  const out: PLine[] = [];
  const seen = new Set<string>();
  const add = (ls: readonly ChatLine[], kind: PLine['kind']) =>
    ls.forEach((line) => {
      if (seen.has(line.id)) return;
      seen.add(line.id);
      out.push({ line, kind, thread: t });
    });
  add(t.opener.react, 'open');
  add(t.start, 'open');
  for (const s of t.steps.values()) {
    add(s.say, 'say');
    add(s.again, 'again');
    add(s.other, 'other');
    add(s.back, 'back');
    for (const e of s.expects) add(e.react, 'react');
  }
  add(t.recall.map((r) => r.line), 'recall');
  return out;
}

export async function checkThreads(input: { lang: string; data: PackChat; pack: TutorPackText; support: readonly string[]; files: { file: string; raw: RawThreadFile; bytes: number }[]; fast?: boolean }): Promise<ThreadCheckReport> {
  const { lang, data, pack, support, files } = input;
  const errors: string[] = [];
  const warnings: string[] = [];
  const confusions: Confusion[] = [];
  const err = (m: string) => errors.push(m);
  const warn = (m: string) => warnings.push(m);

  const index = buildThreadIndex(lang, support, files);
  const raws = new Map(files.map((f) => [f.file, f.raw]));
  const lib = new ThreadLibrary(index, async (f) => raws.get(f), 999);
  await lib.loadMany(files.map((f) => f.file));
  const loaded: ThreadFile[] = files.map((f) => lib.file(f.file)).filter((f): f is ThreadFile => !!f);
  const threads = loaded.flatMap((f) => f.threads);
  const engine = new ChatEngine(data, pack, seededRng(1));
  engine.attachThreads(lib);
  const rules = data.threadRules;

  // ---- files and ids
  const stats = { files: files.length, threads: threads.length, steps: 0, lines: 0, examples: 0, openerExamples: 0, bytes: {} as Record<string, number>, classifierFlagged: [] as string[] };
  for (const f of files) {
    stats.bytes[f.file] = f.bytes;
    if (f.bytes > THREAD_FILE_MAX_BYTES) err(`${f.file}: ${f.bytes} bytes, more than ${THREAD_FILE_MAX_BYTES} (split the file: topic files stay small)`);
    if (f.raw.review !== 'unreviewed' && f.raw.review !== 'approved') err(`${f.file}: review must be "unreviewed" until a person approves`);
  }
  const seenId = new Set<string>();
  for (const t of threads) {
    if (seenId.has(t.id)) err(`${t.id}: thread id used twice`);
    seenId.add(t.id);
  }

  // ---- graph: dead ends, reachability, length
  for (const t of threads) {
    const where = `${t.id}`;
    stats.steps += t.steps.size;
    if (!t.steps.has(t.first)) err(`${where}: first step "${t.first}" does not exist`);
    if (!t.steps.has(t.opener.next)) err(`${where}: opener.next "${t.opener.next}" does not exist`);
    const file = loaded.find((f) => f.threads.includes(t))!;
    const edges = new Map<string, string[]>();
    for (const s of t.steps.values()) {
      const to: string[] = [];
      let ends = false;
      for (const e of s.expects) {
        if (!e.answer && !e.examples.length) err(`${where}/${s.id}/${e.id}: no examples and not a yes/no answer (it can never be reached)`);
        if (e.next === '@end') ends = true;
        else if (e.next.startsWith('@thread:')) {
          const id = e.next.slice(8);
          if (!file.threads.some((x) => x.id === id)) err(`${where}/${s.id}/${e.id}: link to "${id}", which is not in the same file`);
          ends = true;
        } else if (!t.steps.has(e.next)) err(`${where}/${s.id}/${e.id}: next step "${e.next}" does not exist`);
        else to.push(e.next);
      }
      edges.set(s.id, ends ? [...to, '@end'] : to);
      if (s.other.length < 2) err(`${where}/${s.id}: fewer than 2 "anything else" lines (give the step or the thread \`other\` lines)`);
      const answers = s.expects.filter((e) => e.answer).map((e) => e.answer);
      if (answers.length === 1) warn(`${where}/${s.id}: only a "${answers[0]}" answer is expected; the other falls to "anything else"`);
      if (!s.back.length && s.say.some((l) => /\?|？/.test(l.text))) {
        /* back is optional */
      }
    }
    // reachable from the thread's start
    const reach = new Set<string>();
    const walk = (id: string) => {
      if (reach.has(id) || id === '@end') return;
      reach.add(id);
      for (const n of edges.get(id) ?? []) walk(n);
    };
    walk(t.first);
    walk(t.opener.next);
    for (const s of t.steps.keys()) if (!reach.has(s)) err(`${where}: step "${s}" can never be reached`);
    // every step can reach an end (no loop without a way out)
    const canEnd = new Map<string, boolean>();
    const ends = (id: string, seen: Set<string>): boolean => {
      if (canEnd.has(id)) return canEnd.get(id)!;
      if (seen.has(id)) return false;
      seen.add(id);
      const r = (edges.get(id) ?? []).some((n) => n === '@end' || ends(n, seen));
      canEnd.set(id, r);
      return r;
    };
    for (const s of t.steps.keys()) if (!ends(s, new Set())) err(`${where}: step "${s}" has no way to an end (dead end)`);
    // exchanges on the longest path
    const longest = (id: string, seen: Set<string>): number => {
      if (id === '@end') return 0;
      if (seen.has(id)) return 0;
      const next = new Set(seen).add(id);
      return 1 + Math.max(0, ...(edges.get(id) ?? []).map((n) => longest(n, next)));
    };
    // the learner's opening statement is the first exchange
    const len = 1 + Math.max(longest(t.first, new Set()), longest(t.opener.next, new Set()));
    if (len < 3) warn(`${where}: only ${len} exchanges on the longest path (3 to 6 wanted)`);
    if (len > 6) warn(`${where}: ${len} exchanges on the longest path (3 to 6 wanted)`);
    if (t.opener.examples.length < 5) err(`${where}: fewer than 5 opener examples`);
    // facts used by recall exist
    const facts = new Set([...t.steps.values()].flatMap((s) => s.expects.flatMap((e) => e.facts)));
    for (const r of t.recall) if (!facts.has(r.fact)) err(`${where}: recall fact "${r.fact}" is never learned in the thread`);
  }

  // ---- partner lines
  const all = threads.flatMap(linesOf);
  stats.lines = all.length;
  for (const { line: l, kind, thread: t } of all) {
    const where = l.id;
    for (const s of support) if (!l.gloss[s]?.trim()) err(`${where}: no ${s} gloss`);
    const slots = new Set([...l.text.matchAll(SLOT)].map((m) => m[1]!));
    if ([...slots].some((s) => !['name', 'place', 'word'].includes(s))) err(`${where}: slot {${[...slots].join(',')}} is not allowed`);
    if (slots.has('word') && kind !== 'other') err(`${where}: {word} is only for "other" lines`);
    for (const s of support) {
      const g = new Set([...(l.gloss[s] ?? '').matchAll(SLOT)].map((m) => m[1]!));
      if ([...slots].sort().join() !== [...g].sort().join()) err(`${where}: ${s} gloss slots differ`);
    }
    const q = (l.text.match(Q) ?? []).length;
    if (q > 1) err(`${where}: more than one question in one line ("${l.text}")`);
    if ((kind === 'say' || kind === 'again' || kind === 'recall') && !ENDQ.test(l.text)) err(`${where}: a ${kind} line must end in a question ("${l.text}")`);
    if ((kind === 'react' || kind === 'open' || kind === 'other') && q) err(`${where}: a ${kind} line must not ask (the next question follows it): "${l.text}"`);
    // length per level
    const lim = THREAD_LIMITS[t.level];
    const chars = NO_SPACE_SCRIPT.test(l.text);
    const n = chars ? Array.from(l.text.replace(/[\s。、？！?!，,.「」«»“”]/g, '')).length : l.text.split(/\s+/).filter(Boolean).length;
    if (n > (chars ? lim.chars : lim.words)) err(`${where}: ${n} ${chars ? 'characters' : 'words'}, more than ${chars ? lim.chars : lim.words} for ${t.level}: "${l.text}"`);
    // register and facts
    for (const f of rules?.forbid ?? []) if (new RegExp(f, 'iu').test(l.text)) err(`${where}: breaks the guide's register (/${f}/): "${l.text}"`);
    for (const f of rules?.facts ?? []) if (new RegExp(f, 'iu').test(l.text)) err(`${where}: states a changing real-world fact (/${f}/): "${l.text}"`);
    if (/[€$£¥]|\d\s?(?:[:h]\d|%|€|円)/u.test(l.text)) err(`${where}: price, time or similar number: "${l.text}"`);
    else if (/\d/.test(l.text)) warn(`${where}: contains a number; make sure it is a lasting fact: "${l.text}"`);
    if (rules?.requireEnd.length) {
      const ok = rules.requireEnd.map((x) => new RegExp(x, 'u'));
      const exempt = (rules.allowEnd ?? []).map((x) => new RegExp(x, 'u'));
      const l2 = l.text.replace(/\{word\}/g, 'X');
      for (const sent of l2.split(/(?<=[。？！?!])/u).map((x) => x.trim()).filter(Boolean)) {
        const body = sent.replace(/[」』）)”"]+$/u, '');
        if (!ok.some((r) => r.test(body)) && !exempt.some((r) => r.test(body))) err(`${where}: sentence not in the guide's register: "${sent}"`);
      }
    }
    if (rules?.formula.length && (kind === 'react' || kind === 'open')) for (const f of rules.formula) if (new RegExp(`^\\s*${f}`, 'iu').test(l.text)) warn(`${where}: formula opening (/${f}/): "${l.text}"`);
    // sensitive wording in partner lines
    const care = engine.readRulesOnly(l.text.replace(/\{\w+\}/g, 'X')).care;
    if (care) warn(`${where}: the partner line touches a sensitive topic (${care}); keep it to care: "${l.text}"`);
  }
  // opening repetition
  {
    const heads = new Map<string, number>();
    const react = all.filter((x) => x.kind === 'react' || x.kind === 'open');
    for (const { line } of react) {
      const p = prepare(line.text, pack);
      const h = p.chars ? p.dense.slice(0, 4) : p.tokens.slice(0, 2).join(' ');
      heads.set(h, (heads.get(h) ?? 0) + 1);
    }
    for (const [h, c] of heads) if (c > Math.max(4, Math.ceil(react.length * 0.12))) warn(`reactions start "${h}" ${c} times of ${react.length}: vary the openings`);
  }
  // duplicates and near duplicates (the whole language)
  {
    const preps = all.map((x) => ({ x, p: prepare(x.line.text.replace(/\{\w+\}/g, ''), pack) }));
    const seen = new Map<string, PLine>();
    for (const { x, p } of preps) {
      const prev = seen.get(p.folded);
      if (prev && !(prev.kind === 'other' && x.kind === 'other')) err(`${x.line.id}: same text as ${prev.line.id}`);
      else seen.set(p.folded, x);
    }
    if (!input.fast) {
      for (let i = 0; i < preps.length; i++)
        for (let j = i + 1; j < preps.length; j++) {
          const a = preps[i]!;
          const b = preps[j]!;
          if (a.p.folded === b.p.folded || (a.x.kind === 'other' && b.x.kind === 'other')) continue;
          const d = dice(a.p.grams, b.p.grams);
          if (d >= 0.9) err(`${a.x.line.id} and ${b.x.line.id}: near-duplicate partner lines (${d.toFixed(2)}): "${a.x.line.text}" / "${b.x.line.text}"`);
          else if (d >= 0.8 && a.x.kind === b.x.kind) warn(`${a.x.line.id} and ${b.x.line.id}: very similar (${d.toFixed(2)}): "${a.x.line.text}" / "${b.x.line.text}"`);
        }
    }
  }

  // ---- ADR-0102 round 2: what each step takes, and that a plain answer of that kind is always taken (never "not understood")
  const tk = data.takes;
  for (const t of threads) {
    for (const s of t.steps.values()) {
      const where = `${t.id}/${s.id}`;
      if (!s.takes.length) {
        err(`${where}: no \`takes\` (what kind of answer the question takes: thing, person, place, time, amount, reason, feeling, yesno, any)`);
        continue;
      }
      if (!tk) {
        err(`${where}: the pack has no \`takes\` data (words, taken lines and samples per kind)`);
        continue;
      }
      if (!s.back.length && s.say.some((l) => /\?|？/.test(l.text))) err(`${where}: no \`back\` line (the partner's own answer to "and you?"; the question is asked again after it)`);
      for (const b of s.back) if (ENDQ.test(b.text)) warn(`${b.id}: a back line is the partner's own answer, a statement (the step question follows by itself)`);
      for (const kind of s.takes) {
        const pool = s.taken.length ? s.taken : tk.taken[kind] ?? [];
        if (pool.length < 3) err(`${where}: kind "${kind}" has fewer than 3 \`taken\` lines (in the pack data or in the step)`);
        const base = tk.samples[kind] ?? [];
        if (base.length < 8) err(`${where}: the pack has fewer than 8 sample answers for kind "${kind}"`);
        const frames = tk.frames?.length ? tk.frames : ['{}'];
        let bad = 0;
        let n = 0;
        for (const b of base)
          for (const f of frames) {
            const ex = f.replace('{}', b);
            n++;
            const raw = engine.normalise(ex);
            const r = engine.readRulesOnly(raw);
            const ok = !!engine.stepMatch(s, raw, r) || (!r.care && !r.asks.length && !r.back && !r.question && engine.plausibleKind(s, raw, r) !== undefined);
            if (!ok) {
              bad++;
              if (bad <= 3) err(`${where}: a plain ${kind} answer would end in "not understood": "${ex}"`);
            }
          }
        stats.examples += n;
        if (bad > 3) err(`${where}: ${bad} of ${n} plain ${kind} answers would end in "not understood"`);
      }
    }
    // the tense an opener takes: no example of another tense
    if (t.when !== 'any')
      for (const ex of t.opener.examples) {
        const w = engine.tenseOf(ex);
        if (w !== t.when) warn(`${t.id}/opener: example "${ex}" reads as ${w}, the thread says when=${t.when}`);
      }
  }

  // ---- THE KEY CHECK: every example lands on its own meaning
  const yes = data.cues.yes.filter((c) => c.length <= 8).slice(0, 3);
  const no = data.cues.no.filter((c) => c.length <= 8).slice(0, 3);
  for (const t of threads) {
    for (const s of t.steps.values()) {
      for (const e of s.expects) {
        for (const ex of e.examples) {
          stats.examples++;
          const where = `${t.id}/${s.id}/${e.id}`;
          const raw = engine.normalise(ex);
          // the hand rules decide here; the classifier never reads a line that matches its own step (it is listed in stats.classifierFlagged)
          const r = engine.readRulesOnly(raw);
          if (r.care) {
            (r.care === 'upset' ? warn : err)(`${where}: example "${ex}" is read as ${r.care}: sad or dangerous wording goes to care, not to a thread`);
            continue;
          }
          if (engine.read(raw).care) stats.classifierFlagged.push(`${where}: ${ex}`);
          const m = engine.stepMatch(s, raw, r);
          if (!m) confusions.push({ where, line: ex, wanted: e.id, got: '(nothing: it would get the "anything else" line)' });
          else if (m.expect.id !== e.id) confusions.push({ where, line: ex, wanted: e.id, got: m.expect.id, confidence: m.confidence });
        }
      }
      const yesE = s.expects.find((e) => e.answer === 'yes');
      const noE = s.expects.find((e) => e.answer === 'no');
      for (const [list, want] of [[yes, yesE], [no, noE]] as const)
        if (want)
          for (const c of list) {
            const raw = engine.normalise(c);
            const m = engine.stepMatch(s, raw, engine.read(raw));
            if (m?.expect.id !== want.id) confusions.push({ where: `${t.id}/${s.id}/${want.id}`, line: c, wanted: want.id, got: m?.expect.id ?? '(nothing)' });
          }
    }
    for (const ex of t.opener.examples) {
      stats.openerExamples++;
      const where = `${t.id}/opener`;
      const raw = engine.normalise(ex);
      const r = engine.readRulesOnly(raw);
      if (r.care) {
        (r.care === 'upset' ? warn : err)(`${where}: example "${ex}" is read as ${r.care}: sad or dangerous wording goes to care, not to a thread`);
        continue;
      }
      if (engine.read(raw).care) stats.classifierFlagged.push(`${where}: ${ex}`);
      if (r.asks.length || r.back || r.name || r.place) {
        err(`${where}: example "${ex}" would be taken for a question to the guide, a name or a place (${[...r.asks, r.back ? 'back' : '', r.name ? 'name' : '', r.place ? 'place' : ''].filter(Boolean).join(',')}), not for this thread`);
        continue;
      }
      const m = engine.openerMatch(raw, { all: true });
      if (!m || m.id !== t.id || m.verdict !== 'match') confusions.push({ where, line: ex, wanted: t.id, got: m ? `${m.id} (${m.verdict})` : '(nothing)', ...(m ? { confidence: m.confidence } : {}) });
    }
  }
  for (const c of confusions) err(`CONFUSION ${c.where}: "${c.line}" should be ${c.wanted}, is ${c.got}${c.confidence !== undefined ? ` (${c.confidence})` : ''}`);
  return { errors, warnings, confusions, stats };
}
