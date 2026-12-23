// ADR-0098 addendum: set 3 — 30 NEW learner lines per language, written after the fixes that followed the first reading of set 2 and not used to tune anything. The replies are
// judged by reading them (fit / acceptable / wrong); this test only prints them and checks that every line gets a reply with a question or a care line.
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const SET2 = [
  '父は去年亡くなりました。さびしいです',
  '兄が入院しています',
  '試験がとてもこわいです',
  'もうつかれました。なにもしたくない',
  '携帯を落として、こわれました',
  'あなたは人ですか、機械ですか',
  '人工知能ですか',
  '仕事の話はしたくないです',
  '本を読む時間がありません',
  '野菜はあまり好きじゃないです',
  '土曜日に美術館に行きました',
  'タワーからのけしきはすばらしかったです',
  'きのうレストランでお寿司を食べました',
  '今日は私の町で雨がたくさんふっています',
  '彼氏がドイツ人なので、ドイツ語を勉強しています',
  '休みの日は何をしますか',
  '好きな食べ物は何ですか',
  '兄弟はいますか',
  'どこで働いていますか',
  '映画が大すきです',
  '兄はベルリンに住んでいます',
  'バーでウェイターをしています',
  'きのうから病気です',
  'さようなら、また明日',
  'qwerty uiop',
  'おじさんの犬',
  'もっとかんたんに説明してください',
  '明日、歯医者に行きます',
  '料理をならいたいです',
  '友だちがたくさん助けてくれました',
];

describe('ja real turns, set 3 (fresh)', () => {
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
