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
  "unitId": "ja.gram.G016",
  "kind": "grammar",
  "form": "~上は",
  "meaning": "now that, so the only course is",
  "examplePattern": "こうなった上は、覚悟を決めるしかない。",
  "commonError": "[all] confuses 上は with 上で (after)",
  "contrastNote": "vs 以上は: 上は is stiffer and rarer",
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
  "unitId": "ja.gram.G038",
  "kind": "grammar",
  "form": "~ものなら",
  "meaning": "if it were possible / if you dare",
  "examplePattern": "やれるものなら、やってみろ。",
  "commonError": "[all] uses it with ordinary possible actions",
  "contrastNote": "vs ようものなら: ものなら uses potential verbs",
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
  "unitId": "ja.gram.G077",
  "kind": "grammar",
  "form": "~すら",
  "meaning": "even (stiffer than さえ)",
  "examplePattern": "名前すら思い出せない。",
  "commonError": "[all] uses すら in casual speech",
  "contrastNote": "vs さえ / だに: すら is written",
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
  "unitId": "ja.gram.G095",
  "kind": "grammar",
  "form": "~ずにはおかない / ~ないではおかない",
  "meaning": "will surely cause / compel",
  "examplePattern": "この映画は見る人を感動させずにはおかない。",
  "commonError": "[all] uses it about oneself",
  "contrastNote": "vs ずにはいられない: ずにはおかない = causes or compels others",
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
  "unitId": "ja.gram.G137",
  "kind": "grammar",
  "form": "~というものではない",
  "meaning": "it's not simply so",
  "examplePattern": "お金を払えばいいというものではない。",
  "commonError": "[all] uses it as a plain negative",
  "contrastNote": "vs わけではない: というものではない rejects a simplistic view",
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
  "unitId": "ja.gram.G180",
  "kind": "grammar",
  "form": "~折に / ~折には",
  "meaning": "on the occasion",
  "examplePattern": "お近くにお越しの折には、ぜひお立ち寄りください。",
  "commonError": "[all] uses 折 in casual speech",
  "contrastNote": "vs ときに: 折 = polite occasion",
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
  "unitId": "ja.gram.G206",
  "kind": "grammar",
  "form": "~をよそに",
  "meaning": "ignoring (concern)",
  "examplePattern": "周囲の心配をよそに、彼は一人で旅に出た。",
  "commonError": "[all] uses it with positive support",
  "contrastNote": "vs にもかかわらず: をよそに = disregarding others' feelings",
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
  "unitId": "ja.gram.G226",
  "kind": "grammar",
  "form": "~だの~だの",
  "meaning": "and so on (complaint listing)",
  "examplePattern": "高いだの遠いだのと文句ばかり言う。",
  "commonError": "[all] uses it neutrally",
  "contrastNote": "vs やら: だの is critical",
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
  "unitId": "ja.gram.G237",
  "kind": "grammar",
  "form": "~ず / ~ぬ / ~ざる",
  "meaning": "negative (old form)",
  "examplePattern": "知らぬ間に眠ってしまった。",
  "commonError": "[all] *しぬ / *しず (needs せぬ/せず)",
  "contrastNote": "vs ない: ず/ぬ survive in set phrases",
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
  "unitId": "ja.gram.G009",
  "kind": "grammar",
  "form": "~ゆえ(に) / ~がゆえに",
  "meaning": "because of (formal, noun-leaning)",
  "examplePattern": "若さゆえの過ちだ。",
  "commonError": "[all] uses ゆえに in speech",
  "contrastNote": "vs ので / ために: ゆえ is literary",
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
  "unitId": "ja.gram.G022",
  "kind": "grammar",
  "form": "~といえども",
  "meaning": "even if (stiff concession)",
  "examplePattern": "子どもといえども、責任はある。",
  "commonError": "[all] uses といえども in speech",
  "contrastNote": "vs としても / といっても: といえども is formal",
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
  "unitId": "ja.gram.G070",
  "kind": "grammar",
  "form": "~はおろか",
  "meaning": "let alone (extreme case omitted)",
  "examplePattern": "漢字はおろか、ひらがなも書けない。",
  "commonError": "[all] reverses the order of extremes",
  "contrastNote": "vs はもちろん / どころか: はおろか precedes a negative",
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
  "unitId": "ja.gram.G103",
  "kind": "grammar",
  "form": "~ずにはすまない / ~ないではすまない",
  "meaning": "will not end without doing",
  "examplePattern": "この責任は、謝らずにはすまない。",
  "commonError": "[all] uses it with personal wishes",
  "contrastNote": "vs ずにはおかない: ずにはすまない = social necessity",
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
  "unitId": "ja.gram.G119",
  "kind": "grammar",
  "form": "~得ない / ~えない",
  "meaning": "cannot possibly",
  "examplePattern": "そんなことはあり得ない。",
  "commonError": "[all] reads 得る only as える (both ありうる/ありえる exist)",
  "contrastNote": "vs かねる: 得ない = logically impossible",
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
  "unitId": "ja.gram.G146",
  "kind": "grammar",
  "form": "~げ",
  "meaning": "looking as if (feeling)",
  "examplePattern": "彼は寂しげに笑った。",
  "commonError": "[all] uses げ with own feelings",
  "contrastNote": "vs らしい: げ is literary appearance",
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
  "unitId": "ja.gram.G160",
  "kind": "grammar",
  "form": "~そばから",
  "meaning": "as soon as done, undone again",
  "examplePattern": "片付けるそばから、子どもが散らかす。",
  "commonError": "[all] uses it for one-off events",
  "contrastNote": "vs たとたん: repeated frustration",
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
  "unitId": "ja.gram.G239",
  "kind": "grammar",
  "form": "~ずじまい",
  "meaning": "ended without ever",
  "examplePattern": "旅行中、富士山を見ずじまいだった。",
  "commonError": "[all] uses it for intentional avoidance",
  "contrastNote": "vs ないまま: ずじまい = regret",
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
  "unitId": "ja.gram.G253",
  "kind": "grammar",
  "form": "~というものではない",
  "meaning": "not necessarily so",
  "examplePattern": "高ければいいというものではない。",
  "commonError": "[all] uses it as a simple negative",
  "contrastNote": "vs わけではない: rejects simplistic view",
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
  "unitId": "ja.gram.G040",
  "kind": "grammar",
  "form": "Vたら最後 / Vたが最後",
  "meaning": "once X happens, there is no way back",
  "examplePattern": "彼は寝たら最後、朝まで起きない。",
  "commonError": "[all] uses it for positive results",
  "contrastNote": "vs たら / が早いか: たら最後 = irreversible",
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
  "unitId": "ja.gram.G082",
  "kind": "grammar",
  "form": "~ことといったら / ~といったらない",
  "meaning": "extremely, beyond words",
  "examplePattern": "あの店員の態度の悪さといったらない。",
  "commonError": "[all] uses it with neutral facts",
  "contrastNote": "vs ことは / ほど: といったらない = emotional extreme",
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
