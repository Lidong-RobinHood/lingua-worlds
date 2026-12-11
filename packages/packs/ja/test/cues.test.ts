// Learner check S2-4 (ADR-0059 task cues): the "Show the pattern" tip must name the form the card's answer uses. A unit
// that teaches several forms ("~わけがない / ~はずがない") lists them in cues.json `forms`; `same: true` makes the answer
// checker accept either form in the same slot. Reports the units whose cue cannot be matched to an answer automatically.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { equivalentAnswers, taskCueFor, type ContentContextRow, type ContentUnitRow, type PackTaskCues } from '@lw/core';
import { pack } from '../src';

const read = <T>(f: string): T => JSON.parse(readFileSync(new URL(`../content/seed/${f}`, import.meta.url), 'utf8')) as T;
const units = read<ContentUnitRow[]>('units.json');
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

describe('task cues name the form the answer uses (ja)', () => {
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

  it('every alternative a unit lists ("A / B") that an answer uses is declared in its cue', () => {
    const missing: string[] = [];
    for (const row of units) {
      const cue = cues.items[row.id];
      const form = (row.json as { record?: { form?: string } }).record?.form ?? '';
      const alts = cores(form);
      if (!cue?.p || alts.length < 2) continue;
      const declared = [cue.p, ...(cue.forms ?? []).map((f) => f.p)].flatMap(cores);
      for (const c of contexts.filter((x) => x.unitIds[0] === row.id)) {
        const ans = answerOf(c);
        for (const a of alts) if (ans.includes(a) && !declared.some((d) => d.includes(a) || a.includes(d))) missing.push(`${row.id} uses ${a} in ${c.id} (cue ${cue.p})`);
      }
    }
    expect(missing).toEqual([]);
  });

  it('~わけがない / ~はずがない: the はず sentence gets the はず tip, and わけがない is accepted there too', () => {
    const c = contexts.find((x) => x.unitIds[0] === 'ja.gram.G114' && answerOf(x) === 'はずがない')!;
    expect(taskCueFor({ unitId: 'ja.gram.G114', cues, langs: LANGS, answer: answerOf(c) })?.pattern).toBe('〜はずがない');
    const forms = equivalentAnswers([answerOf(c)], cues.items['ja.gram.G114']);
    expect(pack.check.check('わけがない', { forms, unitId: 'ja.gram.G114', facet: 'W' }, { mode: 'strict' }).correct).toBe(true);
    expect(pack.check.check('わけではない', { forms, unitId: 'ja.gram.G114', facet: 'W' }, { mode: 'strict' }).correct).toBe(false);
  });

  it('forms that are not interchangeable stay strict (に関して is not accepted for に関する)', () => {
    const c = contexts.find((x) => x.unitIds[0] === 'ja.gram.G185' && answerOf(x) === 'に関する')!;
    expect(taskCueFor({ unitId: 'ja.gram.G185', cues, langs: LANGS, answer: answerOf(c) })?.pattern).toBe('〜に関する');
    expect(equivalentAnswers([answerOf(c)], cues.items['ja.gram.G185'])).toEqual(['に関する']);
  });

  it('reports the units whose tip cannot be matched to the answer automatically', () => {
    const unmatched = new Set<string>();
    for (const c of withCue) {
      const named = taskCueFor({ unitId: c.unitIds[0]!, cues, langs: LANGS, answer: answerOf(c) })?.pattern ?? '';
      if (!cores(named).some((k) => answerOf(c).includes(k) || c.text.includes(k))) unmatched.add(c.unitIds[0]!);
    }
    // conjugated or polite answers (〜に違いありません for 〜に違いない) are expected here; they are listed for a human look
    console.info(`ja cues not matched automatically (${unmatched.size}): ${[...unmatched].join(', ')}`);
    expect(unmatched.size).toBeLessThan(withCue.length);
  });
});
