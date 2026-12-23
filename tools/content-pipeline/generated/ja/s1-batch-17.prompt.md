<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Japanese (ja-JP), variety Tokyo standard.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): 取引, 契約, 条件, 価格, 値上げ, 交渉, 支払い, 在庫, 依頼, 問い合わせ, 回答, 予算, 費用, 削減, 利益, 売上, 赤字, 見通し, 需要, 供給, 市場, 担当, 担当者, 責任者, 業務, 業績, 実績, 評価, 検討, 提案, 合意, 更新, 保証, 損害, 苦情, 対応, 期限, 延期, 変更, 修正, 確定, 仮, 正式, 物流, 輸送, 配送, 送料, 倉庫, 荷物, 税関, 関税, 輸入, 輸出, 到着, 数量, 重量, 容量, 単位, 交換, 生産, 製造, 工場, 製品, 原料, 原材料, 部品, 設備, 装置, 機械, 自動化, 効率, 改善, 計画, 予定表, 日程, 賞味期限, 品質, 検査, 基準, 原因, 報告書, 記録, 証明書, 分析, 成分, 表示, 衛生, 農家, 収穫, 香り, 湿気, 冷蔵, 冷凍, 食品, 栄養, 棚, 打ち合わせ, 会議, 資料, 書類, 報告, 連絡, 相談, 共有, 確認, 承知, 申し訳, ご迷惑, 念のため, 出張, 研修, 人事, 上司, 部下, 同僚, 署名, 添付, 返信, 日時, 都合, 調整, 課題, 対策, 方針, 目標, 景気, 不況, 物価, 円安, 円高, 金利, 株価, 株式, 投資, 資金, 借金, 税金, 消費税, 賃金, 給料, 雇用, 失業, 企業, 中小企業, 経営, 経営者, 戦略, 競争, 貿易, 倒産, 統計, 割合, 増加, 減少, 政府, 首相, 内閣, 与党, 野党, 国会, 選挙, 投票, 法案, 政策, 制度, 改正, 規制, 法律, 違反, 罰金, 裁判, 判決, 容疑者, 逮捕, 事件, 事故, 災害, 被害, 避難, 救助, 会見, 発表, 報道, 調査, 外交, 抗議, 支持, 批判, 責任, 権利, 義務, 自治体, 行政, 手続き, 申請, 許可, 少子化, 高齢化, 格差, 福祉, 年金, 介護, 育児, 差別, 地域, 環境, 温暖化, 二酸化炭素, 資源, リサイクル, プラスチック, 汚染, 保護, 医療, 診断, 治療, 予防, 症状, 感染, 健康診断, 体調, 睡眠, アレルギー, 食生活, 実験, 研究, 開発, 人工知能, 普及, 導入, 仕組み, データ, 個人情報, 設定, 入力, 保存, 削除, 障害, 通信, 画面, 操作, 視点, 主張, 議論, 結論, 傾向, 現象, 現状, 状況, 段階, 背景, 価値, 特徴, 規模, 範囲, 限界, 程度, 比較, 具体的, 適切, 深刻, 微妙, 相当, 次第に, 予測, 意識, 無視, 影響, 効果, 成果, 欠点, 長所, 短所, 危機, 工夫, 挑戦, 努力, 拡大, 実施, 実現, 達成, 発展, 是非, 関係者, 詳細, いずれ, 一方, ただし, 取り替える, 申し込む, 問い合わせる, 繰り返す, 追いつく, 基づく, 異なる, 占める, 勤める, 穏やか, 慎重, 余計.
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
  "unitId": "ja.gram.GF247",
  "kind": "grammar",
  "form": "~させられる",
  "meaning": "be made to do",
  "examplePattern": "子どものころ、ピアノを習わされた。",
  "commonError": "[all] stacks both forms (*習わされられた → 習わせられた / 習わされた) or shortens る-verbs (*食べさされた → 食べさせられた)",
  "contrastNote": "vs passive / potential: させられる = forced",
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
  "unitId": "ja.gram.GF107",
  "kind": "grammar",
  "form": "~さえ",
  "meaning": "even (extreme example)",
  "examplePattern": "子どもでさえ知っている。",
  "commonError": "[all] uses さえ with positive praise where まで fits",
  "contrastNote": "vs まで/も: さえ points to the lowest or most basic case",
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
  "unitId": "ja.gram.GF173",
  "kind": "grammar",
  "form": "~ついでに",
  "meaning": "while at it",
  "examplePattern": "買い物のついでに、郵便局に寄った。",
  "commonError": "[all] uses ついでに for simultaneous actions",
  "contrastNote": "vs ながら: ついでに = a side task added on",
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
  "unitId": "ja.gram.GF080",
  "kind": "grammar",
  "form": "~にしては",
  "meaning": "for (a person), surprisingly",
  "examplePattern": "初めてにしては上手ですね。",
  "commonError": "[all] uses にしては for general tendencies where わりに fits",
  "contrastNote": "vs わりに: にしては = given this specific status",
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
  "unitId": "ja.gram.GF108",
  "kind": "grammar",
  "form": "~こそ",
  "meaning": "precisely",
  "examplePattern": "今度こそ合格したい。",
  "commonError": "[all] adds こそ to every emphasis, sounding dramatic",
  "contrastNote": "vs からこそ: こそ marks one element, からこそ a reason",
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
  "unitId": "ja.gram.GF130",
  "kind": "grammar",
  "form": "~とは限らない",
  "meaning": "not necessarily",
  "examplePattern": "高い物がいい物とは限らない。",
  "commonError": "[all] uses it as a total denial",
  "contrastNote": "vs わけではない: とは限らない denies a generalisation",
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
  "unitId": "ja.gram.GF131",
  "kind": "grammar",
  "form": "~わけにはいかない",
  "meaning": "cannot afford to",
  "examplePattern": "大事な会議なので、休むわけにはいかない。",
  "commonError": "[all] uses ことができない for social impossibility",
  "contrastNote": "vs ことができない: わけにはいかない = not allowed by circumstances",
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
  "unitId": "ja.gram.GF144",
  "kind": "grammar",
  "form": "~わけだ",
  "meaning": "that explains it; so it follows",
  "examplePattern": "一日十時間勉強したのか。合格するわけだ。",
  "commonError": "[all] uses わけだ for new information without a basis",
  "contrastNote": "vs はずだ / のだ: わけだ draws a conclusion already reached",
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
  "unitId": "ja.gram.GF156",
  "kind": "grammar",
  "form": "~がち",
  "meaning": "prone to (usually negative)",
  "examplePattern": "冬は風邪をひきがちだ。",
  "commonError": "[all] uses がち for positive habits",
  "contrastNote": "vs やすい: がち = frequent bad tendency",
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
  "unitId": "ja.gram.GF157",
  "kind": "grammar",
  "form": "Nだらけ",
  "meaning": "full of (unwanted)",
  "examplePattern": "この作文は間違いだらけだ。",
  "commonError": "[all] uses だらけ for welcome abundance where いっぱい fits (宝石だらけの部屋 sounds messy, not rich)",
  "contrastNote": "vs いっぱい: いっぱい is neutral",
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
  "unitId": "ja.gram.GF183",
  "kind": "grammar",
  "form": "~たところ",
  "meaning": "upon doing, it turned out",
  "examplePattern": "先生に聞いたところ、親切に教えてくれた。",
  "commonError": "[all] confuses たところ (result) with ところだ (timing)",
  "contrastNote": "vs たら / ところだ: たところ narrates an outcome",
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
  "unitId": "ja.gram.GF184",
  "kind": "grammar",
  "form": "~につれて / ~にしたがって",
  "meaning": "as ... progresses",
  "examplePattern": "年をとるにつれて、体が弱くなる。",
  "commonError": "[all] uses につれて with one-off changes",
  "contrastNote": "vs ば…ほど: につれて = two gradual changes",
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
  "unitId": "ja.gram.GF195",
  "kind": "grammar",
  "form": "~によって / ~による",
  "meaning": "by (agent/means), depending on, due to",
  "examplePattern": "この絵はピカソによって描かれた。",
  "commonError": "[all] uses によって as agent in active sentences",
  "contrastNote": "vs で / に: によって is formal and multi-sense",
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
  "unitId": "ja.gram.GF204",
  "kind": "grammar",
  "form": "~のに対して",
  "meaning": "whereas (contrast)",
  "examplePattern": "兄が背が高いのに対して、弟は低い。",
  "commonError": "[all] confuses のに対して (contrast) with のに (complaint)",
  "contrastNote": "vs のに: のに対して is neutral comparison",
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
  "unitId": "ja.gram.GF081",
  "kind": "grammar",
  "form": "~くせに",
  "meaning": "in spite of being (blame)",
  "examplePattern": "知っているくせに、教えてくれない。",
  "commonError": "[EN/DE] uses くせに about oneself or in polite speech",
  "contrastNote": "vs のに: くせに blames the subject and is rude",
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
  "unitId": "ja.gram.GF109",
  "kind": "grammar",
  "form": "~まで (even)",
  "meaning": "even (as a surprising extra)",
  "examplePattern": "雨だけでなく、雪まで降ってきた。",
  "commonError": "[all] uses まで with the minimal case",
  "contrastNote": "vs さえ: まで = goes as far as, さえ = even the basic",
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
  "unitId": "ja.gram.GF123",
  "kind": "grammar",
  "form": "~ことはない",
  "meaning": "no need to",
  "examplePattern": "心配することはないよ。",
  "commonError": "[all] reads ことはない as 'never happened' (confusion with ことがない)",
  "contrastNote": "vs なくてもいい: ことはない reassures more strongly",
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
  "unitId": "ja.gram.GF124",
  "kind": "grammar",
  "form": "~てはならない",
  "meaning": "must not (formal)",
  "examplePattern": "このことを他人に話してはならない。",
  "commonError": "[all] uses it in casual conversation",
  "contrastNote": "vs てはいけない: ならない is formal or written",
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
  "unitId": "ja.gram.GF145",
  "kind": "grammar",
  "form": "~のではないか / ~のではないだろうか",
  "meaning": "I wonder whether; softened assertion",
  "examplePattern": "この案のほうがいいのではないでしょうか。",
  "commonError": "[all] reads it as a negative claim",
  "contrastNote": "vs かもしれない: のではないか is a polite assertion",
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
  "unitId": "ja.gram.GF205",
  "kind": "grammar",
  "form": "~というより",
  "meaning": "rather than saying",
  "examplePattern": "暑いというより、熱い。",
  "commonError": "[all] uses というより for simple comparisons",
  "contrastNote": "vs より: というより reframes the word choice",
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
