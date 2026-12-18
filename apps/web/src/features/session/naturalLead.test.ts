// ADR-0092 (Fable pass 2, item 11): the natural-speed moment read as text shows one short passage first; the rest of the
// planned text (still the whole §9.1 text minimum, one tap away) folds under More.
import { describe, expect, it } from 'vitest';
import { naturalLead } from './naturalLead';

const g = (text: string, gloss: Record<string, string> = { aa: 'meaning' }) => ({ text, gloss });
const words = (n: number, w = 'word') => Array.from({ length: n }, () => w).join(' ');

describe('naturalLead', () => {
  it('a short first passage leads alone; the other passages go under More', () => {
    const a = g(`${words(30)}.`);
    const b = g(`${words(30, 'more')}.`);
    expect(naturalLead([a, b])).toEqual({ lead: [a], more: [b] });
  });
  it('one passage that is short enough: nothing under More', () => {
    const a = g(`${words(12)}.`);
    expect(naturalLead([a])).toEqual({ lead: [a], more: [] });
  });
  it('a long first passage leads with its first sentences; its rest and its meaning go under More', () => {
    const s1 = `${words(12, 'one')}.`;
    const s2 = `${words(12, 'two')}?`;
    const s3 = `${words(30, 'three')}.`;
    const a = g(`${s1} ${s2} ${s3}`);
    const out = naturalLead([a]);
    expect(out.lead).toEqual([{ text: `${s1} ${s2}`, gloss: {} }]);
    expect(out.more).toEqual([{ text: s3, gloss: a.gloss }]);
  });
  it('text without spaces is measured like the plan measures it (two characters a token) and split after 。', () => {
    const s1 = 'あ'.repeat(30) + '。';
    const s2 = 'い'.repeat(30) + '。」';
    const s3 = 'う'.repeat(40) + '。';
    const out = naturalLead([g(s1 + s2 + s3)]);
    expect(out.lead[0]!.text).toBe(s1 + s2);
    expect(out.more[0]!.text).toBe(s3);
  });
  it('a long passage of one sentence is not cut', () => {
    const a = g(words(80));
    expect(naturalLead([a])).toEqual({ lead: [a], more: [] });
  });
  it('nothing in, nothing out', () => {
    expect(naturalLead([])).toEqual({ lead: [], more: [] });
  });
});
