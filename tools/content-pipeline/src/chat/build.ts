// `node src/chat/build.ts <pack>`: builds packages/packs/<pack>/content/chat/chat.json (LANGUAGE_PACK_SPEC §3.20, ADR-0098)
// from the authored source chat-src/<pack>.chat.txt. One entry per line: `@scope field: target // en // de // zh`.
//   @persona <guide id> | <name>    @role: en // de // zh            @first <topic id>
//   @cue <key>: a | b | c           (phrase list)      @cue name: <regex>   @cue place: <regex>   (one pattern per line)
//   @about <key> ask: a | b | c     @about <key> say: target // en // de // zh
//   @general <key>: target // en // de // zh
//   @meaning <id> example: a | b | c     @meaning <id> react: target // en // de // zh      (a general meaning, any topic)
//   @topic <id> title: target // en // de // zh      @topic <id> words: a | b       @topic <id> <open|ask|mine|recall|try>: …
//   @care <id> cue: a | b            @care <id> line: target // en // de // zh      (sad or dangerous news: loss, illness, accident, breakup, fear, danger)
//   @rewrite a => b | c => d         (everyday spellings read as another form before matching)
//   @topic <id> about: w1 | w2 :: target // en // de // zh      (a follow-up that fits a sub-subject, asked first when the learner used one of the words)
//   @topic <id> react.<like|dislike|mention|plan|past>: …
// Lines keep the `audio` of an earlier build when their text is unchanged (assemble.ts attaches clips after `pnpm audio:render`).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { packDir } from '../lib/paths.ts';

const pack = process.argv[2] ?? '';
const src = resolve(import.meta.dirname, '../../chat-src', `${pack}.chat.txt`);
if (!existsSync(src)) {
  console.log(`${pack}: no chat source`);
  process.exit(0);
}
const out = resolve(packDir(pack), 'content/chat/chat.json');
// chat.json is edited by hand since 22 Dec 2026: the source file only starts a new pack
if (existsSync(out)) {
  console.error(`${out} exists and is the source of truth (edited by hand). This tool only creates a first version for a new pack.`);
  process.exit(1);
}
const old: Record<string, { text: string; audio?: unknown }> = {};
if (existsSync(out)) {
  const walk = (o: unknown): void => {
    if (Array.isArray(o)) o.forEach(walk);
    else if (o && typeof o === 'object') {
      const r = o as { id?: string; text?: string; audio?: unknown };
      if (r.id && r.text) old[r.id] = { text: r.text, audio: r.audio };
      Object.values(o).forEach(walk);
    }
  };
  walk(JSON.parse(readFileSync(out, 'utf8')));
}
const SUPPORT = ['en', 'de', 'zh'];
const counters = new Map<string, number>();
const line = (scope: string, field: string, body: string, ln: number) => {
  const parts = body.split(' // ').map((s) => s.trim());
  if (parts.length !== 1 + SUPPORT.length || parts.some((p) => !p)) throw new Error(`${pack}.chat.txt:${ln}: need target // ${SUPPORT.join(' // ')}`);
  const key = `${scope}.${field}`;
  const n = (counters.get(key) ?? 0) + 1;
  counters.set(key, n);
  const id = `${pack}.chat.${key}.${n}`;
  const prev = old[id];
  return { id, text: parts[0]!, gloss: Object.fromEntries(SUPPORT.map((l, i) => [l, parts[i + 1]!])), ...(prev && prev.text === parts[0] && prev.audio ? { audio: prev.audio } : {}) };
};
const list = (s: string) => s.split('|').map((x) => x.trim()).filter(Boolean);

