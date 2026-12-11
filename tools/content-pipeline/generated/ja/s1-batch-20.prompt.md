<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Japanese (ja-JP), variety Tokyo standard.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): 発注, 入庫, 品質管理, 抹茶, 議事録, お手数をおかけします, 為替, 迅速, 納期, 出庫, 工程, 議題, 差し支えなければ, 決算, 前提, 円滑, 見積もり, 棚卸し, 了承, 収益, 根拠, 調達, 受注, 仕入れ, 取引, 取引先, 仕入先, 納品, 納入, 契約, 契約書, 条件, 単価, 価格, 値上げ, 値下げ, 値引き, 交渉, 価格交渉, 請求書, 請求, 支払い, 支払条件, 入金, 送金, 前払い, 後払い, 掛け売り, 在庫, 在庫切れ, 欠品, 品切れ, 入荷, 出荷, 発送, 手配, 段取り, 依頼, 依頼書, 問い合わせ, 回答, 返答, 承認, 決裁, 稟議, 根回し, 予算, 費用, 経費, 原価, コスト削減, 削減, 利益, 売上, 赤字, 黒字, 採算, 見込み, 見通し, 需要, 供給, 需給, 市場, 相場, 取扱, 扱う, 担当, 担当者, 窓口, 責任者, 部署, 業者, 業務, 業績, 実績, 評価, 選定, 比較検討, 検討, 提案, 提示, 条件交渉, 合意, 更新, 解約, 違約金, 保証, 補償, 賠償, 損害, クレーム, 苦情, 対応, 至急, 期日, 期限, 延期, 前倒し, 遅延, 変更, 修正, 確定, 仮, 正式, 物流, 輸送, 配送, 運送, 運賃, 送料, 倉庫, 保管, 積み込み, 荷物, 荷主, 貨物, 梱包, 包装, 段ボール, パレット, コンテナ, 通関, 税関, 関税, 輸入, 輸出, 船便, 航空便, 到着, 到着予定, 追跡, 紛失, 破損, 数量, 重量, 容量, 寸法, 単位, 内訳, 明細, 伝票, 受取, 検品, 返品, 交換, 差し替え, 過不足, 照合, 生産, 製造, 工場, 製品, 原料, 原材料, 資材, 部品, 量産, 稼働, 設備, 装置, 機械, 自動化, 効率, 効率化, 改善, 廃棄, 計画, 予定表, 日程, 人手不足, 委託, 賞味期限, 消費期限, 品質, 検査, 規格, 仕様, 基準, 不良品, 不具合, 原因, 報告書, 記録, 証明書, 分析, 成分, 表示, 原産地, 監査, 認証, 衛生, 微生物, 産地, 生産者, 農家, 収穫, 粉末, 風味, 香り, 苦味, 鮮度, 酸化, 湿気, 冷蔵, 冷凍, 常温, 食品, 飲料, 添加物, 栄養, カフェイン, 小売, 販売店, 棚, 打ち合わせ, 会議, 資料, 書類, 報告, 連絡, 相談, 共有, 確認, 承知, 恐縮, 拝見, 拝読, 申し訳, お詫び, ご迷惑, ご査収, ご教示, 念のため, 取り急ぎ, 引き継ぎ, 異動, 出張, 残業, 研修, 昇進, 人事, 上司, 部下, 同僚, 先方, 弊社, 御社, 署名, 添付, 転送, 返信, 宛先, 件名, 日時, 都合, 調整, 進捗, 課題, 対策, 方針, 目標, 優先順位, 懸念, 支障, 差し支え, 不明点, 補足, 景気, 不況, 物価, インフレ, 円安, 円高, 為替レート, 金利, 株価, 株式, 投資, 資金, 資本.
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
  "unitId": "ja.gram.G061",
  "kind": "grammar",
  "form": "~にわたって",
  "meaning": "spanning (time/range)",
  "examplePattern": "三日間にわたって会議が行われた。",
  "commonError": "[all] uses it for single points",
  "contrastNote": "vs を通じて / にかけて: にわたって = whole span",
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
  "unitId": "ja.gram.G079",
  "kind": "grammar",
  "form": "~こそ",
  "meaning": "precisely X (emphasis)",
  "examplePattern": "これこそ私が探していた本だ。",
  "commonError": "[all] adds こそ to negative excuses",
  "contrastNote": "vs からこそ: こそ marks one element",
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
  "unitId": "ja.gram.G124",
  "kind": "grammar",
  "form": "~とは限らない",
  "meaning": "not necessarily",
  "examplePattern": "お金持ちが幸せだとは限らない。",
  "commonError": "[all] uses it as total denial",
  "contrastNote": "vs わけではない: とは限らない denies a rule",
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
  "unitId": "ja.gram.G202",
  "kind": "grammar",
  "form": "~に沿って",
  "meaning": "along (plan/policy)",
  "examplePattern": "マニュアルに沿って作業してください。",
  "commonError": "[all] uses it for facts",
  "contrastNote": "vs に即して: に沿って = follow a line or plan",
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
  "unitId": "ja.gram.G278",
  "kind": "grammar",
  "form": "~って(quotation/topic)",
  "meaning": "contraction of と/という",
  "examplePattern": "田中って人、知ってる？",
  "commonError": "[all] uses って in writing",
  "contrastNote": "vs は / という: casual",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.G049",
  "kind": "grammar",
  "form": "~次第で(は)",
  "meaning": "depending on",
  "examplePattern": "結果次第で、方針を変える。",
  "commonError": "[all] confuses it with 次第 (as soon as)",
  "contrastNote": "vs によって / いかんで: 次第で = the outcome decides",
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
  "unitId": "ja.gram.G109",
  "kind": "grammar",
  "form": "~ねばならない",
  "meaning": "must (stiff)",
  "examplePattern": "我々はこの問題に取り組まねばならない。",
  "commonError": "[all] *しねばならない (needs せねば)",
  "contrastNote": "vs なければならない: ねば is written",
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
  "unitId": "ja.gram.G125",
  "kind": "grammar",
  "form": "~ないことはない / ~なくはない",
  "meaning": "not that it isn't (weak affirmation)",
  "examplePattern": "行けないことはないが、少し遠い。",
  "commonError": "[all] reads the double negative as negative",
  "contrastNote": "vs わけではない: weak affirmation",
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
  "unitId": "ja.gram.G135",
  "kind": "grammar",
  "form": "~かのようだ",
  "meaning": "as if",
  "examplePattern": "彼は何も知らないかのように振る舞った。",
  "commonError": "[all] drops か (*知らないのように)",
  "contrastNote": "vs ようだ / みたいだ: かのようだ = counterfactual appearance",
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
  "unitId": "ja.gram.G153",
  "kind": "grammar",
  "form": "~きり / ~っきり",
  "meaning": "since then, only (no further)",
  "examplePattern": "彼とは去年会ったきりだ。",
  "commonError": "[all] uses きり for ongoing contact",
  "contrastNote": "vs たまま: きり = and nothing since",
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
  "unitId": "ja.gram.G169",
  "kind": "grammar",
  "form": "~うちに",
  "meaning": "while / before it changes",
  "examplePattern": "若いうちに、いろいろ経験したほうがいい。",
  "commonError": "[all] uses あいだに for changeable states",
  "contrastNote": "vs あいだに: うちに = before change",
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
  "unitId": "ja.gram.G177",
  "kind": "grammar",
  "form": "~に伴って / ~に伴い",
  "meaning": "accompanying a change",
  "examplePattern": "人口の増加に伴い、住宅が不足している。",
  "commonError": "[all] uses it in casual talk",
  "contrastNote": "vs につれて / とともに: に伴い is formal",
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
  "unitId": "ja.gram.G190",
  "kind": "grammar",
  "form": "~としては",
  "meaning": "in the capacity of; as for",
  "examplePattern": "私としては、反対です。",
  "commonError": "[all] confuses としては and にとっては",
  "contrastNote": "vs にとって / として: としては = in my capacity",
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
  "unitId": "ja.gram.G204",
  "kind": "grammar",
  "form": "~に反して / ~に反し",
  "meaning": "contrary to",
  "examplePattern": "予想に反して、彼が勝った。",
  "commonError": "[all] confuses it with に対して (towards)",
  "contrastNote": "vs に対して: に反して = contrary to",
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
  "unitId": "ja.gram.G216",
  "kind": "grammar",
  "form": "~かわりに",
  "meaning": "instead; in return",
  "examplePattern": "料理を作るかわりに、皿を洗ってね。",
  "commonError": "[all] confuses replacement and exchange",
  "contrastNote": "vs 一方で: かわりに = substitution",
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
  "unitId": "ja.gram.G258",
  "kind": "grammar",
  "form": "~(の)ではないだろうか",
  "meaning": "I wonder if it is not (hedge)",
  "examplePattern": "もう少し検討が必要ではないだろうか。",
  "commonError": "[all] reads it as a negative opinion",
  "contrastNote": "vs でしょう: polite assertion",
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
  "unitId": "ja.gram.G270",
  "kind": "grammar",
  "form": "~てしまう (regret/ completion)",
  "meaning": "completion with regret",
  "examplePattern": "大事な書類をなくしてしまった。",
  "commonError": "[all] misses regret nuance",
  "contrastNote": "vs ておく: completion vs preparation",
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
  "unitId": "ja.gram.G281",
  "kind": "grammar",
  "form": "~みたいな / ~的な",
  "meaning": "like (vague)",
  "examplePattern": "なんか、運命みたいな？",
  "commonError": "[all] uses 的な in writing",
  "contrastNote": "vs ような: hedging filler",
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
  "unitId": "ja.gram.G003",
  "kind": "grammar",
  "form": "~ことから",
  "meaning": "grounds for a conclusion or origin of a name",
  "examplePattern": "顔が似ていることから、兄弟だと分かった。",
  "commonError": "[all] uses ことから for direct personal reasons (*疲れたことから休む)",
  "contrastNote": "vs ので: ことから gives evidence or origin",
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
  "unitId": "ja.gram.G025",
  "kind": "grammar",
  "form": "~ながら(も)",
  "meaning": "while/although (same subject)",
  "examplePattern": "狭いながらも、楽しい我が家だ。",
  "commonError": "[all] confuses it with simultaneous ながら",
  "contrastNote": "vs つつ / のに: concessive ながら uses states",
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
