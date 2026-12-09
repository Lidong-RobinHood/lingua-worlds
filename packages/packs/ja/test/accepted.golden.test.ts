// ADR-0062 accepted answers (learner check 2026-12-09): the kana reading of a gap and the pack's per-context
// alternatives count as right; the meaning check matches whole answers (unrelated or padded answers never pass).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildRecallTask, checkGloss, equivalentAnswers, seedUnitOf, withAccepted, type ContentContextRow, type ContentUnitRow, type PackAccept, type PackTaskCues } from '@lw/core';
import { manifest, pack } from '../src/index';

const read = <T>(f: string): T => JSON.parse(readFileSync(new URL(`../content/seed/${f}`, import.meta.url), 'utf8')) as T;
const contexts = withAccepted(read<ContentContextRow[]>('contexts.json'), read<PackAccept>('accept.json'));
const units = new Map(read<ContentUnitRow[]>('units.json').map((u) => [u.id, seedUnitOf(u)]));
const cues = read<PackTaskCues>('cues.json');
const ctx = (id: string) => contexts.find((c) => c.id === id)!;

const cloze = (id: string) => {
  const c = ctx(id);
  return buildRecallTask(units.get(c.unitIds[0]!)!, 'W', c, manifest.supportLanguages);
};
const typed = (id: string, answer: string) => {
  const t = cloze(id);
  return pack.check.check(answer, { forms: equivalentAnswers(t.expected, cues.items[t.unitId]), unitId: t.unitId, facet: 'W' }, { mode: 'lenient' }).correct;
};
const meaning = (id: string, lang: string, answer: string) => {
  const c = ctx(id);
  const t = buildRecallTask(units.get(c.unitIds[0]!)!, 'R', c, [lang]);
  return checkGloss(answer, t.expected, t.expectedLang).correct;
};

describe('ja accepted gap answers', () => {
  it('accepts the gap as written and its kana reading', () => {
    expect(typed('ja.gram.G131#1', 'に違いありません')).toBe(true);
    expect(typed('ja.gram.G131#1', 'にちがいありません')).toBe(true);
  });
  it('accepts the plain / polite form of the same pattern', () => {
    expect(typed('ja.gram.G131#1', 'に違いない')).toBe(true);
    expect(typed('ja.gram.G114#1', 'はずがありません')).toBe(true);
    expect(typed('ja.gram.G114#2', 'はずがない')).toBe(true);
  });
  it('rejects a different pattern', () => {
    expect(typed('ja.gram.G114#1', 'かもしれない')).toBe(false);
    expect(typed('ja.gram.G131#1', 'かもしれません')).toBe(false);
  });
  it('every accepted gap form is itself checked as right', () => {
    for (const c of contexts) {
      const t = buildRecallTask(units.get(c.unitIds[0]!)!, 'W', c, manifest.supportLanguages);
      for (const f of t.expected) expect(pack.check.check(f, { forms: t.expected, unitId: t.unitId, facet: 'W' }, { mode: 'strict' }).correct, `${c.id} ${f}`).toBe(true);
    }
  });
});

describe('ja meaning answers', () => {
  const lexeme = contexts.find((c) => c.unitIds[0]!.startsWith('ja.lexeme.') && units.get(c.unitIds[0]!)?.glosses?.en)!;
  const gloss = units.get(lexeme.unitIds[0]!)!.glosses!.en!.split(/[,;]/)[0]!.trim();
  it('accepts the gloss and rejects it padded with other words', () => {
    expect(meaning(lexeme.id, 'en', gloss)).toBe(true);
    expect(meaning(lexeme.id, 'en', `not ${gloss} at all`)).toBe(false);
    expect(meaning(lexeme.id, 'en', 'hello')).toBe(false);
  });
});
