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
  "unitId": "ja.gram.G243",
  "kind": "grammar",
  "form": "~ならいざしらず",
  "meaning": "it would be one thing if",
  "examplePattern": "子どもならいざしらず、大人がそんなことをするとは。",
  "commonError": "[all] uses it neutrally",
  "contrastNote": "vs はともかく: ならいざしらず = only X could be excused",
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
  "unitId": "ja.gram.G256",
  "kind": "grammar",
  "form": "~ものではない",
  "meaning": "should not (or can't be)",
  "examplePattern": "人の悪口を言うものではない。",
  "commonError": "[all] confuses it with ことではない",
  "contrastNote": "vs ことではない: ものではない = social norm",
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
  "unitId": "ja.gram.G046",
  "kind": "grammar",
  "form": "~なくして(は)",
  "meaning": "without, (nothing can happen)",
  "examplePattern": "努力なくして成功はない。",
  "commonError": "[all] uses it with verbs",
  "contrastNote": "vs ないで / なければ: なくして follows nouns, formal",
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
  "unitId": "ja.gram.G085",
  "kind": "grammar",
  "form": "~たりとも~ない",
  "meaning": "not even one (minimum)",
  "examplePattern": "一円たりとも無駄にできない。",
  "commonError": "[all] uses it with large amounts",
  "contrastNote": "vs も / すら: たりとも + one + negative",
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
  "unitId": "ja.gram.G097",
  "kind": "grammar",
  "form": "~かぎりだ",
  "meaning": "extremely (feeling)",
  "examplePattern": "一人で夜道を歩くのは心細いかぎりだ。",
  "commonError": "[all] uses かぎりだ for others' feelings",
  "contrastNote": "vs きわまりない: かぎりだ = own feeling",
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
  "unitId": "ja.gram.G136",
  "kind": "grammar",
  "form": "~というものだ",
  "meaning": "that's what X is (judgement)",
  "examplePattern": "困っている人を助けるのが友達というものだ。",
  "commonError": "[all] uses it for personal facts",
  "contrastNote": "vs ことだ / ものだ: というものだ = definitional judgement",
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
  "unitId": "ja.gram.G184",
  "kind": "grammar",
  "form": "~がてら",
  "meaning": "while doing (outing)",
  "examplePattern": "散歩がてら、パンを買いに行った。",
  "commonError": "[all] uses it with stationary actions",
  "contrastNote": "vs ついでに / かたがた: がてら = outing doubles as errand",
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
  "unitId": "ja.gram.G207",
  "kind": "grammar",
  "form": "~をものともせず",
  "meaning": "defying",
  "examplePattern": "彼は怪我をものともせず、試合に出た。",
  "commonError": "[all] uses it for minor issues",
  "contrastNote": "vs にもかかわらず: をものともせず praises courage",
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
  "unitId": "ja.gram.G232",
  "kind": "grammar",
  "form": "~とばかりに / ~んばかりに",
  "meaning": "as if to say; nearly",
  "examplePattern": "彼は帰れと言わんばかりの顔をした。",
  "commonError": "[all] uses the plain form (*言うばかりに → 言わんばかりに)",
  "contrastNote": "vs かのように: んばかり = almost doing",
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
  "unitId": "ja.gram.G245",
  "kind": "grammar",
  "form": "~にして",
  "meaning": "at the stage of (one's own)",
  "examplePattern": "四十歳にして初めて海外旅行をした。",
  "commonError": "[all] reads it as で",
  "contrastNote": "vs で: にして = at that very stage",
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
  "unitId": "ja.gram.G035",
  "kind": "grammar",
  "form": "~とはいうものの",
  "meaning": "all the same (sentence-initial)",
  "examplePattern": "計画は良い。とはいうものの、実行は難しい。",
  "commonError": "[all] uses it clause-internally only",
  "contrastNote": "vs とはいえ: stiffer, sentence-initial",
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
  "unitId": "ja.gram.G047",
  "kind": "grammar",
  "form": "~ないことには",
  "meaning": "unless X is done, Y cannot",
  "examplePattern": "実物を見ないことには、決められない。",
  "commonError": "[all] follows it with a positive sentence",
  "contrastNote": "vs なければ / ない限り: ないことには requires a negative result",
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
  "unitId": "ja.gram.G112",
  "kind": "grammar",
  "form": "~には及ばない",
  "meaning": "no need (formal)",
  "examplePattern": "わざわざお越しいただくには及びません。",
  "commonError": "[all] uses it in casual speech",
  "contrastNote": "vs ことはない: には及ばない is formal",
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
  "unitId": "ja.gram.G166",
  "kind": "grammar",
  "form": "~か~ないかのうちに",
  "meaning": "just as X is barely over",
  "examplePattern": "ベルが鳴るか鳴らないかのうちに、教室を出た。",
  "commonError": "[all] mismatches the two verbs",
  "contrastNote": "vs とたん: stresses near simultaneity",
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
  "unitId": "ja.gram.G086",
  "kind": "grammar",
  "form": "Nとして~ない",
  "meaning": "no X whatsoever",
  "examplePattern": "誰一人として反対しなかった。",
  "commonError": "[all] uses として without the negative",
  "contrastNote": "vs ない / も: Nとして…ない = none at all",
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
  "unitId": "ja.gram.G196",
  "kind": "grammar",
  "form": "~に至っては",
  "meaning": "as for X (extreme case)",
  "examplePattern": "兄も成績が悪いが、弟に至っては全科目不合格だ。",
  "commonError": "[all] uses it for neutral topics",
  "contrastNote": "vs ときたら: に至っては = the extreme case",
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
  "unitId": "ja.gram.G217",
  "kind": "grammar",
  "form": "~にもまして",
  "meaning": "even more than",
  "examplePattern": "今年は例年にもまして暑い。",
  "commonError": "[all] uses it with ordinary comparisons",
  "contrastNote": "vs よりも: にもまして = surpasses an already high level",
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
  "unitId": "ja.gram.G234",
  "kind": "grammar",
  "form": "~と相まって",
  "meaning": "combined with",
  "examplePattern": "天気の良さと相まって、大勢の人が集まった。",
  "commonError": "[all] uses it for single causes",
  "contrastNote": "vs とともに: と相まって = synergy",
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
  "unitId": "ja.gram.G246",
  "kind": "grammar",
  "form": "~にあって",
  "meaning": "in the position of",
  "examplePattern": "困難な状況にあって、彼は冷静だった。",
  "commonError": "[all] uses it for simple places",
  "contrastNote": "vs において: にあって stresses circumstance",
  "unitRegister": "formal",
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
  "unitId": "ja.gram.G283",
  "kind": "grammar",
  "form": "~やん / ~へん / ~ねん / ~はる (Kansai)",
  "meaning": "Kansai tag/negation/emphasis/honorific",
  "examplePattern": "これ、めっちゃええやん。",
  "commonError": "[all] mixes Kansai forms into standard speech",
  "contrastNote": "vs じゃん / ない / んだ: regional equivalents",
  "unitRegister": "casual",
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
