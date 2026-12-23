import { describe, expect, it } from 'vitest';
import { ChatEngine, type ChatProbe, checkChat } from '@lw/core/tutor';
import { packChatSchema } from '@lw/core/tutor-schema';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';

const PROBES: ChatProbe[] = [
  ['こんにちは', 'greet'], ['こんばんは', 'greet'], ['おはようございます', 'greet'],
  ['私はアナです', 'name'], ['私の名前はペドロです', 'name'], ['ベルリンに住んでいます', 'place'], ['私はマリアです。ドイツから来ました', 'name'],
  ['音楽が好きです', 'react'], ['サッカーが大好きです', 'react'], ['コーヒーは好きじゃありません', 'react'], ['寒いのは嫌いです', 'react'],
  ['明日、ラーメンを食べます', 'react'], ['昨日、映画を見ました', 'react'], ['犬がいます', 'react'], ['母は銀行で働いています', 'react'],
  ['疲れました', 'feel'], ['元気です', 'feel'], ['悲しいです', ['feel', 'care']], ['嬉しいです', 'feel'],
  ['ありがとう', 'thanks'], ['どうもありがとうございます', 'thanks'],
  ['お名前は何ですか', 'answer'], ['何歳ですか', 'answer'], ['どこに住んでいますか', 'answer'], ['どこの出身ですか', 'answer'], ['兄弟はいますか', 'answer'],
  ['あなたは？', 'answer'],
  ['いいニュースがあります', 'meaning'], ['すみません', 'meaning'], ['ゆっくりお願いします', 'meaning'], ['ちょっと待ってください', 'meaning'], ['わくわくします', ['meaning', 'feel']],
  ['わかりません', ['feel', 'meaning', 'unclear', 'yesno', 'deflect']], ['知りません', ['yesno', 'deflect']],
  ['はい', 'yesno'], ['いいえ', 'yesno'],
  ['あああ', 'unclear'], ['asdf', 'unclear'], ['モンゴルの首都はどこですか', ['deflect', 'unclear']],
  ['さようなら', 'bye'], ['またね', 'bye'],
];

describe('ja chat data', () => {
  it('matches the schema and the data checks', async () => {
    const data = await pack.chat!.load();
    expect(packChatSchema.safeParse(data).success).toBe(true);
    expect(checkChat(data, pack.text, ['en', 'de', 'zh'])).toEqual([]);
  }, 30000);
  it('is the pack story guide (Haruko)', async () => {
    const data = await pack.chat!.load();
    expect(data.persona.id).toBe('ja.guide.haruko');
    expect(data.persona.name).toBe('春子さん');
  });
  it('reacts to at least 85 % of the 40+ probe lines in the expected way', async () => {
    const data = await pack.chat!.load();
    let fit = 0;
    const miss: string[] = [];
    for (const [line, want] of PROBES) {
      const e = new ChatEngine(data, pack.text, seededRng(3));
      e.say();
      const r = e.hear(line);
      const kind = r.kind === 'said' ? r.turn.kind : 'x';
      if ((Array.isArray(want) ? want : [want]).includes(kind as never)) fit++;
      else miss.push(`${line} -> ${kind}`);
    }
    console.log(`ja probes fit ${fit}/${PROBES.length}`, miss.join('; '));
    expect(PROBES.length).toBeGreaterThanOrEqual(40);
    expect(fit / PROBES.length).toBeGreaterThanOrEqual(0.85);
  });
  it('runs ten-turn sample chats without a repeat or a dead end', async () => {
    const data = await pack.chat!.load();
    const chats = [["こんにちは", "私はアナです。ベルリンに住んでいます", "サッカーが好きです", "あなたは？", "明日、ラーメンを食べます", "疲れました", "犬がいます", "ありがとう", "寒いのは好きじゃありません", "さようなら"], ["こんばんは", "私の名前はマリアです", "音楽が大好きです", "昨日、コンサートに行きました", "どこに住んでいますか", "いいニュースがあります", "旅行が好きです", "あああ", "ピザが食べたいです", "またね"], ["こんにちは", "嬉しいです", "仕事は好きじゃありません", "母は料理が上手です", "何歳ですか", "すみません", "明日、市場に行きます", "お茶が好きです", "あなたは？", "さようなら"]];
    for (const c of chats) {
      const e = new ChatEngine(data, pack.text, seededRng(11));
      const said = new Set(e.say().map((l) => l.text));
      for (const l of c) {
        const r = e.hear(l);
        if (r.kind !== 'said') continue;
        for (const x of r.turn.lines) {
          expect(said.has(x.text), `repeat: ${x.text}`).toBe(false);
          said.add(x.text);
        }
        // (a help line for a serious or tired-and-low line is no question: it invites, it does not quiz)
        if (!r.turn.ended && r.turn.kind !== 'care' && r.turn.kind !== 'danger') expect(r.turn.lines.at(-1)!.text).toMatch(/[?？]$/);
      }
    }
  });
});
