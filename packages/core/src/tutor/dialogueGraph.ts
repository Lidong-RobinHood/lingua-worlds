// ADR-0093: structural and matching checks of an authored dialogue (used by the pack tests and `check:packs`).
// Returns a list of problems (empty = fine). Pure.
import { INTENT_MATCH } from '../config/defaults';
import type { IntentMatcher } from './IntentMatcher';
import type { Dialogue, TutorText } from './types';

export interface DialogueShape {
  /** longest and shortest number of learner turns from start to an end */
  turns: { min: number; max: number };
  branches: number;
  surprises: number;
  intents: number;
}

export function dialogueShape(d: Dialogue): DialogueShape {
  const nodes = new Map(d.nodes.map((n) => [n.id, n]));
  const memo = new Map<string, { min: number; max: number }>();
  const walk = (id: string, seen: Set<string>): { min: number; max: number } => {
    const hit = memo.get(id);
    if (hit) return hit;
    const n = nodes.get(id);
    if (!n || !n.intents.length || seen.has(id)) return { min: 0, max: 0 };
    seen.add(id);
    const subs = n.intents.map((i) => walk(i.next, seen));
    seen.delete(id);
    const r = { min: 1 + Math.min(...subs.map((s) => s.min)), max: 1 + Math.max(...subs.map((s) => s.max)) };
    memo.set(id, r);
    return r;
  };
  return {
    turns: walk(d.start, new Set()),
    branches: d.nodes.filter((n) => n.intents.length >= 2).length,
    surprises: d.nodes.filter((n) => n.surprise).length,
    intents: d.nodes.reduce((a, n) => a + n.intents.length, 0),
  };
}

export function checkDialogue(d: Dialogue, matcher: IntentMatcher, support: readonly string[]): string[] {
  const bad: string[] = [];
  const say = (m: string) => bad.push(`${d.id}: ${m}`);
  const ids = d.nodes.map((n) => n.id);
  if (new Set(ids).size !== ids.length) say('duplicate node ids');
  const nodes = new Map(d.nodes.map((n) => [n.id, n]));
  if (!nodes.has(d.start)) say(`start node ${d.start} missing`);
  const glossed = (t: TutorText, where: string) => {
    if (!t.text.trim()) say(`${where}: empty text`);
    for (const l of support) if (!t.gloss[l]?.trim()) say(`${where}: gloss ${l} missing`);
  };
  const mapped = (r: Record<string, string>, where: string) => {
    for (const l of support) if (!r[l]?.trim()) say(`${where}: ${l} missing`);
  };
  glossed(d.title, 'title');
  mapped(d.situation, 'situation');
  mapped(d.goal, 'goal');
  if (d.side) mapped(d.side, 'side');
  // reachability from the start and a way to an end from every node
  const reach = new Set<string>();
  const stack = [d.start];
  while (stack.length) {
    const id = stack.pop()!;
    if (reach.has(id)) continue;
    reach.add(id);
    for (const i of nodes.get(id)?.intents ?? []) stack.push(i.next);
  }
  for (const id of ids) if (!reach.has(id)) say(`node ${id} is not reachable`);
  const canEnd = new Set(d.nodes.filter((n) => !n.intents.length).map((n) => n.id));
  for (let moved = true; moved; ) {
    moved = false;
    for (const n of d.nodes) if (!canEnd.has(n.id) && n.intents.some((i) => canEnd.has(i.next))) {
        canEnd.add(n.id);
        moved = true;
      }
  }
  for (const id of ids) if (!canEnd.has(id)) say(`node ${id} cannot finish`);
  if (!d.nodes.some((n) => n.end === 'goal')) say('no goal end');
  for (const n of d.nodes) {
    if (!n.intents.length && !n.end) say(`end node ${n.id} has no end kind`);
    if (n.intents.length && n.end) say(`node ${n.id} has intents and an end kind`);
    glossed(n.partner, `${n.id}.partner`);
    glossed(n.again, `${n.id}.again`);
    for (const i of n.intents) {
      const w = `${n.id}.${i.id}`;
      if (!nodes.has(i.next)) say(`${w}: next ${i.next} missing`);
      mapped(i.meaning, `${w}.meaning`);
      glossed(i.model, `${w}.model`);
      if (i.accepts.length < 6) say(`${w}: only ${i.accepts.length} accepted forms (need 6+)`);
      if (!i.accepts.includes(i.model.text)) say(`${w}: model line is not one of the accepted forms`);
      for (const form of i.accepts) {
        const r = matcher.match(form, n.intents);
        if (r.verdict !== 'match' || r.best?.id !== i.id) say(`${w}: «${form}» is taken for ${r.best?.id ?? 'nothing'} (${r.verdict})`);
        else {
          const other = r.ranked.find((x) => x.id !== i.id);
          if (other && other.confidence >= INTENT_MATCH.match) say(`${w}: «${form}» also looks like ${other.id} (${other.confidence})`);
        }
      }
    }
  }
  const shape = dialogueShape(d);
  if (shape.turns.max < 5 || shape.turns.max > 8) say(`longest path has ${shape.turns.max} learner turns (5–8 wanted)`);
  if (shape.branches < 2) say('fewer than 2 branches');
  if (shape.surprises < 1) say('no surprise');
  // no cycles
  const colour = new Map<string, number>();
  const dfs = (id: string): boolean => {
    colour.set(id, 1);
    for (const i of nodes.get(id)?.intents ?? []) {
      const c = colour.get(i.next);
      if (c === 1 || (c === undefined && dfs(i.next))) return true;
    }
    colour.set(id, 2);
    return false;
  };
  if (nodes.has(d.start) && dfs(d.start)) say('the graph has a cycle');
  return bad;
}
