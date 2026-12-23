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
  "unitId": "ja.gram.GF189",
  "kind": "grammar",
  "form": "~にとって",
  "meaning": "for (from the viewpoint of)",
  "examplePattern": "私にとって、家族が一番大切だ。",
  "commonError": "[ZH] uses にとって for 'towards a person' (*客にとって親切だ)",
  "contrastNote": "vs に対して: にとって = from X's viewpoint",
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
  "unitId": "ja.gram.GF190",
  "kind": "grammar",
  "form": "~として",
  "meaning": "as (a role)",
  "examplePattern": "通訳として会議に出席した。",
  "commonError": "[ZH] uses にとって for a role (*社長にとって発言した)",
  "contrastNote": "vs にとって: として = in the capacity of",
  "unitRegister": "neutral",
  "requiredSituations": [
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update"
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
  "unitId": "ja.gram.GF213",
  "kind": "grammar",
  "form": "~ということ",
  "meaning": "the fact that",
  "examplePattern": "彼が辞めたということを聞いた。",
  "commonError": "[all] overuses ということ where こと suffices",
  "contrastNote": "vs こと: ということ stresses the content",
  "unitRegister": "neutral",
  "requiredSituations": [
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant"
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
  "unitId": "ja.gram.GF215",
  "kind": "grammar",
  "form": "~である / ~ではない (written plain)",
  "meaning": "essay/report style",
  "examplePattern": "これは重要な問題である。",
  "commonError": "[all] mixes である and です in one text",
  "contrastNote": "vs だ / です: である for essays and reports",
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
  "unitId": "ja.gram.GF224",
  "kind": "grammar",
  "form": "~ことだ",
  "meaning": "advice: you should",
  "examplePattern": "疲れたら、休むことだ。",
  "commonError": "[all] uses ことだ to superiors",
  "contrastNote": "vs べき / ほうがいい: ことだ = firm advice from above",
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
  "unitId": "ja.gram.GF246",
  "kind": "grammar",
  "form": "迷惑の受身 (雨に降られた)",
  "meaning": "passive of affected person; adversity",
  "examplePattern": "雨に降られて、びしょぬれになった。",
  "commonError": "[ZH] limits it to transitive verbs like 被 (*雨が降られた)",
  "contrastNote": "vs てしまった: suffering passive marks the victim",
  "unitRegister": "neutral",
  "requiredSituations": [
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend"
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
  "unitId": "ja.gram.GF079",
  "kind": "grammar",
  "form": "~わりに(は)",
  "meaning": "relative to what you'd expect",
  "examplePattern": "この店は安いわりに、おいしい。",
  "commonError": "[all] drops の after nouns (*子どもわりに → 子どものわりに) or uses わりに for a fixed standard where にしては fits",
  "contrastNote": "vs にしては: にしては targets a specific standard (person/age)",
  "unitRegister": "neutral",
  "requiredSituations": [
   "logistics update",
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club"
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
  "unitId": "ja.gram.GF104",
  "kind": "grammar",
  "form": "~だけでなく~も / ~ばかりでなく",
  "meaning": "not only ... but also",
  "examplePattern": "彼は英語だけでなく、中国語も話せる。",
  "commonError": "[all] drops も in the second half (英語だけでなく中国語が話せる sounds unfinished → 中国語も話せる)",
  "contrastNote": "vs のみならず: same meaning, written register",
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
  "unitId": "ja.gram.GF122",
  "kind": "grammar",
  "form": "~ことになっている",
  "meaning": "rule or custom is that",
  "examplePattern": "この寮では十時に消灯することになっている。",
  "commonError": "[all] uses ことにしている for external rules",
  "contrastNote": "vs ことにしている: なっている = rule, している = personal habit",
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
  "unitId": "ja.gram.GF127",
  "kind": "grammar",
  "form": "~わけではない",
  "meaning": "it doesn't mean that",
  "examplePattern": "嫌いなわけではない。",
  "commonError": "[all] uses わけではない as full denial",
  "contrastNote": "vs わけがない: partial negation vs 'impossible'",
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
  "unitId": "ja.gram.GF128",
  "kind": "grammar",
  "form": "~わけがない / ~はずがない",
  "meaning": "there is no way that",
  "examplePattern": "彼がそんなことを言うはずがない。",
  "commonError": "[all] confuses はずがない and はずではない",
  "contrastNote": "vs はずだ: はずがない denies, はずだ expects",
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
  "unitId": "ja.gram.GF129",
  "kind": "grammar",
  "form": "~ずに",
  "meaning": "without doing (written/formal)",
  "examplePattern": "朝ご飯を食べずに家を出た。",
  "commonError": "[all] *しずに for する (correct: せずに)",
  "contrastNote": "vs ないで: ずに is written/formal, same meaning",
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
  "unitId": "ja.gram.GF143",
  "kind": "grammar",
  "form": "~にちがいない",
  "meaning": "must be (strong conviction)",
  "examplePattern": "犯人はあの男に違いない。",
  "commonError": "[all] uses it for weak guesses",
  "contrastNote": "vs はずだ / かもしれない: strongest conviction",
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
  "unitId": "ja.gram.GF155",
  "kind": "grammar",
  "form": "~ば~ほど",
  "meaning": "the more ... the more",
  "examplePattern": "練習すればするほど上手になる。",
  "commonError": "[all] mismatches the two halves (*練習すれば練習ほど → 練習すればするほど)",
  "contrastNote": "vs につれて: ば…ほど is proportional, につれて gradual",
  "unitRegister": "neutral",
  "requiredSituations": [
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk"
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
  "unitId": "ja.gram.GF172",
  "kind": "grammar",
  "form": "~たとたん(に)",
  "meaning": "the moment that (unexpected)",
  "examplePattern": "立ち上がったとたん、めまいがした。",
  "commonError": "[all] uses it with one's intentional next action (*着いたとたん電話した)",
  "contrastNote": "vs と / てすぐ: とたん = unexpected immediate event",
  "unitRegister": "neutral",
  "requiredSituations": [
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat"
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
  "unitId": "ja.gram.GF182",
  "kind": "grammar",
  "form": "~た結果 / ~の結果",
  "meaning": "as a result of",
  "examplePattern": "調査した結果、原因が分かった。",
  "commonError": "[all] uses 結果 with dictionary form (*調査する結果)",
  "contrastNote": "vs たら: 結果 is formal and follows past",
  "unitRegister": "formal",
  "requiredSituations": [
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email"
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
  "unitId": "ja.gram.GF191",
  "kind": "grammar",
  "form": "~に関して / ~に関する",
  "meaning": "regarding (formal)",
  "examplePattern": "この件に関して、質問があります。",
  "commonError": "[all] uses it in casual chat",
  "contrastNote": "vs について: に関して is more formal",
  "unitRegister": "formal",
  "requiredSituations": [
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy"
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
  "unitId": "ja.gram.GF192",
  "kind": "grammar",
  "form": "~に対して / ~に対する",
  "meaning": "toward, against; in contrast to",
  "examplePattern": "お客様に対して失礼なことを言ってはいけない。",
  "commonError": "[ZH] uses について for 'towards' (*客について丁寧だ)",
  "contrastNote": "vs について / にとって: に対して = directed at, against",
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
  "unitId": "ja.gram.GF203",
  "kind": "grammar",
  "form": "~に比べて / ~と比べると",
  "meaning": "compared to",
  "examplePattern": "去年に比べて、売上が伸びた。",
  "commonError": "[all] *去年を比べて",
  "contrastNote": "vs より: に比べて is more formal and explicit",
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
  "unitId": "ja.gram.GF214",
  "kind": "grammar",
  "form": "~ということだ",
  "meaning": "it is said (hearsay), it means",
  "examplePattern": "部長は来週出張するということだ。",
  "commonError": "[all] confuses hearsay and 'that means'",
  "contrastNote": "vs そうだ / らしい: ということだ is formal hearsay",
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
 }
]
SCHEMA
{ "promptVersion": "contexts@1", "units": [ { "unitId": string, "contexts": [ { "text": string, "register": "formal"|"neutral"|"casual", "situation": string (short English label), "medium": "speech"|"chat"|"email"|"story"|"news", "heldOut": boolean, "targetSpan": [number, number], "gloss": { "en": string, "de": string, "zh": string } } ] } ] }
