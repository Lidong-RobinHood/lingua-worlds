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
  "unitId": "ja.gram.GF212",
  "kind": "grammar",
  "form": "~かどうか / ~か (embedded question)",
  "meaning": "whether",
  "examplePattern": "彼が来るかどうか分からない。",
  "commonError": "[all] *来るかないか → 来るか来ないか / 来るかどうか",
  "contrastNote": "vs かな: embedded vs self-addressed question",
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
  "unitId": "ja.gram.GF250",
  "kind": "grammar",
  "form": "~ちゃう / ~じゃう",
  "meaning": "contracted てしまう; regret or completion",
  "examplePattern": "宿題、忘れちゃった。",
  "commonError": "[all] *読んちゃう (needs じゃう after ん)",
  "contrastNote": "vs てしまう: same meaning, casual",
  "unitRegister": "casual",
  "requiredSituations": [
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update"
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
  "unitId": "ja.gram.GF251",
  "kind": "grammar",
  "form": "~とく",
  "meaning": "contracted ておく",
  "examplePattern": "ビール、冷やしとくね。",
  "commonError": "[all] *読んとく (needs どく after ん)",
  "contrastNote": "vs ちゃう: とく = prepare, ちゃう = complete/regret",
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
  "unitId": "ja.gram.GF120",
  "kind": "grammar",
  "form": "~なければならない / ~なくてはいけない / ~ないといけない",
  "meaning": "must",
  "examplePattern": "明日までにレポートを出さなければならない。",
  "commonError": "[all] mixes halves (*出さなければいけないならない)",
  "contrastNote": "vs べき: なければ = must (rule or need), べき = ought (moral)",
  "unitRegister": "neutral",
  "requiredSituations": [
   "purchase order call",
   "production planning",
   "news about the economy",
   "family weekend",
   "friend chat",
   "doctor appointment booking"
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
  "unitId": "ja.gram.GF152",
  "kind": "grammar",
  "form": "~ようになる / ~ようにする",
  "meaning": "come to be able; make a habit of",
  "examplePattern": "毎日運動するようにしている。",
  "commonError": "[all] uses ようになる for decisions (*行くようになった for 'decided to go')",
  "contrastNote": "vs ことになる/ことにする: change of ability vs decision",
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
  "unitId": "ja.gram.GF178",
  "kind": "grammar",
  "form": "~ように言う/頼む/注意する",
  "meaning": "tell/ask someone to",
  "examplePattern": "医者にお酒を飲まないように言われた。",
  "commonError": "[all] keeps てください inside an indirect request (*飲まないでくださいように言われた → 飲まないように言われた)",
  "contrastNote": "vs てください: reported, indirect request",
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
  "unitId": "ja.gram.GF187",
  "kind": "grammar",
  "form": "~について",
  "meaning": "about",
  "examplePattern": "日本の歴史について調べています。",
  "commonError": "[ZH] uses について for 'towards' (*彼について親切だ)",
  "contrastNote": "vs に関して / に対して: について = topic only",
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
  "unitId": "ja.gram.GF194",
  "kind": "grammar",
  "form": "~とおり(に) / Nどおり",
  "meaning": "as, in the way that",
  "examplePattern": "説明書のとおりに組み立てた。",
  "commonError": "[all] *説明書とおり (needs の or どおり)",
  "contrastNote": "vs ように: とおり = exactly as",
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
  "unitId": "ja.gram.GF238",
  "kind": "grammar",
  "form": "V受身形 (Aは Bに Vられる)",
  "meaning": "passive: direct, with agent に",
  "examplePattern": "私は先生に褒められた。",
  "commonError": "[ZH] restricts the passive to adversity like 被; [all] marks the agent with が (*先生が褒められた for 'I was praised by the teacher' → 先生に褒められた)",
  "contrastNote": "vs potential / Chinese 被: same form as potential for ichidan",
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
  "unitId": "ja.gram.GF239",
  "kind": "grammar",
  "form": "~ていく / ~てくる",
  "meaning": "change away from/toward now; direction",
  "examplePattern": "だんだん寒くなってきた。",
  "commonError": "[all] uses ていく/てくる literally for movement only",
  "contrastNote": "vs 行って/来て: auxiliary vs real motion",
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
  "unitId": "ja.gram.GF252",
  "kind": "grammar",
  "form": "~なきゃ / ~なくちゃ",
  "meaning": "contracted なければ/なくては",
  "examplePattern": "もう行かなきゃ。",
  "commonError": "[all] *行かないきゃ",
  "contrastNote": "vs なくて: なきゃ = must",
  "unitRegister": "casual",
  "requiredSituations": [
   "family weekend",
   "friend chat",
   "doctor appointment booking",
   "online review of a product",
   "logistics update",
   "tea tasting"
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
  "unitId": "ja.gram.GF253",
  "kind": "grammar",
  "form": "~じゃん / ~じゃない?",
  "meaning": "assertive/confirming (casual)",
  "examplePattern": "それ、いいじゃん。",
  "commonError": "[all] uses じゃん to superiors or in Kansai settings",
  "contrastNote": "vs でしょう: じゃん is very casual",
  "unitRegister": "casual",
  "requiredSituations": [
   "hobby club",
   "supplier email",
   "quality meeting",
   "office small talk",
   "restaurant",
   "shopping"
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
  "unitId": "ja.gram.GF114",
  "kind": "grammar",
  "form": "~といい / ~ばいいのに",
  "meaning": "I hope; if only",
  "examplePattern": "明日晴れるといいですね。",
  "commonError": "[all] uses たい for weather or events (*晴れたい)",
  "contrastNote": "vs たい: といい hopes for events outside one's control",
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
  "unitId": "ja.gram.GF141",
  "kind": "grammar",
  "form": "~はずだ",
  "meaning": "should be, expected to (reasoned)",
  "examplePattern": "荷物は昨日届いたはずです。",
  "commonError": "[EN] uses はず for obligation (*行くはずです for 'must go')",
  "contrastNote": "vs べき / に違いない: はず = reasoned expectation, not duty",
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
  "unitId": "ja.gram.GF188",
  "kind": "grammar",
  "form": "~というのは",
  "meaning": "what is called; definition or explanation",
  "examplePattern": "「積ん読」というのは、本を買って読まないことです。",
  "commonError": "[all] answers without ことだ/のことだ at the end",
  "contrastNote": "vs とは: とは is written and terse",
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
  "unitId": "ja.gram.GF241",
  "kind": "grammar",
  "form": "V使役形",
  "meaning": "make/let someone do",
  "examplePattern": "母は子どもに野菜を食べさせた。",
  "commonError": "[ZH] *食べられた (passive) for causative, or uses 让 order",
  "contrastNote": "vs passive / 让: させる = make or let",
  "unitRegister": "neutral",
  "requiredSituations": [
   "tea tasting",
   "business trip",
   "train announcement",
   "customer complaint",
   "hobby club",
   "supplier email"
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
  "unitId": "ja.gram.GF254",
  "kind": "grammar",
  "form": "~わ / ~ぞ / ~ぜ / ~さ / ~の",
  "meaning": "gendered/casual sentence-final particles",
  "examplePattern": "行くぞ！",
  "commonError": "[all] copies わ or ぜ from anime, sounding odd",
  "contrastNote": "vs よ: neutral choice",
  "unitRegister": "casual",
  "requiredSituations": [
   "shopping",
   "weather and seasons",
   "neighbourhood",
   "purchase order call",
   "production planning",
   "news about the economy"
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
  "unitId": "ja.gram.GF049",
  "kind": "grammar",
  "form": "私が/の作った料理",
  "meaning": "が in a relative clause may become の",
  "examplePattern": "母の作った料理が好きだ。",
  "commonError": "[all] uses は inside the relative clause (*母は作った料理)",
  "contrastNote": "vs は: は cannot mark the subject inside a modifier",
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
  "unitId": "ja.gram.GF098",
  "kind": "grammar",
  "form": "V(potential)だけ / Vるだけ",
  "meaning": "as much as one can (できるだけ)",
  "examplePattern": "できるだけ早く返事します。",
  "commonError": "[all] uses ぐらい or まで for 'as … as possible' (*できるまで早く → できるだけ早く)",
  "contrastNote": "vs ぐらい: だけ here means 'to the limit of'",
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
  "unitId": "ja.gram.GF142",
  "kind": "grammar",
  "form": "~らしい",
  "meaning": "apparently (hearsay); typical of",
  "examplePattern": "彼は来月結婚するらしい。",
  "commonError": "[all] confuses らしい (hearsay) and 〜らしい (typical: 男らしい)",
  "contrastNote": "vs ようだ / そうだ: らしい relies on outside information",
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
 }
]
SCHEMA
{ "promptVersion": "contexts@1", "units": [ { "unitId": string, "contexts": [ { "text": string, "register": "formal"|"neutral"|"casual", "situation": string (short English label), "medium": "speech"|"chat"|"email"|"story"|"news", "heldOut": boolean, "targetSpan": [number, number], "gloss": { "en": string, "de": string, "zh": string } } ] } ] }
