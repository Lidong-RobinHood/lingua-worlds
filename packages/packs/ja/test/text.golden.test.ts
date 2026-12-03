// Golden fixtures for the minimal normaliser and typography (LANGUAGE_PACK_SPEC §3.3, §3.6).
import { describe, expect, it } from 'vitest';
import { makeChecker } from '@lw/core';
import fixtures from '../fixtures/text.json';
import { normalise, typography } from '../src/capabilities/text';

const checker = makeChecker(normalise, { partial: 'minor', tag: 'OR' });
describe('ja text capabilities', () => {
  it.each(fixtures.typography)('display(%s)', (input, out) => expect(typography.display(input)).toBe(out));
  it.each(fixtures.checks as [string, string[], string, boolean, string | null][])('check %s against %j (%s)', (answer, forms, mode, correct, partial) => {
    const r = checker.check(answer, { forms, unitId: 'u', facet: 'W' }, { mode: mode as 'strict' | 'lenient' });
    expect([r.correct, r.partial]).toEqual([correct, partial]);
  });
});
