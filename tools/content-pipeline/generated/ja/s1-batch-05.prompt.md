<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Japanese (ja-JP), variety Tokyo standard.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): 発注, リードタイム, 入庫, 生産計画, 品質管理, 規格外, 抹茶, 議事録, お手数をおかけします, 為替, 要因, 迅速, 見合わせる, 手を打つ, 納期, 調達先, 出庫, 工程, 品質保証, 出荷判定, 碾茶, 議題, 差し支えなければ, 決算, 前提, 円滑, 取り寄せる, 目処が立つ, 見積もり, 仕入れ値, 棚卸し, 半製品, 抜き取り検査, 自主回収, 茶葉, 了承, 収益, 根拠, 速やか, 割り当てる, 取引, 契約, 条件, 価格, 値上げ, 交渉, 支払い, 在庫, 依頼, 問い合わせ, 回答, 予算, 費用, 削減, 利益, 売上, 赤字, 見通し, 需要, 供給, 市場, 担当, 担当者, 責任者, 業務, 業績, 実績, 評価, 検討, 提案, 合意, 更新, 保証, 損害, 苦情, 対応, 期限, 延期, 変更, 修正, 確定, 仮, 正式, 物流, 輸送, 配送, 送料, 倉庫, 荷物, 税関, 関税, 輸入, 輸出, 到着, 数量, 重量, 容量, 単位, 交換, 生産, 製造, 工場, 製品, 原料, 原材料, 資材, 部品, 量産, 稼働, 設備, 装置, 機械, 自動化, 効率, 効率化, 改善, 廃棄, 計画, 予定表, 日程, 人手不足, 委託, 賞味期限, 消費期限, 品質, 検査, 規格, 仕様, 基準, 不良品, 不具合, 原因, 報告書, 記録, 証明書, 分析, 成分, 表示, 原産地, 監査, 認証, 衛生, 微生物, 産地, 生産者, 農家, 収穫, 粉末, 風味, 香り, 苦味, 鮮度, 酸化, 湿気, 冷蔵, 冷凍, 常温, 食品, 飲料, 添加物, 栄養, カフェイン, 小売, 販売店, 棚, 打ち合わせ, 会議, 資料, 書類, 報告, 連絡, 相談, 共有, 確認, 承知, 申し訳, ご迷惑, 念のため, 出張, 研修, 人事, 上司, 部下, 同僚, 署名, 添付, 返信, 日時, 都合, 調整, 課題, 対策, 方針, 目標, 景気, 不況, 物価, インフレ, 円安, 円高, 為替レート, 金利, 株価, 株式, 投資, 資金, 資本, 借金, 損失, 税金, 消費税, 所得, 賃金, 給料, 雇用, 失業, 企業, 中小企業, 経営, 経営者, 戦略, 競争, 独占, 貿易, 輸入品, 進出, 撤退, 合併, 買収, 倒産, 景気回復, 成長率, 指標, 統計, 割合, 比率, 増加, 減少, 急増, 政府, 首相, 内閣, 与党, 野党, 国会, 選挙, 投票, 法案, 可決, 政策, 制度, 改正, 規制, 条例, 法律, 違反, 罰金, 裁判, 訴訟, 判決, 容疑者, 逮捕, 事件, 事故, 災害, 被害, 被災地, 避難, 救助, 復興, 声明, 会見, 発表, 報道, 世論, 調査, 外交, 条約, 首脳, 紛争, 抗議, 支持, 反発, 批判, 責任, 辞任, 権利, 義務, 自治体, 行政, 手続き, 申請, 許可, 届け出, 少子化, 高齢化, 格差, 貧困, 福祉, 年金.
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
  "unitId": "ja.lexeme.碾茶",
  "kind": "lexeme",
  "lemma": "碾茶",
  "reading": "てんちゃ",
  "pos": "n",
  "meaning": "tencha (leaf for matcha)",
  "unitRegister": "neutral",
  "domain": "food, tea and agriculture",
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
  "unitId": "ja.lexeme.議題",
  "kind": "lexeme",
  "lemma": "議題",
  "reading": "ぎだい",
  "pos": "n",
  "meaning": "agenda item",
  "unitRegister": "neutral",
  "domain": "office, meetings and communication",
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
  "unitId": "ja.lexeme.差し支えなければ",
  "kind": "lexeme",
  "lemma": "差し支えなければ",
  "reading": "さしつかえなければ",
  "pos": "exp",
  "meaning": "if it is not a problem",
  "unitRegister": "formal",
  "domain": "set phrases and routine formulae (W9 §3.8)",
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
  "unitId": "ja.lexeme.決算",
  "kind": "lexeme",
  "lemma": "決算",
  "reading": "けっさん",
  "pos": "vs",
  "meaning": "financial results, closing accounts",
  "unitRegister": "neutral",
  "domain": "economy and finance",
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
  "unitId": "ja.lexeme.前提",
  "kind": "lexeme",
  "lemma": "前提",
  "reading": "ぜんてい",
  "pos": "n",
  "meaning": "premise",
  "unitRegister": "neutral",
  "domain": "abstract and academic nouns",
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
  "unitId": "ja.lexeme.円滑",
  "kind": "lexeme",
  "lemma": "円滑",
  "reading": "えんかつ",
  "pos": "adj-na",
  "meaning": "smooth",
  "unitRegister": "neutral",
  "domain": "adjectives and adverbs",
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
  "unitId": "ja.lexeme.取り寄せる",
  "kind": "lexeme",
  "lemma": "取り寄せる",
  "reading": "とりよせる",
  "pos": "v1",
  "meaning": "to order in, send for",
  "unitRegister": "neutral",
  "domain": "yamato verbs and compound verbs",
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
  "unitId": "ja.lexeme.目処が立つ",
  "kind": "lexeme",
  "lemma": "目処が立つ",
  "reading": "めどがたつ",
  "pos": "exp",
  "meaning": "to see a prospect",
  "unitRegister": "neutral",
  "domain": "collocation nouns and expressions (W9 §3.7)",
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
  "unitId": "ja.lexeme.見積もり",
  "kind": "lexeme",
  "lemma": "見積もり",
  "reading": "みつもり",
  "pos": "n",
  "meaning": "quotation, estimate",
  "unitRegister": "neutral",
  "domain": "business and procurement",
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
  "unitId": "ja.lexeme.仕入れ値",
  "kind": "lexeme",
  "lemma": "仕入れ値",
  "reading": "しいれね",
  "pos": "n",
  "meaning": "purchase price",
  "unitRegister": "neutral",
  "domain": "supply chain and planning (advanced)",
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
  "unitId": "ja.lexeme.棚卸し",
  "kind": "lexeme",
  "lemma": "棚卸し",
  "reading": "たなおろし",
  "pos": "vs",
  "meaning": "stocktaking",
  "unitRegister": "neutral",
  "domain": "logistics and trade",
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
  "unitId": "ja.lexeme.半製品",
  "kind": "lexeme",
  "lemma": "半製品",
  "reading": "はんせいひん",
  "pos": "n",
  "meaning": "semi-finished product",
  "unitRegister": "neutral",
  "domain": "production and manufacturing",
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
  "unitId": "ja.lexeme.抜き取り検査",
  "kind": "lexeme",
  "lemma": "抜き取り検査",
  "reading": "ぬきとりけんさ",
  "pos": "n",
  "meaning": "sampling inspection",
  "unitRegister": "neutral",
  "domain": "quality management",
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
  "unitId": "ja.lexeme.自主回収",
  "kind": "lexeme",
  "lemma": "自主回収",
  "reading": "じしゅかいしゅう",
  "pos": "n",
  "meaning": "voluntary recall",
  "unitRegister": "neutral",
  "domain": "quality and food safety (advanced)",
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
  "unitId": "ja.lexeme.茶葉",
  "kind": "lexeme",
  "lemma": "茶葉",
  "reading": "ちゃば",
  "pos": "n",
  "meaning": "tea leaves",
  "unitRegister": "neutral",
  "domain": "food, tea and agriculture",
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
  "unitId": "ja.lexeme.了承",
  "kind": "lexeme",
  "lemma": "了承",
  "reading": "りょうしょう",
  "pos": "vs",
  "meaning": "acknowledgement, consent",
  "unitRegister": "neutral",
  "domain": "office, meetings and communication",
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
  "unitId": "ja.lexeme.収益",
  "kind": "lexeme",
  "lemma": "収益",
  "reading": "しゅうえき",
  "pos": "n",
  "meaning": "earnings",
  "unitRegister": "neutral",
  "domain": "economy and finance",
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
  "unitId": "ja.lexeme.根拠",
  "kind": "lexeme",
  "lemma": "根拠",
  "reading": "こんきょ",
  "pos": "n",
  "meaning": "basis, grounds",
  "unitRegister": "neutral",
  "domain": "abstract and academic nouns",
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
  "unitId": "ja.lexeme.速やか",
  "kind": "lexeme",
  "lemma": "速やか",
  "reading": "すみやか",
  "pos": "adj-na",
  "meaning": "prompt",
  "unitRegister": "neutral",
  "domain": "adjectives and adverbs",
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
  "unitId": "ja.lexeme.割り当てる",
  "kind": "lexeme",
  "lemma": "割り当てる",
  "reading": "わりあてる",
  "pos": "v1",
  "meaning": "to allocate",
  "unitRegister": "neutral",
  "domain": "yamato verbs and compound verbs",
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