// biome-ignore lint: loose builder
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const doc: any = { version: 1, persona: { id: '', name: '', role: {} }, firstTopic: '', cues: { name: [], place: [] }, about: {}, general: {}, topics: [], meanings: [], care: [], rewrites: [], review: 'unreviewed', provenance: { stage: 'chat@1', generator: 'claude-code', generatedOn: '2026-12-22' } };
const topic = (id: string) => {
  let t = doc.topics.find((x: { id: string }) => x.id === id);
  if (!t) doc.topics.push((t = { id, title: {}, words: [], open: [], ask: [], react: { like: [], dislike: [], mention: [], plan: [], past: [] }, mine: [], recall: [], tries: [] }));
  return t;
};
const care = (id: string) => {
  let t = doc.care.find((x: { id: string }) => x.id === id);
  if (!t) doc.care.push((t = { id, cues: [], lines: [] }));
  return t;
};
const meaning = (id: string) => {
  let t = doc.meanings.find((x: { id: string }) => x.id === id);
  if (!t) doc.meanings.push((t = { id, examples: [], react: [] }));
  return t;
};
readFileSync(src, 'utf8')
  .split('\n')
  .forEach((raw, i) => {
    const l = raw.trim();
    if (!l || l.startsWith('#')) return;
    const ln = i + 1;
    let m: RegExpMatchArray | null;
    if ((m = l.match(/^@persona\s+(\S+)\s*\|\s*(.+)$/))) {
      doc.persona.id = m[1];
      doc.persona.name = m[2]!.trim();
    } else if ((m = l.match(/^@role:\s*(.+)$/))) {
      const p = m[1]!.split(' // ').map((s) => s.trim());
      SUPPORT.forEach((s, k) => (doc.persona.role[s] = p[k]));
    } else if ((m = l.match(/^@first\s+(\S+)$/))) doc.firstTopic = m[1];
    else if ((m = l.match(/^@care\s+(\w+)\s+cue:\s*(.+)$/))) care(m[1]!).cues.push(...list(m[2]!));
    else if ((m = l.match(/^@care\s+(\w+)\s+line:\s*(.+)$/))) care(m[1]!).lines.push(line(`care.${m[1]}`, 'line', m[2]!, ln));
    else if ((m = l.match(/^@rewrite\s+(.+)$/))) for (const pair of list(m[1]!)) doc.rewrites.push(pair.split('=>').map((x) => x.trim()));
    else if ((m = l.match(/^@cue\s+(name|place):\s*(.+)$/))) doc.cues[m[1]!].push({ re: m[2]!.trim() });
    else if ((m = l.match(/^@cue\s+(\w+):\s*(.+)$/))) doc.cues[m[1]!] = [...(doc.cues[m[1]!] ?? []), ...list(m[2]!)];
    else if ((m = l.match(/^@about\s+(\w+)\s+ask:\s*(.+)$/))) (doc.about[m[1]!] ??= { ask: [] }).ask.push(...list(m[2]!));
    else if ((m = l.match(/^@about\s+(\w+)\s+say:\s*(.+)$/))) (doc.about[m[1]!] ??= { ask: [] }).say = line(`about.${m[1]}`, 'say', m[2]!, ln);
    else if ((m = l.match(/^@general\s+(\w+):\s*(.+)$/))) (doc.general[m[1]!] ??= []).push(line('general', m[1]!, m[2]!, ln));
    else if ((m = l.match(/^@meaning\s+([\w-]+)\s+example:\s*(.+)$/))) meaning(m[1]!).examples.push(...list(m[2]!));
    else if ((m = l.match(/^@meaning\s+([\w-]+)\s+react:\s*(.+)$/))) meaning(m[1]!).react.push(line(`meaning.${m[1]}`, 'react', m[2]!, ln));
    else if ((m = l.match(/^@topic\s+([\w-]+)\s+title:\s*(.+)$/))) topic(m[1]!).title = line(m[1]!, 'title', m[2]!, ln).gloss;
    else if ((m = l.match(/^@topic\s+([\w-]+)\s+words:\s*(.+)$/))) topic(m[1]!).words.push(...list(m[2]!));
    else if ((m = l.match(/^@topic\s+([\w-]+)\s+about:\s*(.+?)\s*::\s*(.+)$/))) (topic(m[1]!).about ??= []).push({ words: list(m[2]!), line: line(m[1]!, 'about', m[3]!, ln) });
    else if ((m = l.match(/^@topic\s+([\w-]+)\s+react\.(\w+):\s*(.+)$/))) topic(m[1]!).react[m[2]!].push(line(m[1]!, `react.${m[2]}`, m[3]!, ln));
    else if ((m = l.match(/^@topic\s+([\w-]+)\s+(open|ask|mine|recall|try):\s*(.+)$/))) topic(m[1]!)[m[2] === 'try' ? 'tries' : m[2]!].push(line(m[1]!, m[2]!, m[3]!, ln));
    else throw new Error(`${pack}.chat.txt:${ln}: cannot read "${l.slice(0, 50)}"`);
  });
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(doc, null, 1) + '\n');
const n = (o: unknown): number => (Array.isArray(o) ? o.reduce((a: number, x) => a + n(x), 0) : o && typeof o === 'object' ? ((o as { id?: string; text?: string }).id && (o as { text?: string }).text ? 1 : Object.values(o).reduce((a: number, x) => a + n(x), 0)) : 0);
console.log(`${pack}: ${doc.topics.length} topics, ${doc.meanings.length} meanings, ${n(doc)} lines -> ${out}`);
