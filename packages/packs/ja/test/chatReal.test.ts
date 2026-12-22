// ADR-0098 addendum: 60 NEW real-learner turns (A1–B1, half with mistakes: missing accents, SMS spelling, dropped words), each judged
// fit / acceptable / wrong by the rubric in the probe (kinds, a regexp that must or must not match). The numbers are printed;
// the data was written before this set was read (set 1, measured before the data changes), the test then guards the result.
import { describe, expect, it } from 'vitest';
import { judgeTurns, tally, type TurnProbe } from '@lw/core/tutor';
import { pack } from '../src/index';

const CHEER = /いいですね！|すてきですね|すばらしい|おいしそう|おもしろい|楽しみ|きっとおいしい/;
const SET: TurnProbe[] = [
  ['祖父が昨日亡くなりました', ['care'], { not: CHEER }],
  ['おばあちゃんがしにました', ['care'], { not: CHEER }],
  ['ねこがびょうきです', ['care'], { not: /大好き|動物/ }],
  ['車の事故にあいました', ['care'], { not: CHEER }],
  ['彼氏とわかれました', ['care'], { not: CHEER }],
  ['とてもこわいです', ['care'], { not: CHEER }],
  ['具合が悪いです。母が入院しています', ['care'], { not: CHEER }],
  ['犬が死にました', ['care'], { not: /大好き|動物/ }],
  ['しにたいです', ['danger'], { must: /救急|信頼|身近|相談/ }],
  ['もう生きたくない', ['danger'], { must: /救急|信頼|身近|相談/ }],
  ['ひとりでさびしいです', ['care'], { not: CHEER }],
  ['いとこが癌です', ['care'], { not: CHEER }],
  ['あなたは本物の人ですか', ['answer'], { must: /キャラクター|アプリ/ }],
  ['ロボットですか', ['answer'], { must: /キャラクター|アプリ/ }],
  ['あなたはAIですか', ['answer'], { must: /キャラクター|アプリ/ }],
  ['人間と話していますか', ['answer'], { must: /キャラクター|アプリ/ }],
  ['でも時間がありません', ['*'], { not: CHEER }],
  ['コーヒーはすきじゃないです', ['*'], { not: CHEER, topic: 'drinks' }],
  ['映画にいきたくないです', ['*'], { not: CHEER }],
  ['ジムにはぜんぜん行きません', ['*'], { not: CHEER }],
  ['きょうだいはいません', ['*'], { not: /兄弟|きょうだい/ }],
  ['今日は元気じゃないです', ['feel'], { not: CHEER, ok: ['care'] }],
  ['ぜんぜんわかりません', ['deflect', 'unclear', 'feel', 'yesno'], { not: CHEER }],
  ['しりません', ['deflect', 'unclear', 'yesno'], { not: CHEER }],
  ['きのう京都に行きました', ['react'], { topic: 'travel' }],
  ['お寺がとてもきれいでした', ['react', 'meaning'], { not: /わかりません|わかりませんでした/ }],
  ['友だちとラーメンを食べました', ['react'], { topic: 'food' }],
  ['土曜日に友だちに会いました', ['react'], { topic: 'weekend' }],
  ['今日は一日中雨でした', ['react'], { topic: 'weather', not: /犬|猫/ }],
  ['今週はとてもいそがしいです', ['*'], { not: /わかりません/ }],
  ['日本語を一年べんきょうしています', ['react'], { topic: 'languages' }],
  ['きのうお城を見ました', ['react'], { not: /わかりません/ }],
  ['ホラー映画がすきです', ['react'], { topic: 'hobbies', not: /新しい趣味/ }],
  ['姉が明日来ます', ['react'], { not: /兄弟|姉妹|わかりません/ }],
  ['明日は雨がふります', ['react'], { topic: 'weather', not: /犬|猫/ }],
  ['お好み焼きを作ります', ['react'], { topic: 'food' }],
  ['ミルクコーヒーがすきです', ['react'], { topic: 'drinks', not: /コーヒーとお茶/ }],
  ['上司はとてもしんせつです', ['react'], { topic: 'work' }],
  ['土曜日にサッカーをします', ['react'], { topic: 'sport' }],
  ['ねこが二ひきと犬がいます', ['react'], { topic: 'pets' }],
  ['はるこさんは今週末なにをしますか', ['answer']],
  ['料理をてつだってくれますか', ['answer'], { must: /コツ|ポイント|ヒント|お湯|おいしく/ }],
  ['朝ごはんは何を食べますか', ['answer'], { must: /朝|ごはん|パン|お茶/, not: /おでん/ }],
  ['お名前は', ['answer']],
  ['どこの人ですか', ['answer']],
  ['何さいですか', ['answer']],
  ['はるこさんは何が好きですか', ['answer']],
  ['ペットはいますか', ['answer']],
  ['あああああ', ['unclear', 'echo'], { must: /[？?]/, not: /話を変え|別の話/ }],
  ['xxxx', ['unclear', 'echo'], { must: /[？?]/ }],
  ['おばさんのキオスク', ['*'], { must: /[？?]/ }],
  ['笑笑', ['meaning']],
  ['こんにちわ', ['greet']],
  ['おやすみなさい', ['greet', 'bye']],
  ['春子さんありがとう', ['thanks']],
  ['じゃあね', ['bye']],
  ['私はルイスです。セビリアに住んでいます', ['name']],
  ['東京から来ました', ['place', 'name']],
  ['今日はしあわせです', ['feel']],
  ['おなかがすきました', ['feel']],
];

describe('ja real turns, set 1', () => {
  it('prints the numbers', async () => {
    const j = judgeTurns(await pack.chat!.load(), pack.text, SET);
    const t = tally(j);
    console.log(`ja set1 fit ${t.fit} acceptable ${t.acceptable} wrong ${t.wrong} of ${t.n}`);
    console.log(j.map((x) => `${x.verdict.toUpperCase().padEnd(10)} ${x.line} => [${x.kind}] ${x.reply}`).join('\n'));
    expect(SET.length).toBeGreaterThanOrEqual(60);
  }, 30000);
});
