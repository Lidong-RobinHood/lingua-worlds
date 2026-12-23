// ADR-0061 / LANGUAGE_PACK_SPEC §3.17g: the ja grammar quiz — schema, cross-checks (known grammar units, every app
// language, near-miss notes, ≥ 6 per type) and the checker golden fixtures for every question type.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { QUIZ_TYPES, quizCorrect, type PackQuiz, type QuizAnswer } from '@lw/core';
import { checkPackQuiz, packQuizSchema } from '@lw/core/quiz-schema';
import { pack } from '../src';

const read = (p: string) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const units: { id: string; kind: string }[] = read('../content/seed/units.json');
const fixtures: [string, { choice?: string; order?: string[]; tap?: string }, boolean][] = read('./fixtures/quiz.golden.json');
const APP_LANGS = ['en', 'de', 'zh'];

describe('ja grammar quiz (ADR-0061)', async () => {
  const quiz: PackQuiz = await pack.quiz!.load();
  it('validates and passes the cross-checks', () => {
    expect(packQuizSchema.safeParse(quiz).success).toBe(true);
    const grammar = new Set(units.filter((u) => u.kind === 'grammar').map((u) => u.id));
    expect(checkPackQuiz(quiz, { packId: 'ja', unitIds: grammar, langs: APP_LANGS, minPerType: 6 })).toEqual([]);
    expect(quiz.items.every((it) => it.review === 'ai-draft' || it.review === 'approved')).toBe(true);
  });
  it('golden fixtures cover every type', () => {
    const byId = new Map(quiz.items.map((it) => [it.id, it]));
    expect(new Set(fixtures.map(([id]) => byId.get(id)?.type))).toEqual(new Set(QUIZ_TYPES));
  });
  it.each(fixtures.map((f, k) => [`${f[0]} #${k}`, f] as const))('%s', (_n, [id, a, expected]) => {
    const it2 = quiz.items.find((x) => x.id === id)!;
    let answer: QuizAnswer;
    if (a.order && it2.type === 'order') {
      const left = [...it2.pieces.keys()];
      answer = { order: a.order.map((p) => left.splice(left.findIndex((k) => it2.pieces[k] === p), 1)[0]!) };
    } else if (a.tap !== undefined && it2.type === 'mistake') answer = { tap: it2.parts.indexOf(a.tap) };
    else answer = { choice: 'options' in it2 ? it2.options.indexOf(a.choice!) : -1 };
    expect(quizCorrect(it2, answer)).toBe(expected);
  });
});
