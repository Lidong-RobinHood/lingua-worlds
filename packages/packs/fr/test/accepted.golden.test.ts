// ADR-0062 accepted answers (learner check 2026-12-09): edge punctuation and quotes are ignored and the pack's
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

describe('fr accepted gap answers', () => {
  it('accepts the gap without its hyphen (counted with a spelling note)', () => {
    expect(typed('fr.gram.PV02#4', 'pensez-vous de')).toBe(true);
    expect(typed('fr.gram.PV02#4', 'pensez vous de')).toBe(true);
    expect(cloze('fr.gram.PV02#4').expected).toContain('pensez-vous de');
  });
  it('rejects another verb', () => {
    expect(typed('fr.gram.PV02#4', 'croyez-vous de')).toBe(false);
  });
  it('every accepted gap form is itself checked as right', () => {
    for (const c of contexts) {
      const t = buildRecallTask(units.get(c.unitIds[0]!)!, 'W', c, manifest.supportLanguages);
      for (const f of t.expected) expect(pack.check.check(f, { forms: t.expected, unitId: t.unitId, facet: 'W' }, { mode: 'strict' }).correct, `${c.id} ${f}`).toBe(true);
    }
  });
});

describe('fr meaning answers', () => {
  it('accepts the sense the sentence uses and rejects padding', () => {
    expect(meaning('fr.lexeme.chance#6', 'en', 'unlucky')).toBe(true);
    expect(meaning('fr.lexeme.chance#6', 'en', 'luck')).toBe(true);
    expect(meaning('fr.lexeme.chance#6', 'en', 'no luck at all')).toBe(false);
    expect(meaning('fr.lexeme.chance#6', 'en', 'lunch')).toBe(false);
  });
});
