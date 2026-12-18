// ADR-0063 accepted answers (learner check 2026-12-09): edge punctuation and quotes are ignored and the pack's
// per-context alternatives count as right; the meaning check matches whole answers (unrelated or padded answers never pass).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildRecallTask, checkGloss, equivalentAnswers, seedUnitOf, withAccepted, type ContentContextRow, type ContentUnitRow, type PackAccept, type PackTaskCues } from '@lw/core';
import { manifest, pack } from '../src/index';

const read = <T>(f: string): T => JSON.parse(readFileSync(new URL(`../content/seed/${f}`, import.meta.url), 'utf8')) as T;
const contexts = withAccepted(read<ContentContextRow[]>('contexts.json'), read<PackAccept>('accept.json'));
const units = new Map(read<ContentUnitRow[]>('units.json').map((u) => [u.id, seedUnitOf(u)]));
const cues = read<PackTaskCues>('cues.json');
const ctx = (id: string) => contexts.find((c) => c.id === id)!;

const typed = (id: string, answer: string) => {
  const c = ctx(id);
  const t = buildRecallTask(units.get(c.unitIds[0]!)!, 'W', c, manifest.supportLanguages);
  return pack.check.check(answer, { forms: equivalentAnswers(t.expected, cues.items[t.unitId]), unitId: t.unitId, facet: 'W' }, { mode: 'lenient' }).correct;
};
const meaning = (id: string, lang: string, answer: string) => {
  const c = ctx(id);
  const t = buildRecallTask(units.get(c.unitIds[0]!)!, 'R', c, [lang]);
  return checkGloss(answer, t.expected, t.expectedLang).correct;
};

describe('es accepted gap answers', () => {
  it('ignores the gap\'s edge punctuation', () => {
    expect(typed('es.lexeme.hola#1', 'hola')).toBe(true);
    expect(typed('es.lexeme.hola#1', '¡Hola!')).toBe(true);
    expect(typed('es.lexeme.hola#1', 'adiós')).toBe(false);
  });
  it('every accepted gap form is itself checked as right', () => {
    for (const c of contexts) {
      const t = buildRecallTask(units.get(c.unitIds[0]!)!, 'W', c, manifest.supportLanguages);
      for (const f of t.expected) expect(pack.check.check(f, { forms: t.expected, unitId: t.unitId, facet: 'W' }, { mode: 'strict' }).correct, `${c.id} ${f}`).toBe(true);
    }
  });
});

describe('es meaning answers', () => {
  it('accepts the gloss, a plural and a pack synonym', () => {
    expect(meaning('es.lexeme.hola#1', 'en', 'hello')).toBe(true);
    expect(meaning('es.lexeme.hola#1', 'en', 'hi')).toBe(true);
    expect(meaning('es.lexeme.clase#1', 'en', 'classes')).toBe(true);
    expect(meaning('es.lexeme.clase#1', 'de', 'Unterricht')).toBe(true);
  });
  it('accepts the sense the sentence uses', () => {
    expect(meaning('es.lexeme.clase#6', 'en', 'kind')).toBe(true);
  });
  it('rejects padded or unrelated answers', () => {
    expect(meaning('es.lexeme.clase#1', 'en', 'not class at all')).toBe(false);
    expect(meaning('es.lexeme.clase#1', 'en', 'glass')).toBe(false);
    expect(meaning('es.lexeme.hola#1', 'de', 'tschüss')).toBe(false);
  });
});
