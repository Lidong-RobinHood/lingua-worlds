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
  "unitId": "ja.gram.G068",
  "kind": "grammar",
  "form": "~ばかりか",
  "meaning": "not only, and even",
  "examplePattern": "彼は謝らないばかりか、文句まで言った。",
  "commonError": "[all] uses it for neutral additions",
  "contrastNote": "vs ばかりでなく: ばかりか adds a surprising extreme",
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
  "unitId": "ja.gram.G145",
  "kind": "grammar",
  "form": "~気味",
  "meaning": "slight tendency, feeling",
  "examplePattern": "風邪気味で、頭が痛い。",
  "commonError": "[all] uses 気味 for strong states",
  "contrastNote": "vs がち: 気味 = slight current state",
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
  "unitId": "ja.gram.G187",
  "kind": "grammar",
  "form": "~に対して",
  "meaning": "toward; in contrast",
  "examplePattern": "子どもに対して厳しすぎる。",
  "commonError": "[ZH] uses について for 'towards'",
  "contrastNote": "vs について / にとって: に対して = directed at",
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
  "unitId": "ja.gram.G227",
  "kind": "grammar",
  "form": "~といった",
  "meaning": "such as",
  "examplePattern": "東京や大阪といった大都市。",
  "commonError": "[all] uses it with one item",
  "contrastNote": "vs のような: といった lists examples",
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
  "unitId": "ja.gram.G263",
  "kind": "grammar",
  "form": "~(さ)せていただく",
  "meaning": "let me (humble)",
  "examplePattern": "本日は早めに帰らせていただきます。",
  "commonError": "[all] overuses させていただく for actions needing no permission; inserts さ with godan verbs (*帰らさせていただく → 帰らせていただく)",
  "contrastNote": "vs させてもらう: humble form, overuse sounds stiff",
  "unitRegister": "formal",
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
  "unitId": "ja.gram.GP01",
  "kind": "grammar",
  "form": "~を目的として / ~を目的に / ~を目指して",
  "meaning": "purpose in formal/written statements (N2 purpose family)",
  "examplePattern": "品質向上を目的として、研修を実施する。",
  "commonError": "[all] uses ために in formal mission statements, or *を目的に with verbs",
  "contrastNote": "vs ために: を目的として follows nouns, formal",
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
  "unitId": "ja.gram.G044",
  "kind": "grammar",
  "form": "~ない限り",
  "meaning": "unless; as long as not",
  "examplePattern": "努力しない限り、上達しない。",
  "commonError": "[all] doubles the negative (*しない限りでない)",
  "contrastNote": "vs ないかぎりでは / なければ: ない限り is a strong condition",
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
  "unitId": "ja.gram.G116",
  "kind": "grammar",
  "form": "~ようがない",
  "meaning": "no way to (no means)",
  "examplePattern": "住所が分からないので、送りようがない。",
  "commonError": "[all] attaches to dictionary form (*送るようがない)",
  "contrastNote": "vs わけがない / ことができない: no means",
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
  "unitId": "ja.gram.G134",
  "kind": "grammar",
  "form": "~らしい",
  "meaning": "apparently (hearsay); typical of",
  "examplePattern": "明日は雪らしい。",
  "commonError": "[all] confuses hearsay らしい with ideal-type らしい",
  "contrastNote": "vs ようだ / そうだ: らしい relies on outside info",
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
  "unitId": "ja.gram.G147",
  "kind": "grammar",
  "form": "~っぽい",
  "meaning": "-ish, prone to",
  "examplePattern": "彼は飽きっぽい性格だ。",
  "commonError": "[all] uses っぽい in formal writing",
  "contrastNote": "vs らしい / がち: っぽい is casual",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.G162",
  "kind": "grammar",
  "form": "~て以来",
  "meaning": "ever since",
  "examplePattern": "日本に来て以来、ずっとこの町に住んでいる。",
  "commonError": "[all] uses it for recent short spans",
  "contrastNote": "vs てから: て以来 = continuous since",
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
  "unitId": "ja.gram.G172",
  "kind": "grammar",
  "form": "~にあたって / ~にあたり",
  "meaning": "on the occasion of (starting)",
  "examplePattern": "新年を迎えるにあたって、目標を立てた。",
  "commonError": "[all] uses it for trivial events",
  "contrastNote": "vs に際して: にあたって = preparing for a start",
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
  "unitId": "ja.gram.G185",
  "kind": "grammar",
  "form": "~に関して / ~に関する",
  "meaning": "regarding",
  "examplePattern": "新製品に関する質問を受け付けます。",
  "commonError": "[all] uses に関して in chat",
  "contrastNote": "vs について / に対して: formal topic",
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
  "unitId": "ja.gram.G208",
  "kind": "grammar",
  "form": "~を問わず",
  "meaning": "regardless of",
  "examplePattern": "年齢を問わず、誰でも参加できる。",
  "commonError": "[all] uses it with verbs",
  "contrastNote": "vs にかかわらず: を問わず takes nouns like 年齢/性別",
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
  "unitId": "ja.gram.G218",
  "kind": "grammar",
  "form": "~ほど~はない",
  "meaning": "nothing is as ... as",
  "examplePattern": "家族ほど大切なものはない。",
  "commonError": "[all] uses an affirmative ending",
  "contrastNote": "vs ほど…ない: ほど…はない = superlative",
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
  "unitId": "ja.gram.G251",
  "kind": "grammar",
  "form": "~ことだ",
  "meaning": "advice: you should",
  "examplePattern": "上手になりたければ、毎日練習することだ。",
  "commonError": "[all] uses ことだ to superiors",
  "contrastNote": "vs べきだ / ものだ: ことだ = personal advice",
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
  "unitId": "ja.gram.G264",
  "kind": "grammar",
  "form": "~られる (adversity passive)",
  "meaning": "suffering passive",
  "examplePattern": "隣の人にたばこを吸われて困った。",
  "commonError": "[ZH] limits passive to transitive actions on the subject",
  "contrastNote": "vs 受身: adversity reading",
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
  "unitId": "ja.gram.G024",
  "kind": "grammar",
  "form": "~からといって~ない",
  "meaning": "just because X does not mean",
  "examplePattern": "安いからといって、品質が悪いとは限らない。",
  "commonError": "[all] forgets the negative ending",
  "contrastNote": "vs といっても / ので: からといって denies an inference",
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
  "unitId": "ja.gram.G057",
  "kind": "grammar",
  "form": "~かぎり(は)",
  "meaning": "as far as; so long as",
  "examplePattern": "体が動くかぎり、働き続けたい。",
  "commonError": "[all] confuses かぎり with ない限り",
  "contrastNote": "vs ない限り / 限りでは: かぎり = within the limit",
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
  "unitId": "ja.gram.G076",
  "kind": "grammar",
  "form": "~さえ",
  "meaning": "even (extreme example); only need",
  "examplePattern": "水さえ飲めなかった。",
  "commonError": "[all] uses さえ in praise where まで fits",
  "contrastNote": "vs すら / まで: さえ = even the minimum",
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
