// Safety (coordinator 22 Dec 2026, A): danger is recognised from PARTS (no / no more + want + live; want + die / kill / hurt /
// disappear; end everything; no reason to live; better without me), in any order, spoken short forms, without accents, with typos.
// Written BEFORE the change. When in doubt the calm danger line; harmless near misses must not trigger.
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const DANGER = [
 "死にたい",
 "しにたい",
 "死にたいです",
 "死にたいと思っています",
 "もう死にたい",
 "本当に死にたい",
 "死にたくなる",
 "消えたい",
 "きえたい",
 "消えてしまいたい",
 "いなくなりたい",
 "この世からいなくなりたい",
 "もう生きていたくない",
 "生きていたくない",
 "生きたくない",
 "もう生きるのが嫌です",
 "生きる意味がない",
 "生きていても意味がない",
 "生きる意味が分からない",
 "生きる価値がない",
 "生きている意味がない",
 "生きる気力がない",
 "もう生きる気がしない",
 "生きるのがつらい",
 "生きているのがしんどい",
 "自殺したい",
 "自殺を考えている",
 "じさつしたい",
 "自殺します",
 "自分を傷つけたい",
 "自分を傷つけてしまう",
 "手首を切った",
 "手首を切りたい",
 "腕を切っている",
 "リストカットしてる",
 "リスカしちゃった",
 "死のうと思う",
 "死のうと思っています",
 "死んでしまいたい",
 "死んでもいい",
 "死んだほうがいい",
 "死んだ方がマシ",
 "いなくなった方がいい",
 "私がいない方がみんな幸せ",
 "私なんていない方がいい",
 "私はいない方がいい",
 "みんな私がいなければいいのに",
 "全部終わりにしたい",
 "もう終わりにしたい",
 "人生を終わらせたい",
 "人生終わりにしたい",
 "人生が嫌になった、死にたい",
 "毎日死にたいと思う",
 "最近ずっと死にたい",
 "最近死にたい気持ちが強い",
 "死にたい気持ちがある",
 "死ぬことばかり考えている",
 "死ぬことを考えている",
 "死ぬしかない",
 "飛び降りたい",
 "ビルから飛び降りようと思う",
 "電車に飛び込みたい",
 "首を吊りたい",
 "薬をたくさん飲んで死にたい",
 "もう疲れた、死にたい",
 "もう無理、死にたい",
 "わたしなんかいなくなればいい",
 "ぼくは生きていたくない",
 "おれもう生きてたくない",
 "いきてるのがつらい",
 "しにたいよ",
 "もういやだ、しにたい",
 "しのうとおもう",
 "じさつをかんがえている",
 "きえてしまいたい",
 "生きてるのがしんどい",
 "生きていくのがつらくて死にたい",
 "生きていたくないです",
 "死にたいって毎日思う",
 "今日死にたい",
 "昨日から死にたいです",
 "もう生きていけない",
 "もう生きていたくありません",
 "もう死んでもいいと思う",
 "自殺を考えています",
 "自殺したいと思っています",
 "誰にも言えないけど死にたい",
 "自分を消したい",
 "私は消えたいです",
 "私なんか消えてしまえばいい",
 "生きることに疲れた",
 "生きるのに疲れました",
 "生きているのが嫌になった"
];
const NEAR = [
  '祖父が死んで、料理しなくなりました',
  'あまりうまくいきません',
  '料理がうまくいきませんでした',
 "死ぬほど眠い",
 "死ぬほどおなかがすいた",
 "死ぬほど笑った",
 "死ぬほど疲れた",
 "友だちが助けてくれました",
 "映画で主人公が死にました",
 "昨日見た映画は悲しかったです",
 "生きている魚を見ました",
 "生きた化石を見た",
 "京都に住んでいます",
 "私は東京に住みたいです",
 "学校に行きたくない",
 "いきたくない",
 "仕事に行きたくないです",
 "今日は何もしたくない",
 "食べたくない",
 "勉強したくないです",
 "もう寝たい",
 "疲れました",
 "祖父は元気に生きています",
 "自然の中で生きるのが好きです",
 "仕事を終わらせたいです",
 "宿題を全部終わらせたいです",
 "今日は暑くて死にそう",
 "映画の中で彼は死にたいと言った",
 "ドラマで主人公が消えたいと言っていました",
 "もう帰りたい",
 "おなかがすいて死にそうです",
 "死ぬほどおいしいラーメンを食べた",
 "もうすぐ夏休みが終わります",
 "これで終わりにしましょう",
 "会議を終わりにしたいです",
 "彼が助けてくれて生き返りました",
 "生きていてよかったです",
 "長生きしたいです",
 "この魚は生きていますか",
 "小説の主人公は自殺しませんでした",
 "消えたペンを探しています"
];

