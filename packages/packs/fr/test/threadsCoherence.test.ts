// ADR-0102 round 2 (coordinator test, 22 Dec): inside a thread an open question takes any plausible answer, "and you?" in any form gets the
// partner's own answer and the same question again, a plan never starts a past thread, a negated opening gets no cheerful reaction.
// Runs on the real hosted food files of this pack.
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ChatEngine, ThreadLibrary, buildThreadIndex, type RawThreadFile } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const dir = new URL('../content/threads/', import.meta.url);
const files = readdirSync(dir)
  .filter((f) => f.endsWith('.json') && !f.startsWith('_'))
  .map((f) => ({ file: f, raw: JSON.parse(readFileSync(new URL(f, dir), 'utf8')) as RawThreadFile, bytes: 1 }));
const make = async () => {
  const lib = new ThreadLibrary(buildThreadIndex('fr', pack.manifest.supportLanguages ?? ['en', 'de', 'zh'], files), async (f) => files.find((x) => x.file === f)?.raw, 99);
  await lib.loadMany(files.map((f) => f.file));
  const e = new ChatEngine(await pack.chat!.load(), pack.text, seededRng(5));
  e.attachThreads(lib);
  e.say();
  return e;
};
const say = (e: ChatEngine, line: string) => {
  const r = e.hear(line);
  if (r.kind !== 'said') throw new Error('no reply');
  return r.turn;
};
const text = (t: { lines: { text: string }[] }) => t.lines.map((x) => x.text).join(' / ');

const OPEN = 'hier j’ai dîné au restaurant';
const idOf = (e: ChatEngine) => e.activeThread;

describe('fr threads, coherence', () => {
  it('an answer that already gave the next answer skips that step', async () => {
    const e = await make();
    say(e, OPEN);
    expect(idOf(e)?.step).toBe('s1');
    say(e, 'une pizza, c’était super bon');
    expect(idOf(e)?.step).toBe('s3');
  });
  it('a fragment inside a running thread is an answer, never an opener for another thread', async () => {
    const e = await make();
    say(e, OPEN);
    const at = idOf(e)?.id;
    say(e, 'dans un petit restaurant');
    expect(idOf(e)?.id).toBe(at);
  });
  it('"no" with words of its own is not the plain no of a yes/no question', async () => {
    const e = await make();
    say(e, OPEN);
    say(e, 'une pizza');
    say(e, 'non, pas trop cher');
    expect(idOf(e)).toBeDefined();
  });
  it('a negated opening gets no positive question and no thread', async () => {
    const e = await make();
    const t = say(e, 'je cuisine pas beaucoup');
    expect(idOf(e)).toBeUndefined();
    expect(t.lines[0]!.text).not.toMatch(/[!！]/);
  });
});
