<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Japanese (ja-JP), variety Tokyo standard.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): 発注, リードタイム, 入庫, 生産計画, 品質管理, 規格外, 抹茶, 議事録, お手数をおかけします, 為替, 要因, 迅速, 見合わせる, 手を打つ, 納期, 調達先, 出庫, 工程, 品質保証, 出荷判定, 碾茶, 議題, 差し支えなければ, 決算, 前提, 円滑, 取り寄せる, 目処が立つ, 見積もり, 仕入れ値, 棚卸し, 半製品, 抜き取り検査, 自主回収, 茶葉, 了承, 収益, 根拠, 速やか, 割り当てる, 調達, 受注, 仕入れ, 取引, 取引先, 仕入先, 納品, 納入, 契約, 契約書, 条件, 単価, 価格, 値上げ, 値下げ, 値引き, 交渉, 価格交渉, 請求書, 請求, 支払い, 支払条件, 入金, 送金, 前払い, 後払い, 掛け売り, 在庫, 在庫切れ, 欠品, 品切れ, 入荷, 出荷, 発送, 手配, 段取り, 依頼, 依頼書, 問い合わせ, 回答, 返答, 承認, 決裁, 稟議, 根回し, 予算, 費用, 経費, 原価, コスト削減, 削減, 利益, 売上, 赤字, 黒字, 採算, 見込み, 見通し, 需要, 供給, 需給, 市場, 相場, 取扱, 扱う, 担当, 担当者, 窓口, 責任者, 部署, 業者, 業務, 業績, 実績, 評価, 選定, 比較検討, 検討, 提案, 提示, 条件交渉, 合意, 締結, 更新, 解約, 違約金, 保証, 補償, 賠償, 損害, クレーム, 苦情, 対応, 早急, 至急, 期日, 期限, 延期, 前倒し, 遅延, 変更, 修正, 確定, 暫定, 仮, 正式, 物流, 輸送, 配送, 運送, 運賃, 送料, 倉庫, 保管, 積み込み, 荷物, 荷主, 貨物, 梱包, 包装, 段ボール, パレット, コンテナ, 通関, 税関, 関税, 輸入, 輸出, 船便, 航空便, 到着, 到着予定, 追跡, 紛失, 破損, 汚損, 数量, 重量, 容量, 寸法, 単位, 内訳, 明細, 伝票, 受領, 受取, 検品, 返品, 交換, 差し替え, 過不足, 差異, 照合, 生産, 製造, 工場, 製品, 原料, 原材料, 資材, 部品, 完成品, 試作, 量産, 稼働, 稼働率, 生産能力, 設備, 装置, 機械, 自動化, 効率, 効率化, 改善, 歩留まり, ロス, 廃棄, 在庫管理, 需要予測, 計画, 予定表, 日程, 繁忙期, 閑散期, 人手不足, 外注, 委託, 受託, OEM, 小ロット, ロット, ロット番号, 賞味期限, 消費期限, 製造日, 保存方法, 品質, 検査, 規格, 仕様, 仕様書, 基準, 基準値, 適合, 不適合, 不良品, 不具合, 異物, 混入, 異物混入, 原因, 原因究明, 再発防止, 是正措置, 予防措置, 報告書, 記録, 証明書, 分析, 成分, 表示, 原産地, トレーサビリティ, 監査, 認証, 衛生, 衛生管理, 残留農薬, 微生物, 許容範囲, 逸脱, 煎茶, 玉露, 茶畑, 産地, 生産者, 農家, 収穫, 一番茶, 新茶, 覆い, 石臼, 挽く, 粉末, 風味, 香り, 渋み, 旨味, 苦味, 色合い, 鮮度, 酸化, 湿気, 遮光, 密封, 冷蔵, 冷凍, 常温, 食品, 飲料.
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
  "unitId": "ja.gram.G013",
  "kind": "grammar",
  "form": "~(の)をもって",
  "meaning": "by means of / at the point of (formal)",
  "examplePattern": "本日をもって閉店いたします。",
  "commonError": "[all] uses をもって for everyday tools (*ペンをもって書く)",
  "contrastNote": "vs によって / で: をもって is ceremonial",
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
  "unitId": "ja.gram.G036",
  "kind": "grammar",
  "form": "~ながらも / ~ところを",
  "meaning": "in spite of the situation (formal concessive)",
  "examplePattern": "お忙しいところをお越しいただき、ありがとうございます。",
  "commonError": "[all] uses ところを outside polite set phrases",
  "contrastNote": "vs にもかかわらず: ところを is humble-polite",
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
  "unitId": "ja.gram.G048",
  "kind": "grammar",
  "form": "~いかんでは / ~いかんによっては",
  "meaning": "depending on how",
  "examplePattern": "結果いかんでは、計画を中止する。",
  "commonError": "[all] uses it with verbs directly",
  "contrastNote": "vs によって / 次第で: いかん is very formal",
  "unitRegister": "formal",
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
  "unitId": "ja.gram.G072",
  "kind": "grammar",
  "form": "~はもとより",
  "meaning": "needless to say X, also Y",
  "examplePattern": "この店は味はもとより、雰囲気もいい。",
  "commonError": "[all] uses it in casual speech",
  "contrastNote": "vs はもちろん: はもとより is formal",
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
  "unitId": "ja.gram.G098",
  "kind": "grammar",
  "form": "~ことか",
  "meaning": "how very (exclamative)",
  "examplePattern": "合格の知らせを聞いて、どんなにうれしかったことか。",
  "commonError": "[all] drops どんなに/何と",
  "contrastNote": "vs ことだ: ことか is exclamative",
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
  "unitId": "ja.gram.G138",
  "kind": "grammar",
  "form": "~ものと見られる/思われる",
  "meaning": "is thought to be (report style)",
  "examplePattern": "犯人は東へ逃げたものと見られる。",
  "commonError": "[all] uses it in conversation",
  "contrastNote": "vs と思う: report style, impersonal",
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
  "unitId": "ja.gram.G150",
  "kind": "grammar",
  "form": "~ずくめ",
  "meaning": "all X, entirely",
  "examplePattern": "今年は良いことずくめだった。",
  "commonError": "[all] uses ずくめ with neutral nouns",
  "contrastNote": "vs だらけ: ずくめ is often positive",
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
  "unitId": "ja.gram.G211",
  "kind": "grammar",
  "form": "~を前提に",
  "meaning": "on the premise that",
  "examplePattern": "結婚を前提に付き合っている。",
  "commonError": "[all] uses it for raw data",
  "contrastNote": "vs をもとに: を前提に = assumption",
  "unitRegister": "formal",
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
  "unitId": "ja.gram.G257",
  "kind": "grammar",
  "form": "~ものとする",
  "meaning": "shall be treated as",
  "examplePattern": "期限を過ぎた場合は、辞退したものとする。",
  "commonError": "[all] uses it in speech",
  "contrastNote": "vs ことにする: legal definition",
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
  "unitId": "ja.gram.G053",
  "kind": "grammar",
  "form": "~ないまでも",
  "meaning": "even if not as far as X at least",
  "examplePattern": "毎日とは言わないまでも、週に一度は運動したい。",
  "commonError": "[all] confuses it with までもない",
  "contrastNote": "vs までもない: ないまでも sets a lower goal",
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
  "unitId": "ja.gram.G087",
  "kind": "grammar",
  "form": "~をおいて他に~ない",
  "meaning": "no other than",
  "examplePattern": "彼をおいてほかに適任者はいない。",
  "commonError": "[all] *彼をおいて適任者だ (needs ほかにない)",
  "contrastNote": "vs しか…ない: をおいて is formal praise",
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
  "unitId": "ja.gram.G063",
  "kind": "grammar",
  "form": "~にかけては",
  "meaning": "when it comes to skill in",
  "examplePattern": "料理にかけては、彼女の右に出る者はいない。",
  "commonError": "[all] uses it for weaknesses",
  "contrastNote": "vs に関しては / なら: にかけては praises skill",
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
  "unitId": "ja.gram.G140",
  "kind": "grammar",
  "form": "~まい",
  "meaning": "probably won't / won't (will)",
  "examplePattern": "もう二度とあんな店には行くまい。",
  "commonError": "[all] attaches まい to the negative stem of godan verbs (*行かまい → 行くまい) and is unsure of the する / 来る forms (するまい / すまい, 来るまい / こまい)",
  "contrastNote": "vs ないだろう / ないつもり: まい is literary",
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
  "unitId": "ja.gram.G197",
  "kind": "grammar",
  "form": "~ひいては",
  "meaning": "and by extension",
  "examplePattern": "個人の努力が、ひいては社会の発展につながる。",
  "commonError": "[all] uses it for simple additions",
  "contrastNote": "vs さらに: ひいては = by extension",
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
  "unitId": "ja.gram.G213",
  "kind": "grammar",
  "form": "~いかんにかかわらず / ~いかんによらず",
  "meaning": "whatever X turns out",
  "examplePattern": "理由のいかんにかかわらず、遅刻は認めない。",
  "commonError": "[all] uses it in speech",
  "contrastNote": "vs にかかわらず: いかん adds formality",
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
  "unitId": "ja.gram.G220",
  "kind": "grammar",
  "form": "~にひとしい / ~も同然",
  "meaning": "is equal to",
  "examplePattern": "こんな給料では、ただ働きに等しい。",
  "commonError": "[all] uses it for literal equality only",
  "contrastNote": "vs にほかならない: 等しい = virtually equal",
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
  "unitId": "ja.gram.G261",
  "kind": "grammar",
  "form": "~にほかならない (essay)",
  "meaning": "none other than",
  "examplePattern": "この結果は努力の成果にほかならない。",
  "commonError": "[all] uses it in speech",
  "contrastNote": "vs に過ぎない: affirms vs belittles",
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
  "unitId": "ja.gram.G285",
  "kind": "grammar",
  "form": "~わけ / ~わけよ",
  "meaning": "explaining background (rhetorical)",
  "examplePattern": "それで、遅れたわけ？",
  "commonError": "[all] uses わけ in formal contexts",
  "contrastNote": "vs のだ: わけ is conversational",
  "unitRegister": "casual",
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
 }
]
SCHEMA
{ "promptVersion": "contexts@1", "units": [ { "unitId": string, "contexts": [ { "text": string, "register": "formal"|"neutral"|"casual", "situation": string (short English label), "medium": "speech"|"chat"|"email"|"story"|"news", "heldOut": boolean, "targetSpan": [number, number], "gloss": { "en": string, "de": string, "zh": string } } ] } ] }
