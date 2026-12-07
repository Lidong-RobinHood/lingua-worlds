// Learner check S2-4 (ADR-0059 task cues): the "Show the pattern" tip must name the form the card's answer uses. A unit
// that teaches several forms lists them in cues.json `forms` (see the ja pack). Here (curriculum forms are English names,
// so no "A / B" check): a declared form wins, and the units whose cue cannot be matched automatically are reported.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { taskCueFor, type ContentContextRow, type PackTaskCues } from '@lw/core';
import { typography } from '../src/capabilities/text';

const read = <T>(f: string): T => JSON.parse(readFileSync(new URL(`../content/seed/${f}`, import.meta.url), 'utf8')) as T;
const contexts = read<ContentContextRow[]>('contexts.json');
const cues = read<PackTaskCues>('cues.json');
const LANGS = Object.keys(Object.values(cues.items)[0]!.m);

const answerOf = (c: ContentContextRow) => {
  const [a, b] = (c.json as { targetSpan?: [number, number] }).targetSpan ?? [0, c.text.length];
  return c.text.slice(a, b);
};
/** the pattern without 〜/~ and bracketed optional parts, split at "/" alternatives */
const cores = (p: string) => p.split(/\s*[/／]\s*/).map((x) => x.replace(/[（(][^)）]*[)）]/g, '').replace(/^[\s〜~…]+|[\s〜~…]+$/g, '')).filter(Boolean);
const withCue = contexts.filter((c) => cues.items[c.unitIds[0]!]?.p);

describe('task cues name the form the answer uses (es)', () => {
  it('a pattern keeps its own hyphens on screen ("-ción" is a suffix, not a dialogue dash; learner check S3)', () => {
    const changed = Object.entries(cues.items)
      .filter(([, c]) => c.p && /^\s*-\p{Ll}/u.test(c.p) && typography.display(c.p).startsWith('—'))
      .map(([id, c]) => `${id}: ${c.p}`);
    expect(changed).toEqual([]);
  });

  it('a declared form found in the answer is the one the tip names', () => {
    const wrong: string[] = [];
    for (const c of withCue) {
      const cue = cues.items[c.unitIds[0]!]!;
      if (!cue.forms) continue;
      const ans = answerOf(c);
      const found = cue.forms.find((f) => f.keys.some((k) => ans.includes(k)));
      const named = taskCueFor({ unitId: c.unitIds[0]!, cues, langs: LANGS, answer: ans })?.pattern;
      if (found && !cue.forms.some((f) => f.p === named && f.keys.some((k) => ans.includes(k)))) wrong.push(`${c.id}: ${named} for ${ans}`);
    }
    expect(wrong).toEqual([]);
  });

  it('reports the units whose tip cannot be matched to the answer automatically', () => {
    const unmatched = new Set<string>();
    for (const c of withCue) {
      const named = taskCueFor({ unitId: c.unitIds[0]!, cues, langs: LANGS, answer: answerOf(c) })?.pattern ?? '';
      if (!cores(named).some((k) => answerOf(c).includes(k) || c.text.includes(k))) unmatched.add(c.unitIds[0]!);
    }
    // example-style cues ("je le vois · je lui parle") rarely occur verbatim; they are listed for a human look
    console.info(`es cues not matched automatically (${unmatched.size}): ${[...unmatched].join(', ')}`);
    expect(unmatched.size).toBeLessThan(withCue.length);
  });
});
