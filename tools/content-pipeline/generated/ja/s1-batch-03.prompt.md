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
  "unitId": "ja.gram.G121",
  "kind": "grammar",
  "form": "~どころではない",
  "meaning": "not the time/situation for",
  "examplePattern": "忙しくて、旅行どころではない。",
  "commonError": "[all] confuses どころではない and どころか",
  "contrastNote": "vs どころか: どころではない = no room for",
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
  "unitId": "ja.gram.G209",
  "kind": "grammar",
  "form": "~にかかわらず / ~にかかわりなく",
  "meaning": "regardless",
  "examplePattern": "天候にかかわらず、試合は行います。",
  "commonError": "[all] *天候をかかわらず",
  "contrastNote": "vs を問わず: にかかわらず also takes 行く行かない pairs",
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
  "unitId": "ja.gram.G275",
  "kind": "grammar",
  "form": "~じゃん / ~じゃない?",
  "meaning": "tag: don't you know; isn't it",
  "examplePattern": "これ、昨日言ったじゃん。",
  "commonError": "[all] uses じゃん to superiors",
  "contrastNote": "vs でしょ / よね: じゃん is assertive",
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
  "unitId": "ja.gram.G058",
  "kind": "grammar",
  "form": "~かぎりでは",
  "meaning": "to the extent of (knowledge/evidence)",
  "examplePattern": "私が知るかぎりでは、彼は独身だ。",
  "commonError": "[all] uses it with non-information verbs",
  "contrastNote": "vs かぎり: かぎりでは limits a statement to evidence",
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
  "unitId": "ja.gram.G105",
  "kind": "grammar",
  "form": "~よりほかない / ~ほかない",
  "meaning": "only way is",
  "examplePattern": "電車がないので、歩くほかない。",
  "commonError": "[all] uses it with nouns directly",
  "contrastNote": "vs しかない / ざるを得ない: ほかない is neutral-formal",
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
  "unitId": "ja.gram.G142",
  "kind": "grammar",
  "form": "~わけだ",
  "meaning": "no wonder; that is why",
  "examplePattern": "寒いわけだ。窓が開いている。",
  "commonError": "[all] uses わけだ for new unexplained facts",
  "contrastNote": "vs はずだ / のだ: わけだ = conclusion reached",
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
  "unitId": "ja.gram.G149",
  "kind": "grammar",
  "form": "~だらけ",
  "meaning": "full of (usually bad)",
  "examplePattern": "部屋がごみだらけだ。",
  "commonError": "[all] uses だらけ positively",
  "contrastNote": "vs まみれ / ばかり: だらけ = scattered everywhere",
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
  "unitId": "ja.gram.G165",
  "kind": "grammar",
  "form": "~(か)と思うと / ~かと思えば",
  "meaning": "no sooner than; and then",
  "examplePattern": "晴れたかと思うと、また雨が降り出した。",
  "commonError": "[all] uses it for the speaker's own actions",
  "contrastNote": "vs とたん: かと思うと contrasts rapid shifts",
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
  "unitId": "ja.gram.G173",
  "kind": "grammar",
  "form": "~に際して / ~に際し",
  "meaning": "on the occasion of",
  "examplePattern": "ご利用に際してのご注意。",
  "commonError": "[all] uses it in casual speech",
  "contrastNote": "vs にあたって: に際して = at the time of, formal",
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
  "unitId": "ja.gram.G188",
  "kind": "grammar",
  "form": "~に関わる",
  "meaning": "concerns, affects",
  "examplePattern": "これは命に関わる問題だ。",
  "commonError": "[all] uses it as 'regarding'",
  "contrastNote": "vs に関して: に関わる = has serious bearing on",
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
  "unitId": "ja.gram.G254",
  "kind": "grammar",
  "form": "~に過ぎない",
  "meaning": "is no more than",
  "examplePattern": "それは言い訳にすぎない。",
  "commonError": "[all] uses it for praise",
  "contrastNote": "vs だけだ / にほかならない: すぎない belittles",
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
  "unitId": "ja.gram.G267",
  "kind": "grammar",
  "form": "~てもらう / ~ていただく",
  "meaning": "have someone do",
  "examplePattern": "先輩に資料を見てもらった。",
  "commonError": "[all] swaps もらう and くれる subjects",
  "contrastNote": "vs てくれる: subject = receiver vs giver",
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
  "unitId": "ja.gram.G015",
  "kind": "grammar",
  "form": "~以上(は)",
  "meaning": "given that, as long as that is the situation",
  "examplePattern": "約束した以上、守らなければならない。",
  "commonError": "[all] uses 以上 for 'more than' in this pattern",
  "contrastNote": "vs からには: 以上 is more formal and logical",
  "unitRegister": "formal",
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
  "unitId": "ja.gram.G027",
  "kind": "grammar",
  "form": "~くせに",
  "meaning": "though (with blame)",
  "examplePattern": "自分でできるくせに、人に頼む。",
  "commonError": "[all] uses くせに about oneself",
  "contrastNote": "vs のに / にもかかわらず: くせに blames",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.G069",
  "kind": "grammar",
  "form": "~ばかりでなく",
  "meaning": "not only",
  "examplePattern": "彼女は英語ばかりでなく、フランス語も話せる。",
  "commonError": "[all] drops も in the second clause",
  "contrastNote": "vs のみならず: ばかりでなく is neutral",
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
  "unitId": "ja.gram.G091",
  "kind": "grammar",
  "form": "~てならない",
  "meaning": "can't help feeling",
  "examplePattern": "将来のことが心配でならない。",
  "commonError": "[all] uses it with actions",
  "contrastNote": "vs てたまらない / てしかたがない: てならない is spontaneous feeling",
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
  "unitId": "ja.gram.G122",
  "kind": "grammar",
  "form": "~どころか",
  "meaning": "far from; on the contrary",
  "examplePattern": "雨はやむどころか、ますます強くなった。",
  "commonError": "[all] uses it for simple addition",
  "contrastNote": "vs ばかりか / どころではない: どころか reverses expectations",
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
  "unitId": "ja.gram.G199",
  "kind": "grammar",
  "form": "~をもとに(して)",
  "meaning": "using as material",
  "examplePattern": "アンケートの結果をもとにして、計画を立てた。",
  "commonError": "[all] uses it for rules",
  "contrastNote": "vs に基づいて: をもとに = source material",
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
  "unitId": "ja.gram.G221",
  "kind": "grammar",
  "form": "~というより",
  "meaning": "rather than",
  "examplePattern": "彼は先生というより、友達のようだ。",
  "commonError": "[all] uses というより for simple comparison",
  "contrastNote": "vs よりむしろ: reframes the label",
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
  "unitId": "ja.gram.G228",
  "kind": "grammar",
  "form": "~をはじめ",
  "meaning": "starting with",
  "examplePattern": "社長をはじめ、社員全員が出席した。",
  "commonError": "[all] uses it for minor members",
  "contrastNote": "vs はもとより: をはじめ names the lead example",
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
