// ADR-0077 script course: practice per group (near-miss options from the same script), typed sounds, pass rule.
import { describe, expect, it } from 'vitest';
import { groupPassed, groupPractice, seededRng, soundMatches } from '../../src';
import type { ScriptCourse } from '../../src';

const ch = (char: string, sound: string, accept?: string[]) => ({ char, sound, ...(accept ? { accept } : {}), mnemonic: { en: 'm' }, word: { text: char, sound, gloss: { en: 'w' } } });
const course: ScriptCourse = {
  scripts: [{ id: 'a', name: { en: 'A' } }, { id: 'b', name: { en: 'B' } }],
  groups: [
    { id: 'a1', script: 'a', label: { en: '1' }, chars: [ch('P', 'pa'), ch('Q', 'qa'), ch('R', 'ra'), ch('S', 'sa'), ch('T', 'ta')] },
    { id: 'a2', script: 'a', label: { en: '2' }, chars: [ch('U', 'shi', ['si']), ch('V', 'va')] },
    { id: 'b1', script: 'b', label: { en: '3' }, chars: [ch('X', 'xa'), ch('Y', 'ya'), ch('Z', 'za'), ch('W', 'wa')] },
  ],
};

describe('script course (ADR-0077)', () => {
  it('asks every character twice (pick and type); pick options are 4 distinct characters of the same script', () => {
    const qs = groupPractice(course, 'a1', seededRng(3));
    expect(qs).toHaveLength(10);
    for (const q of qs.filter((x) => x.mode === 'pick')) {
      if (q.mode !== 'pick') continue;
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options).toContain(q.target.char);
      expect(q.options.every((o) => 'PQRSTUV'.includes(o))).toBe(true);
    }
  });
  it('a small group borrows options from the neighbouring group of the same script, never another script', () => {
    const qs = groupPractice(course, 'a2', seededRng(1));
    for (const q of qs) if (q.mode === 'pick') expect(q.options.every((o) => 'PQRSTUV'.includes(o))).toBe(true);
    expect(groupPractice(course, 'nope', seededRng(1))).toEqual([]);
  });
  it('accepts the sound and its alternative spellings, ignoring case and spaces', () => {
    const u = course.groups[1]!.chars[0]!;
    expect(soundMatches(' SHI ', u)).toBe(true);
    expect(soundMatches('si', u)).toBe(true);
    expect(soundMatches('chi', u)).toBe(false);
    expect(soundMatches('', u)).toBe(false);
  });
  it('a group passes at 80 % right first answers', () => {
    expect(groupPassed(8, 10)).toBe(true);
    expect(groupPassed(7, 10)).toBe(false);
    expect(groupPassed(0, 0)).toBe(false);
  });
});
