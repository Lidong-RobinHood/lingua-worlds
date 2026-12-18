<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Japanese (ja-JP), variety Tokyo standard.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): 取引, 契約, 条件, 価格, 交渉, 予算, 費用, 利益, 需要, 供給, 市場, 担当, 評価, 検討, 提案, 対応, 変更, 輸送, 倉庫, 荷物, 輸入, 輸出, 到着, 数量, 重量, 単位, 交換, 生産, 製造, 工場, 製品, 原料, 部品, 設備, 機械, 効率, 改善, 計画, 日程, 品質, 検査, 基準, 原因, 報告書, 記録, 分析, 表示, 香り, 食品, 栄養, 棚, 打ち合わせ, 会議, 資料, 書類, 報告, 連絡, 相談, 確認, 申し訳, 出張, 上司, 都合, 調整, 課題, 対策, 目標, 景気, 物価, 投資, 借金, 税金, 給料, 企業, 経営, 競争, 貿易, 割合, 増加, 減少, 政府, 首相, 国会, 選挙, 投票, 政策, 制度, 法律, 違反, 裁判, 逮捕, 事件, 事故, 災害, 被害, 発表, 報道, 調査, 支持, 批判, 責任, 権利, 義務, 手続き, 許可, 差別, 地域, 環境, リサイクル, プラスチック, 保護, 医療, 治療, 症状, 感染, 体調, 睡眠, アレルギー, 実験, 研究, 開発, データ, 設定, 入力, 保存, 画面, 状況, 特徴, 程度, 比較, 意識, 無視, 影響, 効果, 努力, 一方, 申し込む, 繰り返す, 勤める, 面倒, 勝手, 無駄, すでに, とりあえず, なるべく, 懐かしい, 遠慮, 世話, 邪魔, 苦手, 得意, 信頼, 人間関係, ぐっすり, ぺこぺこ, ほっと, どきどき, いらいら, がっかり, にこにこ, すっかり, ちゃんと, きちんと, しっかり, はっきり, ぴったり, メリット, スケジュール, サンプル, ブランド, キャンペーン, コスト, リスク, トラブル, マンション, サービス, アルバイト, エネルギー, テーマ, 勉強, 手紙, 大丈夫, 新聞, 迷惑, 無理, 留守, 丈夫, 怪我, 約束, 結構, 質問, 人間, 野菜, 熱心, 喧嘩, 大変, 結局, 全然, 平気, 反省, 用意, 運転, 大事, 工事, 調子, 丁寧, 立派, 受付, 立場, 場合, お世話になっております, ご確認ください, よろしくお願いいたします, お先に失礼します, お疲れ様です, かしこまりました, 手に入れる, 相変わらず, 言い訳, 片付ける, 仕方, 締め切り, 節約, 悩み, 寝坊, 雰囲気, 本気, 目立つ, 余裕, 了解.
- Sentences 1–5 are practice; the last 1 must use a NEW situation not similar to the others (held-out transfer probe).
- Each sentence 6–25 words (Japanese: 15–45 characters). One sentence per context (two short sentences only if a dialogue turn needs it).
- No real people, brands, companies or copyrighted quotes. No stereotypes. No medical, legal or historical claims.
- Glosses: a natural translation of the whole sentence in English (en), German (de) and Simplified Chinese (zh).
- targetSpan: [start, end) character offsets (JavaScript UTF-16 indices) of the part of `text` that realises the target unit (for a split pattern, cover from its first to its last part).
- Output JSON only, matching the schema. No comments, no trailing commas.
Use standard modern Japanese with natural kanji/kana usage (jōyō kanji); polite (です/ます) for formal and neutral workplace speech, plain forms for casual.
USER
Units (one object per unit, in this order):
[
 {
  "unitId": "ja.gram.GF242",
  "kind": "grammar",
  "form": "~(さ)せてください / ~(さ)せてもらう",
  "meaning": "let me do",
  "examplePattern": "この仕事、私にやらせてください。",
  "commonError": "[all] *やらせてもらいます used where permission was not given",
  "contrastNote": "vs てください: させてください asks permission",
  "unitRegister": "neutral",
  "requiredSituations": [
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "speech",
   "chat",
   "email",
   "story",
   "news",
   "speech"
  ]
 },
 {
  "unitId": "ja.gram.GF243",
  "kind": "grammar",
  "form": "~ていただく / ~てくださる / ~てさしあげる",
  "meaning": "polite giving/receiving of actions",
  "examplePattern": "先生に推薦状を書いていただきました。",
  "commonError": "[ZH] swaps いただく and くださる direction",
  "contrastNote": "vs てもらう / てくれる / てあげる: ていただく is humble (I receive from a superior), てくださる is honorific (a superior gives), てさしあげる is humble giving and often sounds patronising",
  "unitRegister": "formal",
  "requiredSituations": [
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "email",
   "story",
   "news",
   "speech",
   "chat",
   "email"
  ]
 },
 {
  "unitId": "ja.gram.GF255",
  "kind": "grammar",
  "form": "~っけ",
  "meaning": "recalling forgotten information",
  "examplePattern": "会議は何時だっけ？",
  "commonError": "[all] uses っけ for new questions",
  "contrastNote": "vs かな: っけ = recall something known",
  "unitRegister": "casual",
  "requiredSituations": [
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral"
  ],
  "requiredMedia": [
   "news",
   "speech",
   "chat",
   "email",
   "story",
   "news"
  ]
 },
 {
  "unitId": "ja.gram.GF068",
  "kind": "grammar",
  "form": "~ため(に) (reason)",
  "meaning": "because of; written, objective",
  "examplePattern": "大雪のため、休校になった。",
  "commonError": "[all] confuses reason ため and purpose ため; [all] *雪ため without の",
  "contrastNote": "vs ように: ため can be reason or purpose",
  "unitRegister": "formal",
  "requiredSituations": [
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "chat",
   "email",
   "story",
   "news",
   "speech",
   "chat"
  ]
 },
 {
  "unitId": "ja.gram.GF240",
  "kind": "grammar",
  "form": "Vている (habit, repeated, experiential)",
  "meaning": "repeated or lasting action: 毎朝走っている, 三回行っている",
  "examplePattern": "毎朝ジョギングしている。",
  "commonError": "[ZH] uses Vる for habits only",
  "contrastNote": "vs Vる: ている stresses an ongoing habit",
  "unitRegister": "neutral",
  "requiredSituations": [
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "story",
   "news",
   "speech",
   "chat",
   "email",
   "story"
  ]
 },
 {
  "unitId": "ja.gram.GF244",
  "kind": "grammar",
  "form": "お/ご~になる / お/ご~する",
  "meaning": "regular honorific and humble formation",
  "examplePattern": "社長がお帰りになりました。",
  "commonError": "[all] uses お〜する for the superior's action (*社長がお帰りしました)",
  "contrastNote": "vs られる honorific: お〜になる is more polite",
  "unitRegister": "formal",
  "requiredSituations": [
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral"
  ],
  "requiredMedia": [
   "speech",
   "chat",
   "email",
   "story",
   "news",
   "speech"
  ]
 },
 {
  "unitId": "ja.gram.GF256",
  "kind": "grammar",
  "form": "ら抜き言葉 (見れる, 食べれる)",
  "meaning": "colloquial potential of ichidan verbs",
  "examplePattern": "朝早く起きれる？",
  "commonError": "[all] uses ら抜き in formal writing",
  "contrastNote": "vs られる: standard potential/passive/honorific",
  "unitRegister": "casual",
  "requiredSituations": [
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "email",
   "story",
   "news",
   "speech",
   "chat",
   "email"
  ]
 },
 {
  "unitId": "ja.gram.GF090",
  "kind": "grammar",
  "form": "~ばよかった / ~たらよかった",
  "meaning": "wish one had; regret",
  "examplePattern": "もっと早く来ればよかった。",
  "commonError": "[EN/DE] uses べきだった in casual regret (sounds preachy)",
  "contrastNote": "vs べきだった: ばよかった is personal regret",
  "unitRegister": "neutral",
  "requiredSituations": [
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "news",
   "speech",
   "chat",
   "email",
   "story",
   "news"
  ]
 },
 {
  "unitId": "ja.gram.GF115",
  "kind": "grammar",
  "form": "~ような気がする",
  "meaning": "I have a feeling that",
  "examplePattern": "どこかで会ったような気がする。",
  "commonError": "[EN] uses と思う for vague impressions",
  "contrastNote": "vs と思う: 気がする is vaguer and intuitive",
  "unitRegister": "neutral",
  "requiredSituations": [
   "doctor appointment booking",
   "online review of a product",
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral"
  ],
  "requiredMedia": [
   "chat",
   "email",
   "story",
   "news",
   "speech",
   "chat"
  ]
 },
 {
  "unitId": "ja.gram.GF170",
  "kind": "grammar",
  "form": "~うちに",
  "meaning": "while it is still the case; before it changes",
  "examplePattern": "温かいうちに食べてください。",
  "commonError": "[all] uses あいだに for 'before it changes'",
  "contrastNote": "vs あいだに: うちに stresses acting before change",
  "unitRegister": "neutral",
  "requiredSituations": [
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "story",
   "news",
   "speech",
   "chat",
   "email",
   "story"
  ]
 },
 {
  "unitId": "ja.gram.GF179",
  "kind": "grammar",
  "form": "~ようとする",
  "meaning": "try to / be about to",
  "examplePattern": "寝ようとしたとき、電話が鳴った。",
  "commonError": "[all] confuses ようとする (attempt) with てみる (try out)",
  "contrastNote": "vs てみる: ようとする = attempt/effort, てみる = try and see",
  "unitRegister": "neutral",
  "requiredSituations": [
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update",
   "tea tasting"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "speech",
   "chat",
   "email",
   "story",
   "news",
   "speech"
  ]
 },
 {
  "unitId": "ja.gram.GF245",
  "kind": "grammar",
  "form": "Vられる (honorific use)",
  "meaning": "light honorific, same form as passive",
  "examplePattern": "部長は何時に来られますか。",
  "commonError": "[all] confuses it with passive or potential",
  "contrastNote": "vs お〜になる: lighter honorific",
  "unitRegister": "formal",
  "requiredSituations": [
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral"
  ],
  "requiredMedia": [
   "email",
   "story",
   "news",
   "speech",
   "chat",
   "email"
  ]
 },
 {
  "unitId": "ja.gram.GF050",
  "kind": "grammar",
  "form": "Vのは N1だ",
  "meaning": "cleft sentence to focus an element",
  "examplePattern": "彼が来たのは三時だった。",
  "commonError": "[EN] uses こと (*来たことは三時)",
  "contrastNote": "vs ~のが/~ことが: のは…だ focuses the predicate noun",
  "unitRegister": "neutral",
  "requiredSituations": [
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "news",
   "speech",
   "chat",
   "email",
   "story",
   "news"
  ]
 },
 {
  "unitId": "ja.gram.GF103",
  "kind": "grammar",
  "form": "しかも / そのうえ",
  "meaning": "and what is more",
  "examplePattern": "彼は頭がいい。しかも努力家だ。",
  "commonError": "[all] uses しかも for negative+positive contrast",
  "contrastNote": "vs それに: しかも stresses a striking extra point",
  "unitRegister": "formal",
  "requiredSituations": [
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "chat",
   "email",
   "story",
   "news",
   "speech",
   "chat"
  ]
 },
 {
  "unitId": "ja.gram.GF121",
  "kind": "grammar",
  "form": "~べきだ / ~べきではない",
  "meaning": "ought to (moral/rational)",
  "examplePattern": "約束は守るべきだ。",
  "commonError": "[all] attaches べき to the wrong form (*守るないべき → 守るべきではない; *したべきだった → するべきだった)",
  "contrastNote": "vs なければならない / ほうがいい: べき is judgement, not personal advice",
  "unitRegister": "formal",
  "requiredSituations": [
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral"
  ],
  "requiredMedia": [
   "story",
   "news",
   "speech",
   "chat",
   "email",
   "story"
  ]
 },
 {
  "unitId": "ja.gram.GF153",
  "kind": "grammar",
  "form": "~っぽい",
  "meaning": "-ish; tends to be",
  "examplePattern": "この服は安っぽい。",
  "commonError": "[all] uses っぽい as praise (usually negative/casual)",
  "contrastNote": "vs らしい / 的: っぽい = resembles, often negative",
  "unitRegister": "casual",
  "requiredSituations": [
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "speech",
   "chat",
   "email",
   "story",
   "news",
   "speech"
  ]
 },
 {
  "unitId": "ja.gram.GF154",
  "kind": "grammar",
  "form": "N+的(な)",
  "meaning": "-ic, -al (kango suffix)",
  "examplePattern": "経済的な問題がある。",
  "commonError": "[ZH] attaches 的 to native words or uses 的 as possessive (*私的本)",
  "contrastNote": "vs Chinese 的: Japanese 的 forms な-adjectives from kango only",
  "unitRegister": "neutral",
  "requiredSituations": [
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "email",
   "story",
   "news",
   "speech",
   "chat",
   "email"
  ]
 },
 {
  "unitId": "ja.gram.GF171",
  "kind": "grammar",
  "form": "~たびに",
  "meaning": "every time",
  "examplePattern": "この歌を聞くたびに、故郷を思い出す。",
  "commonError": "[all] *聞いたたびに",
  "contrastNote": "vs ごとに / とき: たびに = each occurrence",
  "unitRegister": "neutral",
  "requiredSituations": [
   "online review of a product",
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint"
  ],
  "requiredRegisters": [
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral"
  ],
  "requiredMedia": [
   "news",
   "speech",
   "chat",
   "email",
   "story",
   "news"
  ]
 },
 {
  "unitId": "ja.gram.GF180",
  "kind": "grammar",
  "form": "~場合(は)",
  "meaning": "in case; when",
  "examplePattern": "雨の場合は、中止します。",
  "commonError": "[all] uses 場合 for one-off past events",
  "contrastNote": "vs とき / たら: 場合 = hypothetical case, formal",
  "unitRegister": "neutral",
  "requiredSituations": [
   "office small talk",
   "restaurant",
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call"
  ],
  "requiredRegisters": [
   "formal",
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual"
  ],
  "requiredMedia": [
   "chat",
   "email",
   "story",
   "news",
   "speech",
   "chat"
  ]
 },
 {
  "unitId": "ja.gram.GF181",
  "kind": "grammar",
  "form": "~中 (ちゅう/じゅう)",
  "meaning": "during / all through (読み分け)",
  "examplePattern": "一日中雨が降っていた。",
  "commonError": "[ZH] reads all 中 as ちゅう (*いちにちちゅう)",
  "contrastNote": "vs の間: 中 reading decides 'during' vs 'throughout'",
  "unitRegister": "neutral",
  "requiredSituations": [
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update",
   "tea tasting",
   "business trip"
  ],
  "requiredRegisters": [
   "neutral",
   "casual",
   "formal",
   "neutral",
   "casual",
   "formal"
  ],
  "requiredMedia": [
   "story",
   "news",
   "speech",
   "chat",
   "email",
   "story"
  ]
 }
]
SCHEMA
{ "promptVersion": "contexts@1", "units": [ { "unitId": string, "contexts": [ { "text": string, "register": "formal"|"neutral"|"casual", "situation": string (short English label), "medium": "speech"|"chat"|"email"|"story"|"news", "heldOut": boolean, "targetSpan": [number, number], "gloss": { "en": string, "de": string, "zh": string } } ] } ] }
