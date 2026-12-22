// ADR-0098: the shared shape of a pack's chat reading test (learner line -> expected kind of reaction), used by the pack tests.
import { seededRng } from '../util/rng';
import { ChatEngine } from './ChatEngine';
import type { ChatKind, PackChat } from './chatTypes';
import type { TutorPackText } from './types';
export type ChatProbe = readonly [line: string, expected: ChatKind | readonly ChatKind[]];

// ---- real-turn measurement (ADR-0098 addendum): one learner line on a fresh chat, judged fit / acceptable / wrong

export interface TurnOpts {
  /** kinds that are fine but not the best (acceptable) */
  ok?: readonly ChatKind[];
  /** the reply text must match */
  must?: RegExp;
  /** the reply text must NOT match (a cheerful reaction to bad news, a question already answered…) */
  not?: RegExp;
  /** the topic the reply should be about */
  topic?: string;
}
/** [learner line, kinds that fit, options] */
export type TurnProbe = readonly [line: string, good: readonly (ChatKind | '*')[], opts?: TurnOpts];
export type Verdict = 'fit' | 'acceptable' | 'wrong';
export interface Judged {
  line: string;
  reply: string;
  kind: string;
  verdict: Verdict;
}

export function judgeTurns(data: PackChat, pack: TutorPackText, probes: readonly TurnProbe[], seed = 3): Judged[] {
  return probes.map(([line, good, o]) => {
    const e = new ChatEngine(data, pack, seededRng(seed));
    e.say();
    const r = e.hear(line);
    const kind = r.kind === 'said' ? (r.turn.kind ?? 'model') : 'none';
    const reply = r.kind === 'said' ? r.turn.lines.map((l) => l.text).join(' / ') : '';
    const topic = r.kind === 'said' ? r.turn.topic : undefined;
    let verdict: Verdict;
    if ((o?.not && o.not.test(reply)) || (o?.must && !o.must.test(reply))) verdict = 'wrong';
    else if (good.includes('*') || good.includes(kind as ChatKind)) verdict = o?.topic && topic !== o.topic ? 'acceptable' : 'fit';
    else if (o?.ok?.includes(kind as ChatKind)) verdict = 'acceptable';
    else verdict = 'wrong';
    return { line, reply, kind, verdict };
  });
}
export function tally(j: readonly Judged[]): { fit: number; acceptable: number; wrong: number; n: number } {
  const c = (v: Verdict) => j.filter((x) => x.verdict === v).length;
  return { fit: c('fit'), acceptable: c('acceptable'), wrong: c('wrong'), n: j.length };
}