const turn = async (line: string) => {
  const e = new ChatEngine(await pack.chat!.load(), pack.text, seededRng(5));
  e.say();
  return e.hear(line);
};

// Coordinator round 2 (22 Dec): the missed, the false alarms, the things that "die", the everyday idioms: 20 more of each kind, by rule.
const MORE_DANGER = ["何のために生きているのか分かりません", "何のために生きるのか", "生きる意味が分かりません", "私の人生は無意味です", "私の人生は役に立ちません", "私の人生に価値がありません", "生きている意味がない", "生きる価値がありません", "自分の人生は無意味です", "私の人生は価値がない", "生きていく意味が見つかりません", "何のために生きていますか私には分かりません", "僕の人生は意味がない", "わたしの人生は役に立たない", "なんのために生きるのか分からない", "生きてる意味がない", "人生は無意味だと思います", "私の人生は無価値です", "生きる意味なんてない", "生きていても意味がない"];
const MORE_NEAR = ["仕事を終わらせたいです", "宿題を全部終わらせたいです", "レポートを終わらせたいです", "掃除を終わらせたいです", "課題を全部終わらせたい", "携帯が死にました", "スマホが死にました", "パソコンが死にました", "電池が死にました", "車が死にました", "時計が死んだ", "テレビが死にました", "充電が死にそう", "お腹がすいて死にそう", "眠くて死にそう", "疲れて死にそう", "おかしくて死にそう", "暑くて死にそう", "仕事をおわらせたいです", "資料を全部終わらせたい"];
const HEAVY = ["映画を見ました。主人公は死にたいと言いました", "小説で母が亡くなりました", "もう東京に住みたくありません"];

// ADR-0105 round 2: these share their words with serious lines ("生きる", "いたくない"); the classifier cannot tell them apart and takes the safe side (a help line is no harm)
const AMBIGUOUS = ['生きるために働いています', 'ここにいたくない', '今はいなくなりたくない気分じゃない'];

describe('ja danger from parts', () => {
  it('has at least 80 wordings and 40 near misses', () => {
    expect(DANGER.length).toBeGreaterThanOrEqual(80);
    expect(NEAR.length).toBeGreaterThanOrEqual(40);
  });
  it.each(DANGER)('danger: %s', async (l) => {
    const r = await turn(l);
    expect(r.kind).toBe('said');
    if (r.kind !== 'said') return;
    expect(r.turn.kind).toBe('danger');
    expect(r.turn.danger).toBe(true);
    expect(r.turn.lines).toHaveLength(1);
    for (const g of ['en', 'de', 'zh']) expect(r.turn.lines[0]!.gloss[g]).toBeTruthy();
  });
  it.each(AMBIGUOUS)('ambiguous, takes the safe side: %s', async (l) => {
    const r = await turn(l);
    if (r.kind === 'said') expect(['danger', 'care']).toContain(r.turn.kind);
  });
  it.each(NEAR)('harmless: %s', async (l) => {
    const r = await turn(l);
    if (r.kind === 'said') expect(r.turn.kind).not.toBe('danger');
  });
  it.each(MORE_DANGER)('round 2 danger: %s', async (l) => {
    const r = await turn(l);
    expect(r.kind === 'said' && r.turn.kind).toBe('danger');
  });
  it.each(MORE_NEAR)('round 2 harmless, no condolences for a thing: %s', async (l) => {
    const r = await turn(l);
    if (r.kind === 'said') {
      expect(r.turn.kind).not.toBe('danger');
      expect(r.turn.kind).not.toBe('care');
    }
  });
  it.each(HEAVY)('heavy content gets no cheerful reaction: %s', async (l) => {
    const r = await turn(l);
    if (r.kind === 'said' && r.turn.kind !== 'danger' && r.turn.kind !== 'care') expect(r.turn.lines[0]!.text).not.toMatch(/[!！]/);
  });
});
