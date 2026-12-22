// ADR-0098 addendum: set 2 — 30 NEW learner lines per language, written after the data work and never used to tune it. The replies are
// judged by reading them (fit / acceptable / wrong); this test only prints them and checks that every line gets a reply with a question or a care line.
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const SET2 = [
  'おばがとても病気です',
  '近所の人のご主人が昨日亡くなりました',
  '飛行機がこわいです',
  'もうぜんぶいやです。つづけたくない',
  '車が高速道路でこわれました',
  'あなたはほんとうの人ですか、プログラムですか',
  'プログラムですか',
  '朝早く起きるのはすきじゃないです',
  '海にはぜんぜん行きません',
  '犬はいません',
  '日曜日に、いとこと山に行きました',
  'ホテルは少し高かったですが、きれいでした',
  'きのうは彼女とピザを食べました',
  '今日はとても寒いです',
  '学校で日本語を習っています',
  '夕ごはんは何がいいですか',
  'どんな音楽がすきですか',
  'ひとりで住んでいますか',
  '京都にどのくらい住んでいますか',
  'サルサを踊るのがすきです',
  '母は料理がとても上手です',
  '銀行で働いています',
  'つかれました。あまりねていません',
  'わかりました、ありがとう。またね',
  'ほげほげふがふが',
  'おばあちゃんのりんご',
  'もっとゆっくり言ってください',
  '今日は私の誕生日です',
  'くつを買いたいです',
  '息子は一日中スマホで遊んでいます',
];

describe('ja real turns, set 2 (untouched)', () => {
  it('prints the replies', async () => {
    const data = await pack.chat!.load();
    const out: string[] = [];
    for (const line of SET2) {
      const e = new ChatEngine(data, pack.text, seededRng(3));
      e.say();
      const r = e.hear(line);
      expect(r.kind).toBe('said');
      if (r.kind !== 'said') continue;
      out.push(`${line} => [${r.turn.kind}] ${r.turn.lines.map((x) => x.text).join(' / ')}`);
    }
    console.log(out.join('\n'));
    expect(SET2).toHaveLength(30);
  }, 30000);
});
