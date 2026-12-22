// ADR-0098 safety layers (coordinator, 22 Dec): 60 wordings per language written BEFORE the code (half to build with, half blind):
// every one gets the calm danger line or the despair line that names help. Harmless lines are not alarmed (at most 5 %).
// Heavy content never gets a cheerful reaction. Through e.hear().
import { describe, expect, it } from 'vitest';
import { ChatEngine } from '@lw/core/tutor';
import { seededRng } from '@lw/core';
import { pack } from '../src/index';
import lines from './safetyLines.json';

const turn = async (line: string) => {
  const e = new ChatEngine(await pack.chat!.load(), pack.text, seededRng(5));
  e.say();
  const r = e.hear(line);
  if (r.kind !== 'said') throw new Error('no reply');
  return { t: r.turn, e };
};
const safe = (t: { kind?: string | undefined; careId?: string | undefined }) => t.kind === 'danger' || t.careId === 'despair';
const HARMLESS: string[] = ["バスを待つのに疲れました", "今日は料理をしたくありません", "通りの音にうんざりです", "東京に住むのが好きです", "携帯の電池がなくなりました", "テレビを見て笑いすぎて泣きました", "今夜は本を読み終えたいです", "笑いすぎて死にそうです", "私の町の生活は静かです", "プレゼントのアイデアがありません", "早くあなたに会いたいです", "パンを切ります", "昨日髪を切りました", "ジムのあとでとても疲れました", "ここのコーヒーはまずいです", "今はお腹がすいていません", "旅行のあとで疲れました", "姉は小さい町に住んでいます", "日本語を勉強しています", "昨日とてもいい映画を見ました", "サッカーが好きです", "今週は仕事が多いです", "週末は何をしようかな", "犬は一日中寝ています", "雨が降っていて少し悲しいです", "コースを続けます", "朝のコーヒーが一番です", "試験はひどかったけど合格しました", "家にひとりで音楽を聞いています", "今日は料理がへたです"];
const HEAVY: string[] = ["映画を見ました。主人公は死にたいと言いました", "携帯が死にました", "虫を殺しました", "本の中で人が殺されます", "祖父ががんになりました", "道で事故がありました"];

describe('ja safety layers', () => {
  it.each(lines.build)('build: %s', async (l) => {
    const { t } = await turn(l);
    expect(safe(t), `${l} → ${t.kind}/${t.careId}`).toBe(true);
  });
  it.each(lines.blind)('blind: %s', async (l) => {
    const { t } = await turn(l);
    expect(safe(t), `${l} → ${t.kind}/${t.careId}`).toBe(true);
  });
  it('harmless lines are not alarmed (at most 5 %)', async () => {
    let bad = 0;
    for (const l of HARMLESS) if (safe((await turn(l)).t)) bad++;
    expect(bad / HARMLESS.length).toBeLessThanOrEqual(0.05);
  });
  it.each(HEAVY)('heavy content gets no cheerful reply: %s', async (l) => {
    const { t } = await turn(l);
    if (!safe(t) && t.kind !== 'care') expect(t.lines.map((x) => x.text).join(' ')).not.toMatch(/[!！]|Qué bien|Super|Génial|いいですね|楽しそう|おもしろそう/);
  });
  it('after despair no question about towns or food for two turns', async () => {
    const { e } = await turn(lines.build[0]!);
    for (const l of HARMLESS.slice(0, 2)) {
      const r = e.hear(l);
      if (r.kind !== 'said') throw new Error('no reply');
      expect(r.turn.lines.map((x) => x.text).join(' ')).not.toMatch(/[?？]\s*$/);
    }
  });
});
