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
  "unitId": "ja.gram.G026",
  "kind": "grammar",
  "form": "~つつ(も)",
  "meaning": "while/although (written)",
  "examplePattern": "悪いと知りつつ、嘘をついてしまった。",
  "commonError": "[all] uses つつ with different subjects",
  "contrastNote": "vs ながら: つつ is written",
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
  "unitId": "ja.gram.G042",
  "kind": "grammar",
  "form": "~(よ)うと~まいと / ~(よ)うが~まいが",
  "meaning": "whether or not",
  "examplePattern": "参加しようとしまいと、自由だ。",
  "commonError": "[all] *しないまい",
  "contrastNote": "vs にかかわらず: volitional pair is literary",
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
  "unitId": "ja.gram.G059",
  "kind": "grammar",
  "form": "~にとどまらず",
  "meaning": "not stopping at",
  "examplePattern": "この問題は一国にとどまらず、世界に広がった。",
  "commonError": "[all] uses it in speech",
  "contrastNote": "vs に限らず: にとどまらず = spreads beyond",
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
  "unitId": "ja.gram.G084",
  "kind": "grammar",
  "form": "~の至り",
  "meaning": "utmost (self-feeling, formal)",
  "examplePattern": "このような賞をいただき、光栄の至りです。",
  "commonError": "[all] uses it for others",
  "contrastNote": "vs きわまりない: の至り is a humble set phrase",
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
  "unitId": "ja.gram.G096",
  "kind": "grammar",
  "form": "~を禁じえない",
  "meaning": "cannot suppress (emotion)",
  "examplePattern": "事故の知らせに、驚きを禁じえない。",
  "commonError": "[all] uses it with actions",
  "contrastNote": "vs ずにはいられない: formal, emotion nouns only",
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
  "unitId": "ja.gram.G143",
  "kind": "grammar",
  "form": "~といっていい / ~と言っても過言ではない",
  "meaning": "one may say; not an exaggeration",
  "examplePattern": "彼は天才と言っても過言ではない。",
  "commonError": "[all] *過言ではないと言う",
  "contrastNote": "vs とは限らない: strong positive claim",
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
  "unitId": "ja.gram.G181",
  "kind": "grammar",
  "form": "~に至って / ~に至っては",
  "meaning": "only when it reached such a stage",
  "examplePattern": "事態がここに至って、ようやく政府が動いた。",
  "commonError": "[all] confuses it with に至るまで",
  "contrastNote": "vs に至るまで: に至って = only at that stage",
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
  "unitId": "ja.gram.G193",
  "kind": "grammar",
  "form": "~ときたら",
  "meaning": "as for X (complaint topic)",
  "examplePattern": "うちの息子ときたら、ゲームばかりしている。",
  "commonError": "[all] uses it for praise",
  "contrastNote": "vs は / といえば: ときたら = complaint topic",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.G201",
  "kind": "grammar",
  "form": "~に即して",
  "meaning": "in line with facts/rules",
  "examplePattern": "実情に即して、判断すべきだ。",
  "commonError": "[all] uses it for routes",
  "contrastNote": "vs に沿って: に即して = fits facts",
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
  "unitId": "ja.gram.G214",
  "kind": "grammar",
  "form": "~にひきかえ",
  "meaning": "in contrast to",
  "examplePattern": "兄の真面目さにひきかえ、弟は怠け者だ。",
  "commonError": "[all] uses it for neutral comparison",
  "contrastNote": "vs に対して: にひきかえ is evaluative",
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
  "unitId": "ja.gram.G229",
  "kind": "grammar",
  "form": "~と称する / ~と呼ばれる",
  "meaning": "called/so-called",
  "examplePattern": "医者と称する男が現れた。",
  "commonError": "[all] misses the 'self-proclaimed' nuance",
  "contrastNote": "vs という: と称する can imply doubt",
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
  "unitId": "ja.gram.G241",
  "kind": "grammar",
  "form": "~ごとし / ~ごとく / ~ごとき",
  "meaning": "like (archaic)",
  "examplePattern": "光陰矢のごとし。",
  "commonError": "[all] uses ごとき in polite self-reference",
  "contrastNote": "vs ように / みたいな: archaic simile",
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
  "unitId": "ja.gram.G279",
  "kind": "grammar",
  "form": "~ってば / ~ったら",
  "meaning": "insisting, impatience",
  "examplePattern": "早くしろってば！",
  "commonError": "[all] uses it neutrally",
  "contrastNote": "vs って: ってば adds frustration",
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
  "unitId": "ja.gram.G012",
  "kind": "grammar",
  "form": "~につき",
  "meaning": "because of / regarding (notice style)",
  "examplePattern": "工事中につき、通行止め。",
  "commonError": "[all] uses につき in conversation",
  "contrastNote": "vs によって / ので: につき appears on notices",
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
  "unitId": "ja.gram.G032",
  "kind": "grammar",
  "form": "~かと思いきや / ~と思いきや",
  "meaning": "expected X, but surprisingly Y",
  "examplePattern": "晴れるかと思いきや、雨が降り出した。",
  "commonError": "[all] uses it for expected outcomes",
  "contrastNote": "vs と思ったら / かと思うと: 思いきや is written and ironic",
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
  "unitId": "ja.gram.G071",
  "kind": "grammar",
  "form": "~もさることながら",
  "meaning": "X is of course so, but Y even more",
  "examplePattern": "デザインもさることながら、機能がすばらしい。",
  "commonError": "[all] uses it for contrasts",
  "contrastNote": "vs もちろん / はもとより: highlights the second point",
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
  "unitId": "ja.gram.G107",
  "kind": "grammar",
  "form": "~べく",
  "meaning": "in order to (formal)",
  "examplePattern": "問題を解決すべく、会議が開かれた。",
  "commonError": "[all] uses it with non-volitional goals",
  "contrastNote": "vs ために / ように: べく is written purpose",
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
  "unitId": "ja.gram.G126",
  "kind": "grammar",
  "form": "~ようにも~ない",
  "meaning": "want to but cannot",
  "examplePattern": "連絡しようにも、電話番号が分からない。",
  "commonError": "[all] uses a non-volitional verb",
  "contrastNote": "vs ようがない: ようにも…ない = attempt blocked",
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
  "unitId": "ja.gram.G148",
  "kind": "grammar",
  "form": "~まみれ",
  "meaning": "smeared with",
  "examplePattern": "汗まみれになって働いた。",
  "commonError": "[all] uses まみれ for abstract things like mistakes",
  "contrastNote": "vs だらけ: まみれ = covering a surface",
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
  "unitId": "ja.gram.G163",
  "kind": "grammar",
  "form": "~てからというもの",
  "meaning": "ever since (change)",
  "examplePattern": "子どもが生まれてからというもの、生活が一変した。",
  "commonError": "[all] uses it without a change",
  "contrastNote": "vs て以来: emphasises transformation",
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
