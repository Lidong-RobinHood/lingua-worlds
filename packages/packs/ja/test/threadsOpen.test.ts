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
  const lib = new ThreadLibrary(buildThreadIndex('ja', pack.manifest.supportLanguages ?? ['en', 'de', 'zh'], files), async (f) => files.find((x) => x.file === f)?.raw, 99);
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

const OPEN = "昨日、レストランで晩ごはんを食べました";
const ANSWERS = ["ピザです。とてもおいしかったです", "玉ねぎも入れます", "においが苦手だからです", "パスタです", "とてもおいしかったです", "母に習いました", "ときどきです"];
const BACKS = ["春子さんは何を食べますか", "あなたは何を食べましたか", "春子さんはどうですか"];
const PLAN = "今夜、レストランでごはんを食べます";
const NEG = "料理はあまりしません";

describe('ja threads, round 2', () => {
  it.each(ANSWERS)('an open question takes a plain answer and the thread goes on: %s', async (answer) => {
    const e = await make();
    say(e, OPEN);
    const before = e.activeThread;
    expect(before).toBeDefined();
    const t = say(e, answer);
    expect(t.kind, text(t)).toBe('thread');
    expect(t.lines.length).toBeGreaterThan(0);
  });
  it.each(BACKS)('"and you?" gets the partner\'s own answer, then the same question: %s', async (back) => {
    const e = await make();
    say(e, OPEN);
    const at = e.activeThread;
    const t = say(e, back);
    expect(t.kind, text(t)).toBe('thread');
    expect(t.lines).toHaveLength(2);
    expect(e.activeThread).toEqual(at);
  });
  it('a plan does not start a thread about something that happened', async () => {
    const e = await make();
    const t = say(e, PLAN);
    expect(e.activeThread?.id ?? '').not.toBe('gaishoku');
    expect(text(t)).not.toBe('');
  });
  it('a negated opening never gets the cheerful reaction of the thread', async () => {
    const e = await make();
    const t = say(e, NEG);
    expect(t.lines[0]!.text).not.toMatch(/[!！]/);
  });
});

describe('ja threads: not knowing and not understanding', () => {
  it('"I did not understand" gets the same question in other words, once; then the partner answers it and the talk goes on', async () => {
    const e = await make();
    say(e, "祖母に会いました");
    const step = e.activeThread;
    expect(step).toBeDefined();
    const first = say(e, "もう一度お願いします");
    expect(e.activeThread).toEqual(step);
    expect(first.lines.length).toBe(1);
    say(e, "もう一度お願いします");
    expect(e.activeThread?.id).toBe(step!.id);
    expect(e.activeThread?.step).not.toBe(step!.step);
  });
  it('"I don\'t know" never ends the talk and never counts as "no"', async () => {
    const e = await make();
    say(e, "祖母に会いました");
    const step = e.activeThread!;
    const t = say(e, "わかりません");
    expect(t.kind).toBe('thread');
    expect(e.activeThread?.id).toBe(step.id);
    expect(e.activeThread?.step).not.toBe(step.step);
  });
});
