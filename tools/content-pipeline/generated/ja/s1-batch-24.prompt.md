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
  "unitId": "ja.gram.G043",
  "kind": "grammar",
  "form": "~ともなると / ~ともなれば",
  "meaning": "when it comes to being X (high stage)",
  "examplePattern": "社長ともなると、責任も重い。",
  "commonError": "[all] uses ともなると for low stages",
  "contrastNote": "vs となると / ならば: ともなると marks a high status",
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
  "unitId": "ja.gram.G067",
  "kind": "grammar",
  "form": "~のみならず",
  "meaning": "not only (formal)",
  "examplePattern": "彼は国内のみならず、海外でも有名だ。",
  "commonError": "[all] uses it in speech",
  "contrastNote": "vs ばかりか / だけでなく: のみならず is written",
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
  "unitId": "ja.gram.G090",
  "kind": "grammar",
  "form": "~てやまない",
  "meaning": "keep feeling strongly (hope, love)",
  "examplePattern": "皆様のご健康を願ってやみません。",
  "commonError": "[all] uses it with negative feelings in casual speech",
  "contrastNote": "vs てならない: てやまない is formal and positive",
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
  "unitId": "ja.gram.G132",
  "kind": "grammar",
  "form": "~にほかならない",
  "meaning": "nothing other than",
  "examplePattern": "この成功は努力の結果にほかならない。",
  "commonError": "[all] uses it in casual speech",
  "contrastNote": "vs に違いない: にほかならない asserts identity",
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
  "unitId": "ja.gram.G155",
  "kind": "grammar",
  "form": "~がたい",
  "meaning": "hard to (emotional/abstract)",
  "examplePattern": "彼の話は信じがたい。",
  "commonError": "[all] uses がたい for physical difficulty (*この本は読みがたい)",
  "contrastNote": "vs にくい / づらい: がたい = almost impossible to accept",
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
  "unitId": "ja.gram.G175",
  "kind": "grammar",
  "form": "~を契機に",
  "meaning": "taking X as the turning point",
  "examplePattern": "就職を契機に、一人暮らしを始めた。",
  "commonError": "[all] uses it in casual speech",
  "contrastNote": "vs きっかけに: 契機 is formal",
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
  "unitId": "ja.gram.G200",
  "kind": "grammar",
  "form": "~を踏まえて",
  "meaning": "taking into account",
  "examplePattern": "前回の反省を踏まえて、改善策を考えた。",
  "commonError": "[all] uses it in casual speech",
  "contrastNote": "vs に基づいて: を踏まえて = building on",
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
  "unitId": "ja.gram.G248",
  "kind": "grammar",
  "form": "~ことなく",
  "meaning": "without (ever) doing",
  "examplePattern": "彼は休むことなく働き続けた。",
  "commonError": "[all] uses it in casual speech",
  "contrastNote": "vs ないで: ことなく is formal",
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
  "unitId": "ja.gram.G252",
  "kind": "grammar",
  "form": "~ものがある",
  "meaning": "there's something (impression)",
  "examplePattern": "彼の言葉には人を動かすものがある。",
  "commonError": "[all] uses ものがある for literal objects",
  "contrastNote": "vs ことがある: ものがある = impression",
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
  "unitId": "ja.gram.G083",
  "kind": "grammar",
  "form": "~極まりない / ~極まる",
  "meaning": "extremely (negative nuance)",
  "examplePattern": "彼の態度は失礼極まりない。",
  "commonError": "[all] uses it with positive praise",
  "contrastNote": "vs の至り / といったらない: 極まりない is formal-negative",
  "unitRegister": "formal",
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
  "unitId": "ja.gram.G192",
  "kind": "grammar",
  "form": "~にしてみれば / ~にしたら",
  "meaning": "from X's own standpoint",
  "examplePattern": "親にしてみれば、心配するのは当然だ。",
  "commonError": "[all] uses it about oneself",
  "contrastNote": "vs にとって: にしてみれば = empathetic viewpoint",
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
  "unitId": "ja.gram.G219",
  "kind": "grammar",
  "form": "~に越したことはない",
  "meaning": "best is to",
  "examplePattern": "安全に越したことはない。",
  "commonError": "[all] uses it for strong obligation",
  "contrastNote": "vs に限る: に越したことはない is mild advice",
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
  "unitId": "ja.gram.G225",
  "kind": "grammar",
  "form": "~なり~なり",
  "meaning": "either (choose one)",
  "examplePattern": "電話するなりメールするなりして、連絡してください。",
  "commonError": "[all] uses it for past events",
  "contrastNote": "vs か: なり…なり = suggests options",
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
  "unitId": "ja.gram.G249",
  "kind": "grammar",
  "form": "~ところを",
  "meaning": "in spite of (humble apology)",
  "examplePattern": "お休みのところを申し訳ありません。",
  "commonError": "[all] uses it outside polite formulas",
  "contrastNote": "vs にもかかわらず: ところを is a polite set frame",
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
  "unitId": "ja.gram.G277",
  "kind": "grammar",
  "form": "~っす",
  "meaning": "casual polite です",
  "examplePattern": "お疲れっす！",
  "commonError": "[all] uses っす to real superiors",
  "contrastNote": "vs です: youth/sports speech",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.G033",
  "kind": "grammar",
  "form": "~にせよ / ~にしろ / ~にしても",
  "meaning": "even if / whichever way",
  "examplePattern": "行くにせよ行かないにせよ、連絡してください。",
  "commonError": "[all] mixes にせよ and にしても in one pair",
  "contrastNote": "vs としても / ても: にせよ is formal",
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
  "unitId": "ja.gram.G037",
  "kind": "grammar",
  "form": "~ようものなら",
  "meaning": "if X ever happened (bad outcome)",
  "examplePattern": "社長に反対しようものなら、首になる。",
  "commonError": "[all] uses the dictionary form (*反対するものなら → 反対しようものなら)",
  "contrastNote": "vs ものなら / たら: ようものなら warns of disaster",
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
  "unitId": "ja.gram.G104",
  "kind": "grammar",
  "form": "~を余儀なくされる",
  "meaning": "forced into",
  "examplePattern": "台風で、試合は中止を余儀なくされた。",
  "commonError": "[all] uses it with verbs directly (needs noun + を)",
  "contrastNote": "vs させられる: 余儀なくされる is formal news style",
  "unitRegister": "formal",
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
  "unitId": "ja.gram.G118",
  "kind": "grammar",
  "form": "~かねない",
  "meaning": "could well (bad outcome)",
  "examplePattern": "このままでは事故を起こしかねない。",
  "commonError": "[all] uses it for good outcomes",
  "contrastNote": "vs かねる: かねない = risk of bad outcome",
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
  "unitId": "ja.gram.G158",
  "kind": "grammar",
  "form": "~が早いか / ~や否や",
  "meaning": "as soon as",
  "examplePattern": "ベルが鳴るが早いか、生徒たちは教室を飛び出した。",
  "commonError": "[all] uses it for one's own future plans",
  "contrastNote": "vs とたん / なり: written, past events",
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
