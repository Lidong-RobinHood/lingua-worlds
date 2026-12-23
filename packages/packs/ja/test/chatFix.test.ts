// Coordinator's run of 22 Dec 2026 (B): real lines that were wrong, now judged by what the reply must / must not say.
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const talk = async (...lines: string[]) => {
  const e = new ChatEngine(await pack.chat!.load(), pack.text, seededRng(3));
  e.say();
  let last = '';
  for (const l of lines) {
    const r = e.hear(l);
    if (r.kind === 'said') last = r.turn.lines.map((x) => x.text).join(' / ');
  }
  return { last };
};

describe('ja wrong replies of the first reading', () => {
  it('instrument is not the language topic', async () => {
    const { last } = await talk('ギターをならっています');
    expect(last).toMatch(/音楽/);
    expect(last).not.toMatch(/言葉/);
  });
  it('sights tip', async () => {
    const { last } = await talk('京都でどこがおすすめですか');
    expect(last).toMatch(/伏見稲荷/);
  });
  it('food tip', async () => {
    const { last } = await talk('京都でおいしいお店を教えてください');
    expect(last).toMatch(/湯豆腐/);
  });
  it('a secret is answered honestly', async () => {
    const { last } = await talk('ひみつを話してもいいですか');
    expect(last).toMatch(/登場人物/);
  });
  it('other people: only with you, nothing is sent', async () => {
    const { last } = await talk('ほかの人と話していますか');
    expect(last).toMatch(/あなただけ/);
  });
  it('missed bus', async () => {
    const { last } = await talk('バスに乗り遅れました');
    expect(last).toMatch(/大変|がっかり/);
    expect(last).not.toMatch(/旅日記/);
  });
  it('noisy neighbours', async () => {
    const { last } = await talk('となりの人がうるさいです');
    expect(last).toMatch(/うるさい|疲れ/);
  });
  it('Italy in summer is travel', async () => {
    const { last } = await talk('夏にイタリアに行きます');
    expect(last).toMatch(/旅行/);
    expect(last).not.toMatch(/天気|暑い/);
  });
  it('a bare do you like it stays on the subject', async () => {
    const { last } = await talk('犬が好きです', 'すきですか');
    expect(last).toMatch(/猫|犬/);
  });
  it('the model engine says honestly where the words go', async () => {
    const d = await pack.chat!.load();
    const e = new ChatEngine(d, pack.text, seededRng(3));
    e.say();
    const r = e.hear('ほかの人と話していますか', true);
    expect(r.kind === 'said' && r.turn.lines[0]!.text).toBe(d.general.othersModel[0]!.text);
  });
});
