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
  "unitId": "ja.lexeme.発注",
  "kind": "lexeme",
  "lemma": "発注",
  "reading": "はっちゅう",
  "pos": "vs",
  "meaning": "placing an order",
  "unitRegister": "neutral",
  "domain": "business and procurement",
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
  "unitId": "ja.lexeme.リードタイム",
  "kind": "lexeme",
  "lemma": "リードタイム",
  "reading": "リードタイム",
  "pos": "n",
  "meaning": "lead time",
  "unitRegister": "neutral",
  "domain": "supply chain and planning (advanced)",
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
  "unitId": "ja.lexeme.入庫",
  "kind": "lexeme",
  "lemma": "入庫",
  "reading": "にゅうこ",
  "pos": "vs",
  "meaning": "warehousing in",
  "unitRegister": "neutral",
  "domain": "logistics and trade",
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
  "unitId": "ja.lexeme.生産計画",
  "kind": "lexeme",
  "lemma": "生産計画",
  "reading": "せいさんけいかく",
  "pos": "n",
  "meaning": "production plan",
  "unitRegister": "neutral",
  "domain": "production and manufacturing",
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
  "unitId": "ja.lexeme.品質管理",
  "kind": "lexeme",
  "lemma": "品質管理",
  "reading": "ひんしつかんり",
  "pos": "n",
  "meaning": "quality control",
  "unitRegister": "neutral",
  "domain": "quality management",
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
  "unitId": "ja.lexeme.規格外",
  "kind": "lexeme",
  "lemma": "規格外",
  "reading": "きかくがい",
  "pos": "n",
  "meaning": "off-spec",
  "unitRegister": "neutral",
  "domain": "quality and food safety (advanced)",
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
  "unitId": "ja.lexeme.抹茶",
  "kind": "lexeme",
  "lemma": "抹茶",
  "reading": "まっちゃ",
  "pos": "n",
  "meaning": "matcha (powdered green tea)",
  "unitRegister": "neutral",
  "domain": "food, tea and agriculture",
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
  "unitId": "ja.lexeme.議事録",
  "kind": "lexeme",
  "lemma": "議事録",
  "reading": "ぎじろく",
  "pos": "n",
  "meaning": "minutes (of a meeting)",
  "unitRegister": "neutral",
  "domain": "office, meetings and communication",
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
  "unitId": "ja.lexeme.お手数をおかけします",
  "kind": "lexeme",
  "lemma": "お手数をおかけします",
  "reading": "おてすうをおかけします",
  "pos": "exp",
  "meaning": "sorry for the trouble",
  "unitRegister": "formal",
  "domain": "set phrases and routine formulae (W9 §3.8)",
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
  "unitId": "ja.lexeme.為替",
  "kind": "lexeme",
  "lemma": "為替",
  "reading": "かわせ",
  "pos": "n",
  "meaning": "exchange (currency)",
  "unitRegister": "neutral",
  "domain": "economy and finance",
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
  "unitId": "ja.lexeme.要因",
  "kind": "lexeme",
  "lemma": "要因",
  "reading": "よういん",
  "pos": "n",
  "meaning": "factor",
  "unitRegister": "neutral",
  "domain": "abstract and academic nouns",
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
  "unitId": "ja.lexeme.迅速",
  "kind": "lexeme",
  "lemma": "迅速",
  "reading": "じんそく",
  "pos": "adj-na",
  "meaning": "swift",
  "unitRegister": "neutral",
  "domain": "adjectives and adverbs",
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
  "unitId": "ja.lexeme.見合わせる",
  "kind": "lexeme",
  "lemma": "見合わせる",
  "reading": "みあわせる",
  "pos": "v1",
  "meaning": "to postpone, hold off",
  "unitRegister": "neutral",
  "domain": "yamato verbs and compound verbs",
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
  "unitId": "ja.lexeme.手を打つ",
  "kind": "lexeme",
  "lemma": "手を打つ",
  "reading": "てをうつ",
  "pos": "exp",
  "meaning": "to take measures",
  "unitRegister": "neutral",
  "domain": "collocation nouns and expressions (W9 §3.7)",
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
  "unitId": "ja.lexeme.納期",
  "kind": "lexeme",
  "lemma": "納期",
  "reading": "のうき",
  "pos": "n",
  "meaning": "delivery deadline",
  "unitRegister": "neutral",
  "domain": "business and procurement",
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
  "unitId": "ja.lexeme.調達先",
  "kind": "lexeme",
  "lemma": "調達先",
  "reading": "ちょうたつさき",
  "pos": "n",
  "meaning": "sourcing source, supplier",
  "unitRegister": "neutral",
  "domain": "supply chain and planning (advanced)",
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
  "unitId": "ja.lexeme.出庫",
  "kind": "lexeme",
  "lemma": "出庫",
  "reading": "しゅっこ",
  "pos": "vs",
  "meaning": "shipping out of a warehouse",
  "unitRegister": "neutral",
  "domain": "logistics and trade",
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
  "unitId": "ja.lexeme.工程",
  "kind": "lexeme",
  "lemma": "工程",
  "reading": "こうてい",
  "pos": "n",
  "meaning": "process step",
  "unitRegister": "neutral",
  "domain": "production and manufacturing",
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
  "unitId": "ja.lexeme.品質保証",
  "kind": "lexeme",
  "lemma": "品質保証",
  "reading": "ひんしつほしょう",
  "pos": "n",
  "meaning": "quality assurance",
  "unitRegister": "neutral",
  "domain": "quality management",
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
  "unitId": "ja.lexeme.出荷判定",
  "kind": "lexeme",
  "lemma": "出荷判定",
  "reading": "しゅっかはんてい",
  "pos": "n",
  "meaning": "release decision",
  "unitRegister": "neutral",
  "domain": "quality and food safety (advanced)",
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
