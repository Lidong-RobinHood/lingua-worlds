<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Japanese (ja-JP), variety Tokyo standard.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): 発注, 入庫, 品質管理, 抹茶, 議事録, お手数をおかけします, 為替, 迅速, 納期, 出庫, 工程, 議題, 差し支えなければ, 決算, 前提, 円滑, 見積もり, 棚卸し, 了承, 収益, 根拠, 速やか, 調達, 受注, 仕入れ, 取引, 取引先, 仕入先, 納品, 納入, 契約, 契約書, 条件, 単価, 価格, 値上げ, 値下げ, 値引き, 交渉, 価格交渉, 請求書, 請求, 支払い, 支払条件, 入金, 送金, 前払い, 後払い, 掛け売り, 在庫, 在庫切れ, 欠品, 品切れ, 入荷, 出荷, 発送, 手配, 段取り, 依頼, 依頼書, 問い合わせ, 回答, 返答, 承認, 決裁, 稟議, 根回し, 予算, 費用, 経費, 原価, コスト削減, 削減, 利益, 売上, 赤字, 黒字, 採算, 見込み, 見通し, 需要, 供給, 需給, 市場, 相場, 取扱, 扱う, 担当, 担当者, 窓口, 責任者, 部署, 業者, 業務, 業績, 実績, 評価, 選定, 比較検討, 検討, 提案, 提示, 条件交渉, 合意, 締結, 更新, 解約, 違約金, 保証, 補償, 賠償, 損害, クレーム, 苦情, 対応, 早急, 至急, 期日, 期限, 延期, 前倒し, 遅延, 変更, 修正, 確定, 暫定, 仮, 正式, 物流, 輸送, 配送, 運送, 運賃, 送料, 倉庫, 保管, 積み込み, 荷物, 荷主, 貨物, 梱包, 包装, 段ボール, パレット, コンテナ, 通関, 税関, 関税, 輸入, 輸出, 船便, 航空便, 到着, 到着予定, 追跡, 紛失, 破損, 汚損, 数量, 重量, 容量, 寸法, 単位, 内訳, 明細, 伝票, 受領, 受取, 検品, 返品, 交換, 差し替え, 過不足, 差異, 照合, 生産, 製造, 工場, 製品, 原料, 原材料, 資材, 部品, 量産, 稼働, 設備, 装置, 機械, 自動化, 効率, 効率化, 改善, 廃棄, 計画, 予定表, 日程, 人手不足, 委託, 賞味期限, 消費期限, 品質, 検査, 規格, 仕様, 基準, 不良品, 不具合, 原因, 報告書, 記録, 証明書, 分析, 成分, 表示, 原産地, 監査, 認証, 衛生, 微生物, 産地, 生産者, 農家, 収穫, 粉末, 風味, 香り, 苦味, 鮮度, 酸化, 湿気, 冷蔵, 冷凍, 常温, 食品, 飲料, 添加物, 栄養, カフェイン, 小売, 販売店, 棚, 打ち合わせ, 会議, 資料, 書類, 報告, 連絡, 相談, 共有, 確認, 承知, 恐縮, 拝見, 拝読, 申し訳, お詫び, ご迷惑, ご査収, ご教示, 念のため, 取り急ぎ, 引き継ぎ, 異動, 出張, 残業, 研修, 昇進, 人事, 上司, 部下, 同僚, 先方, 弊社, 御社, 貴社, 署名, 押印, 添付, 転送, 返信, 宛先, 件名, 日時, 都合, 調整, 進捗, 課題, 対策, 方針, 目標, 優先順位, 懸念, 支障, 差し支え, 不明点, 補足, 景気, 不況, 物価, インフレ.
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
  "unitId": "ja.gram.G170",
  "kind": "grammar",
  "form": "~最中に",
  "meaning": "right in the middle of",
  "examplePattern": "会議の最中に、電話が鳴った。",
  "commonError": "[all] uses 最中 with long states",
  "contrastNote": "vs うちに: 最中 = at the peak of an activity",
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
  "unitId": "ja.gram.G178",
  "kind": "grammar",
  "form": "~につれて / ~にしたがって",
  "meaning": "gradually as",
  "examplePattern": "年をとるにしたがって、体力が落ちる。",
  "commonError": "[all] uses it with one-off changes",
  "contrastNote": "vs とともに: gradual proportional change",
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
  "unitId": "ja.gram.G194",
  "kind": "grammar",
  "form": "~というと / ~といえば",
  "meaning": "speaking of",
  "examplePattern": "夏といえば、花火ですね。",
  "commonError": "[all] uses it for complaints",
  "contrastNote": "vs ときたら: といえば = association",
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
  "unitId": "ja.gram.G210",
  "kind": "grammar",
  "form": "~はともかく / ~はさておき",
  "meaning": "leaving aside",
  "examplePattern": "冗談はさておき、本題に入りましょう。",
  "commonError": "[all] uses it to emphasise X",
  "contrastNote": "vs はもとより: はともかく sets X aside",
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
  "unitId": "ja.gram.G259",
  "kind": "grammar",
  "form": "~と言える / ~といえよう",
  "meaning": "one can say",
  "examplePattern": "これは成功だと言える。",
  "commonError": "[all] uses it for personal feelings",
  "contrastNote": "vs と思う: と言える = justified claim",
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
  "unitId": "ja.gram.G266",
  "kind": "grammar",
  "form": "~てある",
  "meaning": "resultant state",
  "examplePattern": "会議室の予約はしてあります。",
  "commonError": "[all] uses てある with intransitive verbs",
  "contrastNote": "vs ている: deliberate result",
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
  "unitId": "ja.gram.G284",
  "kind": "grammar",
  "form": "~かな / ~かしら / ~だろ",
  "meaning": "self-address, soft question",
  "examplePattern": "明日、雨かな。",
  "commonError": "[all] uses だろ to superiors",
  "contrastNote": "vs かも: かな wonders, かも guesses",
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
  "unitId": "ja.gram.G065",
  "kind": "grammar",
  "form": "~なりに",
  "meaning": "in a way suited to the person's level",
  "examplePattern": "子どもは子どもなりに考えている。",
  "commonError": "[all] uses なりに for others' fixed standard",
  "contrastNote": "vs らしく / として: なりに = within one's limits",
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
  "unitId": "ja.gram.G008",
  "kind": "grammar",
  "form": "~ことだし",
  "meaning": "giving light grounds for a suggestion",
  "examplePattern": "雨もやんだことだし、出かけようか。",
  "commonError": "[all] follows it with a fact instead of a suggestion",
  "contrastNote": "vs から / し: ことだし leads to a proposal",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.G014",
  "kind": "grammar",
  "form": "~からには",
  "meaning": "since it is so, one must follow through",
  "examplePattern": "引き受けたからには、最後までやる。",
  "commonError": "[all] follows it with neutral facts",
  "contrastNote": "vs 以上は / からこそ: からには requires a resolve or duty",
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
  "unitId": "ja.gram.G029",
  "kind": "grammar",
  "form": "~わりに(は)",
  "meaning": "out of proportion to",
  "examplePattern": "値段のわりに、量が多い。",
  "commonError": "[all] uses わりに with a person standard",
  "contrastNote": "vs にしては / のに: わりに measures against degree",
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
  "unitId": "ja.gram.G051",
  "kind": "grammar",
  "form": "~ようでは",
  "meaning": "if one is like that (negative judgement)",
  "examplePattern": "こんな問題で悩むようでは、合格は無理だ。",
  "commonError": "[all] uses ようでは for positive cases",
  "contrastNote": "vs なら / たら: ようでは = critical condition",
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
  "unitId": "ja.gram.G066",
  "kind": "grammar",
  "form": "~ほどの/~ほどでもない",
  "meaning": "extent; not even to the degree of",
  "examplePattern": "心配するほどのことではない。",
  "commonError": "[all] *心配ほどでもない (needs する)",
  "contrastNote": "vs くらい: ほどでもない = not to that degree",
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
  "unitId": "ja.gram.G074",
  "kind": "grammar",
  "form": "~に加えて / ~に加え",
  "meaning": "in addition to",
  "examplePattern": "雨に加えて、風も強くなった。",
  "commonError": "[all] uses it with verbs directly",
  "contrastNote": "vs ほか / うえに: に加えて follows nouns",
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
  "unitId": "ja.gram.G089",
  "kind": "grammar",
  "form": "~まで(が/も)",
  "meaning": "even go as far as",
  "examplePattern": "親友にまで裏切られた。",
  "commonError": "[all] uses まで for minimal examples",
  "contrastNote": "vs さえ: まで = goes as far as",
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
  "unitId": "ja.gram.G093",
  "kind": "grammar",
  "form": "~てしかたがない / ~てしょうがない",
  "meaning": "extremely",
  "examplePattern": "眠くてしょうがない。",
  "commonError": "[all] uses しょうがない in formal writing",
  "contrastNote": "vs てならない: しょうがない is spoken",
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
  "unitId": "ja.gram.G111",
  "kind": "grammar",
  "form": "~ことはない",
  "meaning": "no need to",
  "examplePattern": "そんなに心配することはない。",
  "commonError": "[all] confuses ことはない with ことがない",
  "contrastNote": "vs までもない / には及ばない: ことはない reassures",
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
  "unitId": "ja.gram.G129",
  "kind": "grammar",
  "form": "~までもなく",
  "meaning": "without needing to",
  "examplePattern": "言うまでもなく、健康は大切だ。",
  "commonError": "[all] confuses it with までもない at sentence end",
  "contrastNote": "vs までもない: までもなく is clause-initial",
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
  "unitId": "ja.gram.G141",
  "kind": "grammar",
  "form": "~はずだ / ~はずがない",
  "meaning": "should be (reasoned)",
  "examplePattern": "彼は来るはずだ。メールが来たから。",
  "commonError": "[all] uses はず for obligation",
  "contrastNote": "vs わけだ / に違いない: はず = reasoned expectation",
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
  "unitId": "ja.gram.G157",
  "kind": "grammar",
  "form": "~かけ / ~かける",
  "meaning": "half-done",
  "examplePattern": "読みかけの本が机にある。",
  "commonError": "[all] uses かけ with instantaneous verbs",
  "contrastNote": "vs っぱなし: かけ = interrupted mid-way",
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
