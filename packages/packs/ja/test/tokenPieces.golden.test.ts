// ADR-0058 on the ja seed data: word pieces from the pack's build-time tokens (no runtime splitter). Every cloze
// answer that spans 2+ tokens of its own line becomes whole-token pieces that rebuild it and pass the pack check;
// a one-token answer stays typed; no piece is a lone character cut out of a longer token.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildPieces, checkPieces, noticeSegments, piecesTokenizer, readerSegmentsOf, seededRng, splitAnswer, type PreToken } from '@lw/core';
import { pack } from '../src';

interface Ctx { id: string; unitIds: string[]; text: string; json?: { targetSpan?: [number, number] } }
const contexts: Ctx[] = JSON.parse(readFileSync(new URL('../content/seed/contexts.json', import.meta.url), 'utf8'));
const tokens: Record<string, PreToken[]> = JSON.parse(readFileSync(new URL('../content/lookup/tokens.json', import.meta.url), 'utf8'));
const surfaces = new Set(Object.values(tokens).flatMap((l) => l.map((t) => t[0])));
const answers = contexts.flatMap((c) => (c.json?.targetSpan ? [{ id: c.id, unit: c.unitIds[0]!, text: c.text.slice(...c.json.targetSpan), ctx: c }] : []));

describe('ja word pieces from build-time tokens (ADR-0058)', () => {
  it('the pack declares tokens and no runtime splitter, so pieces come from the tokens', async () => {
    expect(pack.text.segmentWords).toBeUndefined();
    expect(await piecesTokenizer(pack)).toBeTypeOf('function');
  });
  it('most grammar cloze answers become whole-token pieces that rebuild the answer and pass the check', async () => {
    const tokenize = (await piecesTokenizer(pack))!;
    let pieced = 0;
    for (const [k, a] of answers.entries()) {
      const split = splitAnswer(a.text, tokenize);
      if (split.pieces.length < 2) continue;
      pieced++;
      for (const p of split.pieces) expect(surfaces.has(p), `${a.id}: ${p}`).toBe(true);
      const set = buildPieces({ answer: a.text, tokenize, pool: answers.slice(k + 1, k + 6).map((x) => ({ text: x.text, near: true })), rng: seededRng(k + 1) });
      expect(set.answer.join('')).toBe(a.text.replace(/\s+/g, ''));
      const check = (s: string, mode: 'strict' | 'lenient') => pack.check.check(s, { forms: [a.text], unitId: a.unit, facet: 'W' }, { mode });
      expect(checkPieces({ chosen: set.answer, join: set.join, check }).correct, a.id).toBe(true);
    }
    expect(pieced).toBeGreaterThan(answers.length / 3);
  });
  it('golden: G054 "に限って" → に + 限って', async () => {
    const tokenize = (await piecesTokenizer(pack))!;
    expect(splitAnswer('に限って', tokenize).pieces).toEqual(['に', '限って']);
  });
  it('notice tap targets are whole tokens (no single characters cut from multi-character tokens)', () => {
    for (const c of contexts.filter((x) => x.json?.targetSpan).slice(0, 200)) {
      const segs = noticeSegments(c.text, c.json!.targetSpan!, readerSegmentsOf(pack, { id: c.id, text: c.text }, tokens));
      const own = (tokens[c.id] ?? []).map((t) => t[0]);
      for (const sg of segs) expect(own, c.id).toContain(sg.text);
    }
  });
});
