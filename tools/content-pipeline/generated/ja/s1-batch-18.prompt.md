<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Japanese (ja-JP), variety Tokyo standard.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): 品質管理, 抹茶, お手数をおかけします, 為替, 工程, 差し支えなければ, 決算, 前提, 収益, 根拠, 取引, 契約, 条件, 価格, 値上げ, 交渉, 支払い, 在庫, 依頼, 問い合わせ, 回答, 予算, 費用, 削減, 利益, 売上, 赤字, 見通し, 需要, 供給, 市場, 担当, 担当者, 責任者, 業務, 業績, 実績, 評価, 検討, 提案, 合意, 更新, 保証, 損害, 苦情, 対応, 期限, 延期, 変更, 修正, 確定, 仮, 正式, 物流, 輸送, 配送, 送料, 倉庫, 荷物, 税関, 関税, 輸入, 輸出, 到着, 数量, 重量, 容量, 単位, 交換, 生産, 製造, 工場, 製品, 原料, 原材料, 資材, 部品, 量産, 稼働, 設備, 装置, 機械, 自動化, 効率, 効率化, 改善, 廃棄, 計画, 予定表, 日程, 人手不足, 委託, 賞味期限, 消費期限, 品質, 検査, 規格, 仕様, 基準, 不良品, 不具合, 原因, 報告書, 記録, 証明書, 分析, 成分, 表示, 原産地, 監査, 認証, 衛生, 微生物, 産地, 生産者, 農家, 収穫, 粉末, 風味, 香り, 苦味, 鮮度, 酸化, 湿気, 冷蔵, 冷凍, 常温, 食品, 飲料, 添加物, 栄養, カフェイン, 小売, 販売店, 棚, 打ち合わせ, 会議, 資料, 書類, 報告, 連絡, 相談, 共有, 確認, 承知, 申し訳, ご迷惑, 念のため, 出張, 研修, 人事, 上司, 部下, 同僚, 署名, 添付, 返信, 日時, 都合, 調整, 課題, 対策, 方針, 目標, 景気, 不況, 物価, インフレ, 円安, 円高, 為替レート, 金利, 株価, 株式, 投資, 資金, 資本, 借金, 損失, 税金, 消費税, 所得, 賃金, 給料, 雇用, 失業, 企業, 中小企業, 経営, 経営者, 戦略, 競争, 独占, 貿易, 輸入品, 進出, 撤退, 合併, 買収, 倒産, 景気回復, 成長率, 指標, 統計, 割合, 比率, 増加, 減少, 急増, 政府, 首相, 内閣, 与党, 野党, 国会, 選挙, 投票, 法案, 政策, 制度, 改正, 規制, 条例, 法律, 違反, 罰金, 裁判, 判決, 容疑者, 逮捕, 事件, 事故, 災害, 被害, 被災地, 避難, 救助, 復興, 声明, 会見, 発表, 報道, 世論, 調査, 外交, 条約, 首脳, 紛争, 抗議, 支持, 反発, 批判, 責任, 辞任, 権利, 義務, 自治体, 行政, 手続き, 申請, 許可, 届け出, 少子化, 高齢化, 格差, 貧困, 福祉, 年金, 介護, 育児, 共働き, 在宅勤務, 多様性, 差別, 偏見, 人権, 地域, 環境, 温暖化, 気候変動, 排出, 二酸化炭素, 省エネ, 資源, 廃棄物, リサイクル, プラスチック, 汚染, 保護, 医療, 診断, 治療, 予防, 症状, 副作用, 感染, 免疫, 健康診断, 体調, 睡眠.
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
  "unitId": "ja.gram.GF083",
  "kind": "grammar",
  "form": "~にもかかわらず",
  "meaning": "in spite of",
  "examplePattern": "雨にもかかわらず、試合は行われた。",
  "commonError": "[all] uses it with personal complaints (sounds stiff)",
  "contrastNote": "vs のに: にもかかわらず is formal and neutral",
  "unitRegister": "formal",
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
  "unitId": "ja.gram.GF091",
  "kind": "grammar",
  "form": "~としても",
  "meaning": "even supposing",
  "examplePattern": "失敗したとしても、後悔しない。",
  "commonError": "[all] uses としても for real past facts",
  "contrastNote": "vs ても: としても stresses a supposition",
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
  "unitId": "ja.gram.GF116",
  "kind": "grammar",
  "form": "~てたまらない",
  "meaning": "unbearably, cannot help feeling",
  "examplePattern": "暑くてたまらない。",
  "commonError": "[all] uses it with neutral actions (*歩いてたまらない)",
  "contrastNote": "vs てしかたがない: たまらない stresses physical intensity",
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
  "unitId": "ja.gram.GF132",
  "kind": "grammar",
  "form": "~ようがない",
  "meaning": "no way to (do)",
  "examplePattern": "連絡先が分からないので、連絡しようがない。",
  "commonError": "[all] *連絡するようがない (stem required)",
  "contrastNote": "vs ことができない: ようがない = no means exist",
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
  "unitId": "ja.gram.GF158",
  "kind": "grammar",
  "form": "~っぱなし",
  "meaning": "left in that state",
  "examplePattern": "電気をつけっぱなしにした。",
  "commonError": "[all] uses っぱなし for intended states",
  "contrastNote": "vs たまま: っぱなし implies carelessness",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.GF174",
  "kind": "grammar",
  "form": "~てはじめて",
  "meaning": "only after doing",
  "examplePattern": "病気になってはじめて、健康の大切さが分かった。",
  "commonError": "[all] uses てはじめて for plain sequence",
  "contrastNote": "vs てから: はじめて = realisation only then",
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
  "unitId": "ja.gram.GF185",
  "kind": "grammar",
  "form": "~とともに",
  "meaning": "together with; as",
  "examplePattern": "技術の発展とともに、生活が便利になった。",
  "commonError": "[all] uses とともに in casual talk",
  "contrastNote": "vs につれて: とともに is formal, also 'together with'",
  "unitRegister": "formal",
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
  "unitId": "ja.gram.GF196",
  "kind": "grammar",
  "form": "~によっては",
  "meaning": "in some cases",
  "examplePattern": "人によっては、この薬が効かない。",
  "commonError": "[all] confuses によっては (some cases) with によって (depending)",
  "contrastNote": "vs によって: によっては singles out some cases",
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
  "unitId": "ja.gram.GF216",
  "kind": "grammar",
  "form": "~ており / ~ておりました",
  "meaning": "written/formal te-iru",
  "examplePattern": "現在、調査を進めております。",
  "commonError": "[all] uses おります for the listener's actions (humble)",
  "contrastNote": "vs ている: おります is humble/formal",
  "unitRegister": "formal",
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
  "unitId": "ja.gram.GF225",
  "kind": "grammar",
  "form": "~ものだ",
  "meaning": "general truth; nostalgia; 'should'",
  "examplePattern": "子どものころ、よくこの川で遊んだものだ。",
  "commonError": "[all] mixes ものだ (general truth) and ことだ (advice)",
  "contrastNote": "vs ことだ: ものだ = social norm or nostalgia",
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
  "unitId": "ja.gram.GF082",
  "kind": "grammar",
  "form": "~一方(で)",
  "meaning": "on the one hand; whereas",
  "examplePattern": "兄は社交的な一方で、弟は内気だ。",
  "commonError": "[all] uses 一方で in casual speech where けど is natural",
  "contrastNote": "vs ところが: 一方で contrasts two facts, ところが signals surprise",
  "unitRegister": "formal",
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
  "unitId": "ja.gram.GF099",
  "kind": "grammar",
  "form": "~に限る / ~に限り / ~に限って",
  "meaning": "nothing beats; only for; of all times",
  "examplePattern": "夏は冷たいビールに限る。",
  "commonError": "[all] confuses the three senses (限る vs 限り vs 限って)",
  "contrastNote": "vs だけ: に限る praises, に限り restricts, に限って complains",
  "unitRegister": "neutral",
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
  "unitId": "ja.gram.GF133",
  "kind": "grammar",
  "form": "~っこない",
  "meaning": "no chance that",
  "examplePattern": "そんなこと、できっこない。",
  "commonError": "[all] uses っこない in formal writing",
  "contrastNote": "vs はずがない: っこない is casual and emotional",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.GF159",
  "kind": "grammar",
  "form": "~一方だ",
  "meaning": "keeps getting (worse)",
  "examplePattern": "物価は上がる一方だ。",
  "commonError": "[all] uses 一方だ for one-time changes",
  "contrastNote": "vs つつある: 一方だ = only one direction, often negative",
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
  "unitId": "ja.gram.GF197",
  "kind": "grammar",
  "form": "~をもとに",
  "meaning": "based on",
  "examplePattern": "実話をもとにした映画だ。",
  "commonError": "[all] uses をもとに for rules/standards",
  "contrastNote": "vs によって / に基づいて: もとに = source material",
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
  "unitId": "ja.gram.GF217",
  "kind": "grammar",
  "form": "~と考えられる / ~と思われる",
  "meaning": "it is thought (passive of thinking)",
  "examplePattern": "この方法が最も効果的だと考えられる。",
  "commonError": "[all] uses と思う in academic writing",
  "contrastNote": "vs と思う: passive form sounds objective",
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
  "unitId": "ja.gram.G004",
  "kind": "grammar",
  "form": "~だけに",
  "meaning": "precisely because X, as expected",
  "examplePattern": "期待していただけに、がっかりした。",
  "commonError": "[all] confuses だけに with だけ (only)",
  "contrastNote": "vs だけあって: だけに can lead to good or bad, だけあって only to fitting praise",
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
  "unitId": "ja.gram.G101",
  "kind": "grammar",
  "form": "~ないわけにはいかない",
  "meaning": "cannot avoid doing",
  "examplePattern": "招待されたから、行かないわけにはいかない。",
  "commonError": "[all] confuses it with わけにはいかない (cannot do)",
  "contrastNote": "vs ざるを得ない: social obligation",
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
  "unitId": "ja.gram.G081",
  "kind": "grammar",
  "form": "~てはじめて",
  "meaning": "only when, not until",
  "examplePattern": "親になってはじめて、親の苦労が分かった。",
  "commonError": "[all] uses it for simple sequence",
  "contrastNote": "vs たあとで / てから: てはじめて = realisation",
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
  "unitId": "ja.gram.G215",
  "kind": "grammar",
  "form": "~反面 / ~一方(で)",
  "meaning": "on the other hand",
  "examplePattern": "便利な反面、危険もある。",
  "commonError": "[all] uses 反面 for two different subjects",
  "contrastNote": "vs が / ところが: 反面 = two sides of one thing",
  "unitRegister": "formal",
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
