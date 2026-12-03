// UI_SPEC §3.6 dictation: diff with the pack's normaliser. Words when the text has spaces, else characters.
// Error classes built so far: accent (only marks differ), segmentation (word boundaries differ), word (anything
// else). Contraction and homophone classes need pack data and come with it (ADR-0042).
import type { NormaliseResult } from '../ports/pack';
import { tapSegments } from '../session/FirstEncounter';

export type DictationOp = { op: 'ok' | 'accent' | 'wrong' | 'missing' | 'extra'; expected?: string; got?: string; cls?: 'accent' | 'segmentation' | 'word' };
export type DictationClass = 'accent' | 'segmentation' | 'word';
export interface DictationResult {
  correct: boolean;
  ops: DictationOp[];
  classes: DictationClass[];
}

interface Tok {
  shown: string;
  strict: string;
  folded: string;
}

function toks(text: string, normalise: (s: string) => NormaliseResult, chars: boolean): Tok[] {
  const units = chars ? Array.from(text).map((c) => ({ text: c })) : tapSegments(text);
  const out: Tok[] = [];
  for (const u of units) {
    const n = normalise(u.text);
    if (n.strict) out.push({ shown: u.text, strict: n.strict, folded: n.folded });
  }
  return out;
}

export function dictationDiff(expected: string, answer: string, normalise: (s: string) => NormaliseResult): DictationResult {
  const chars = !/\s/.test(expected.trim());
  const a = toks(expected, normalise, chars);
  const b = toks(answer, normalise, chars);
  // LCS on folded keys
  const L = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i]![j] = a[i]!.folded === b[j]!.folded ? L[i + 1]![j + 1]! + 1 : Math.max(L[i + 1]![j]!, L[i]![j + 1]!);
  const ops: DictationOp[] = [];
  let ga: Tok[] = [];
  let gb: Tok[] = [];
  const flush = () => {
    if (ga.length && gb.length && ga.map((t) => t.folded).join('') === gb.map((t) => t.folded).join('')) {
      ops.push({ op: 'wrong', expected: ga.map((t) => t.shown).join(chars ? '' : ' '), got: gb.map((t) => t.shown).join(chars ? '' : ' '), cls: 'segmentation' });
    } else {
      const n = Math.max(ga.length, gb.length);
      for (let k = 0; k < n; k++) {
        const x = ga[k];
        const y = gb[k];
        if (x && y) ops.push({ op: 'wrong', expected: x.shown, got: y.shown, cls: 'word' });
        else if (x) ops.push({ op: 'missing', expected: x.shown, cls: 'word' });
        else if (y) ops.push({ op: 'extra', got: y.shown, cls: 'word' });
      }
    }
    ga = [];
    gb = [];
  };
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i]!.folded === b[j]!.folded) {
      flush();
      const same = a[i]!.strict === b[j]!.strict;
      ops.push({ op: same ? 'ok' : 'accent', expected: a[i]!.shown, got: b[j]!.shown, ...(same ? {} : { cls: 'accent' as const }) });
      i++;
      j++;
    } else if (j >= b.length || (i < a.length && L[i + 1]![j]! >= L[i]![j + 1]!)) ga.push(a[i++]!);
    else gb.push(b[j++]!);
  }
  flush();
  const order: DictationClass[] = ['accent', 'segmentation', 'word'];
  const present = new Set(ops.map((o) => o.cls).filter((c): c is DictationClass => !!c));
  return { correct: ops.every((o) => o.op === 'ok'), ops, classes: order.filter((c) => present.has(c)) };
}
