// ADR-0047 word pieces on the fr seed data: every cloze answer splits into pieces that rebuild it, the pack
// check accepts the right build, distractors never equal a needed piece, and the result is deterministic.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildPieces, checkPieces, piecesMeaningful, seededRng } from '@lw/core';
import { pack } from '../src';

interface Ctx { id: string; unitIds: string[]; text: string; json?: { targetSpan?: [number, number] } }
const contexts: Ctx[] = JSON.parse(readFileSync(new URL('../content/seed/contexts.json', import.meta.url), 'utf8'));
const answers = contexts.flatMap((c) => (c.json?.targetSpan ? [{ id: c.id, unit: c.unitIds[0]!, text: c.text.slice(...c.json.targetSpan) }] : []));
const tokenize = pack.text.segmentWords;
const keyOf = (p: string) => p.normalize('NFC').toLowerCase().replace(/[\p{P}\s]/gu, '');

describe('fr word pieces (ADR-0047)', () => {
  it('covers the seed cloze answers', () => expect(answers.length).toBeGreaterThan(50));
  it.each(answers.slice(0, 400).map((a, k) => [a.id, a, k] as const))('%s', (_id, a, k) => {
    const pool = answers.filter((x) => x.unit !== a.unit).slice(k % 40, (k % 40) + 12).map((x, j) => ({ text: x.text, near: j < 4 }));
    const set = buildPieces({ answer: a.text, ...(tokenize ? { tokenize } : {}), pool, rng: seededRng(k + 1) });
    expect(buildPieces({ answer: a.text, ...(tokenize ? { tokenize } : {}), pool, rng: seededRng(k + 1) })).toEqual(set);
    const rest = [...set.options];
    for (const p of set.answer) {
      const at = rest.indexOf(p);
      expect(at).toBeGreaterThanOrEqual(0);
      rest.splice(at, 1);
    }
    const needed = new Set(set.answer.map(keyOf));
    for (const d of rest) expect(needed.has(keyOf(d))).toBe(false);
    const check = (s: string, mode: 'strict' | 'lenient') => pack.check.check(s, { forms: [a.text], unitId: a.unit, facet: 'W' }, { mode });
    expect(checkPieces({ chosen: set.answer, join: set.join, check }).correct).toBe(true);
    if (set.answer.length > 1 && new Set(set.answer).size > 1) expect(checkPieces({ chosen: [...set.answer].reverse(), join: set.join, check }).correct).toBe(false);
  });
  it('golden: elision and accents stay inside their pieces', () => {
    expect(buildPieces({ answer: 'je lui réponds', pool: [], rng: seededRng(1), n: 0 })).toMatchObject({ answer: ['je', 'lui', 'réponds'], join: ' ' });
    expect(buildPieces({ answer: "J'ai", pool: [], rng: seededRng(1), n: 0 }).answer).toEqual(["J'", 'ai']);
    expect(buildPieces({ answer: 'après-midi', pool: [], rng: seededRng(1), n: 0 }).answer).toEqual(['après', '-midi']);
  });
  it('golden: one word stays whole, whatever its length (not "pa ss ai en t"; learner check 7 Dec 2026)', () => {
    expect(piecesMeaningful('passaient', tokenize)).toBe(false);
    expect(buildPieces({ answer: 'passaient', pool: [], rng: seededRng(1), n: 0 }).answer).toEqual(['passaient']);
    const set = buildPieces({ answer: 'ils passaient', ...(tokenize ? { tokenize } : {}), pool: [{ text: '«un', near: true }, { text: 'co' }, { text: 'tous les jours.' }], rng: seededRng(3), n: 3 });
    for (const d of set.options.filter((o) => !set.answer.includes(o))) expect(d).toMatch(/^[\p{L}'’-]+$/u);
  });
});
