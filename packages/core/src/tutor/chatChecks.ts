// ADR-0098: build-time checks of a pack's chat data (pack tests and `check:packs`): complete, grammatical slots, no duplicate
// or unreachable lines, every recognition list recognises what it claims, every question-pool line really ends in a question.
import { ChatEngine } from './ChatEngine';
import type { PackChat } from './chatTypes';
import { ABOUT_KEYS } from './chatTypes';
import type { TutorPackText } from './types';

const SLOT = /\{(\w+)\}/g;
const ALLOWED = new Set(['name', 'place', 'word']);
const QUESTION = /[?？]\s*$/;

export function checkChat(data: PackChat, pack: TutorPackText, support: readonly string[]): string[] {
  const bad: string[] = [];
  const lines: { id: string; text: string; gloss: Record<string, string> }[] = [];
  const pools: Record<string, { id: string; text: string; gloss: Record<string, string> }[]> = {};
  const add = (pool: string, ls: typeof lines) => {
    pools[pool] = [...(pools[pool] ?? []), ...ls];
    lines.push(...ls);
  };
  for (const [k, ls] of Object.entries(data.general)) add(`general.${k}`, ls);
  for (const k of ABOUT_KEYS) add('about', [data.about[k].say]);
  for (const t of data.topics) {
    add('open', t.open);
    add('ask', t.ask);
    add('recall', t.recall);
    add('mine', t.mine);
    for (const [m, ls] of Object.entries(t.react)) add(`react.${m}`, ls);
  }
  for (const m of data.meanings) add('meaning', m.react);
  for (const c of data.care) add(`care.${c.id}`, c.lines);
  for (const t of data.topics) add('about.sub', (t.about ?? []).map((a) => a.line));

  // glosses, slots
  for (const l of lines) {
    for (const s of support) if (!l.gloss[s]?.trim()) bad.push(`${l.id}: no ${s} gloss`);
    const slots = new Set([...l.text.matchAll(SLOT)].map((m) => m[1]!));
    for (const s of slots) if (!ALLOWED.has(s)) bad.push(`${l.id}: slot {${s}} is not allowed`);
    for (const s of support) {
      const g = new Set([...(l.gloss[s] ?? '').matchAll(SLOT)].map((m) => m[1]!));
      if ([...slots].sort().join() !== [...g].sort().join()) bad.push(`${l.id}: ${s} gloss slots differ`);
    }
    if (l.text.length > 240) bad.push(`${l.id}: longer than 240 characters`);
  }
  // duplicates (same text twice) and duplicate ids
  const seen = new Map<string, string>();
  for (const l of lines) {
    const prev = seen.get(l.text);
    if (prev) bad.push(`${l.id}: same text as ${prev}`);
    seen.set(l.text, l.id);
  }
  const ids = new Set<string>();
  for (const l of lines) {
    if (ids.has(l.id)) bad.push(`${l.id}: duplicate id`);
    ids.add(l.id);
  }

  // a partner turn must never end without a question (dead end): pools that can end a turn
  for (const pool of ['open', 'ask', 'recall', 'general.unclear', 'general.echo', 'general.deflect', 'general.dunno', 'general.placeKnown', 'general.choice', 'general.wordAsk', 'general.detailPast', 'general.detailPlan', 'general.detailLike', 'about.sub'])
    for (const l of pools[pool] ?? []) if (!QUESTION.test(l.text)) bad.push(`${l.id}: ends a turn but is not a question`);
  for (const l of pools['general.bridge'] ?? []) if (/\{/.test(l.text)) bad.push(`${l.id}: bridge must not use slots`);

  // care: danger first, every kind has cues that give it
  if (data.care[0]?.id !== 'danger') bad.push('care: danger must be the first entry');
  for (const l of pools['care.danger'] ?? []) for (const s of support) if (!l.gloss[s]) bad.push(`${l.id}: danger line needs every gloss`);
  for (const l of pools['general.switch'] ?? []) if (/\{/.test(l.text) || QUESTION.test(l.text)) bad.push(`${l.id}: switch is a plain lead-in`);
  // fact sheet and topics exist
  if (!data.topics.some((t) => t.id === data.firstTopic)) bad.push('firstTopic is not a topic');
  for (const k of ABOUT_KEYS) if (!data.about[k]?.ask.length) bad.push(`about.${k}: no ask phrases`);

  // recognition: everything the data claims to recognise is recognised (unreachable otherwise)
  const e = new ChatEngine(data, pack, { next: () => 0.5, fork: () => ({ next: () => 0.5, fork: () => { throw new Error('x'); } }) });
  for (const t of data.topics)
    for (const w of t.words) if (!e.read(w).topics.some((x) => x.id === t.id)) bad.push(`topic ${t.id}: word "${w}" does not give the topic`);
  for (const t of data.topics)
    for (const l of t.tries) {
      const r = e.read(l.text);
      if (!r.topics.length && !r.meaning && !r.feel && !r.yes && !r.no && !r.greet && !r.name && !r.place) bad.push(`${l.id}: possible reply "${l.text}" is not understood`);
    }
  for (const l of data.general.tries) {
    const r = e.read(l.text);
    if (!r.topics.length && !r.meaning && !r.feel) bad.push(`${l.id}: possible reply "${l.text}" is not understood`);
  }
  for (const k of ABOUT_KEYS)
    for (const ph of data.about[k].ask) if (!e.read(ph).asks.includes(k)) bad.push(`about.${k}: ask phrase "${ph}" does not give ${k}`);
  for (const m of data.meanings) {
    for (const ex of m.examples) {
      const r = e.read(ex);
      if (r.meaning !== m.id && !r.topics.length && !r.feel && !r.greet && !r.thanks && !r.bye && !r.asks.length) bad.push(`meaning ${m.id}: example "${ex}" is not understood`);
    }
  }
  for (const cr of data.care.filter((x) => x.id !== 'check')) for (const ph of cr.cues.filter((c) => !(data.danger?.thingCues ?? []).includes(c))) if (e.read(ph).care !== cr.id && !(cr.id !== 'danger' && ['danger', ...(cr.id === 'upset' ? ['despair'] : [])].includes(e.read(ph).care ?? ''))) bad.push(`care ${cr.id}: cue "${ph}" is not recognised as ${cr.id}`);
  // cue lists give their meaning
  for (const [cue, key] of [['like', 'mood'], ['dislike', 'mood'], ['greet', 'greet'], ['thanks', 'thanks'], ['bye', 'bye'], ['yes', 'yes'], ['no', 'no'], ['dunno', 'dunno']] as const) {
    for (const ph of data.cues[cue]) {
      const r = e.read(ph) as unknown as Record<string, unknown>;
      const ok = key === 'mood' ? r.mood === cue : r[key] === true;
      // a short cue can be hidden by a stronger one (e.g. "no me gusta" is also "no"); only a cue that gives nothing at all is a defect
      if (!ok && key !== 'mood' && !r[key]) bad.push(`cue ${cue}: "${ph}" is not recognised`);
      if (!ok && key === 'mood' && r.mood === 'mention') bad.push(`cue ${cue}: "${ph}" gives no mood`);
    }
  }
  return bad;
}
