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
  "unitId": "ja.gram.G062",
  "kind": "grammar",
  "form": "~を通じて / ~を通して",
  "meaning": "throughout; through the medium of",
  "examplePattern": "この地域は一年を通じて暖かい。",
  "commonError": "[all] confuses を通じて (medium) with によって (agent)",
  "contrastNote": "vs にわたって / によって: を通じて = throughout or via",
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
  "unitId": "ja.gram.G073",
  "kind": "grammar",
  "form": "~上に",
  "meaning": "in addition to",
  "examplePattern": "この部屋は狭い上に、日当たりも悪い。",
  "commonError": "[all] mixes positive and negative points",
  "contrastNote": "vs うえで / ばかりか: 上に adds the same direction",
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
  "unitId": "ja.gram.G092",
  "kind": "grammar",
  "form": "~てたまらない",
  "meaning": "unbearably",
  "examplePattern": "会いたくてたまらない。",
  "commonError": "[all] uses it with others' feelings",
  "contrastNote": "vs てならない: たまらない is stronger, physical",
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
  "unitId": "ja.gram.G154",
  "kind": "grammar",
  "form": "~っぱなし",
  "meaning": "left in a state",
  "examplePattern": "水を出しっぱなしにしないで。",
  "commonError": "[all] uses it for intended states",
  "contrastNote": "vs まま: っぱなし = careless neglect",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.G191",
  "kind": "grammar",
  "form": "~からすると / ~からすれば / ~から見て",
  "meaning": "judging from",
  "examplePattern": "彼の話し方からすると、関西出身だろう。",
  "commonError": "[all] confuses it with によると (source)",
  "contrastNote": "vs からいうと / によると: からすると = basis of judgement",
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
  "unitId": "ja.gram.G230",
  "kind": "grammar",
  "form": "~とされる",
  "meaning": "is regarded as",
  "examplePattern": "この地域は日本酒の発祥地とされる。",
  "commonError": "[all] uses it for personal opinions",
  "contrastNote": "vs と言われる: とされる is formal, official",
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
  "unitId": "ja.gram.G265",
  "kind": "grammar",
  "form": "~ておく",
  "meaning": "do in advance",
  "examplePattern": "お客さんが来る前に、部屋を片付けておこう。",
  "commonError": "[all] uses ておく for natural states",
  "contrastNote": "vs てある: action vs resulting state",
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
  "unitId": "ja.gram.G050",
  "kind": "grammar",
  "form": "~てからでないと / ~てからでなければ",
  "meaning": "not until after X",
  "examplePattern": "親と相談してからでないと、返事できない。",
  "commonError": "[all] drops the negative result",
  "contrastNote": "vs たあとで / ないと: requires X first",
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
  "unitId": "ja.gram.G064",
  "kind": "grammar",
  "form": "~だけは",
  "meaning": "at least that much",
  "examplePattern": "これだけは忘れないでください。",
  "commonError": "[all] confuses だけは with だけ (only)",
  "contrastNote": "vs ぐらい / だけ: だけは = at least this much",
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
  "unitId": "ja.gram.G088",
  "kind": "grammar",
  "form": "~に限る",
  "meaning": "nothing beats; best to do",
  "examplePattern": "疲れた時は寝るに限る。",
  "commonError": "[all] confuses に限る with に限り",
  "contrastNote": "vs がいい / 限り: に限る recommends",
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
  "unitId": "ja.gram.G120",
  "kind": "grammar",
  "form": "~っこない",
  "meaning": "no chance (colloquial)",
  "examplePattern": "一日で終わりっこない。",
  "commonError": "[all] uses it in writing",
  "contrastNote": "vs わけがない: っこない is casual",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.G205",
  "kind": "grammar",
  "form": "~に応えて",
  "meaning": "answering (expectation)",
  "examplePattern": "ファンの声に応えて、再演が決まった。",
  "commonError": "[all] confuses 応えて and 応じて",
  "contrastNote": "vs に応じて: に応えて = meets an expectation",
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
  "unitId": "ja.gram.G222",
  "kind": "grammar",
  "form": "~くらいなら / ~ぐらいなら",
  "meaning": "rather than doing such a thing",
  "examplePattern": "途中でやめるぐらいなら、最初からやらないほうがいい。",
  "commonError": "[all] uses it neutrally",
  "contrastNote": "vs よりは: くらいなら rejects X strongly",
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
  "unitId": "ja.gram.G282",
  "kind": "grammar",
  "form": "~ていうか / ~というか",
  "meaning": "or rather (reframing)",
  "examplePattern": "おいしいっていうか、懐かしい味。",
  "commonError": "[all] uses it to start every sentence",
  "contrastNote": "vs っていうより: reframing",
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
  "unitId": "ja.gram.G005",
  "kind": "grammar",
  "form": "~だけあって",
  "meaning": "worthy of X, result fits expectation",
  "examplePattern": "プロだけあって、さすがに上手だ。",
  "commonError": "[all] uses だけあって for disappointments",
  "contrastNote": "vs だけに: だけあって = result matches status, positive",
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
  "unitId": "ja.gram.G028",
  "kind": "grammar",
  "form": "~にしては",
  "meaning": "considering that; unexpectedly",
  "examplePattern": "十歳にしては、しっかりしている。",
  "commonError": "[all] uses にしては for general proportion",
  "contrastNote": "vs わりには / として: specific standard",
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
  "unitId": "ja.gram.G110",
  "kind": "grammar",
  "form": "~までもない",
  "meaning": "no need to go as far as",
  "examplePattern": "わざわざ行くまでもない。電話で十分だ。",
  "commonError": "[all] confuses it with ないまでも",
  "contrastNote": "vs ことはない: までもない = too obvious/unnecessary",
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
  "unitId": "ja.gram.G123",
  "kind": "grammar",
  "form": "~ものか / ~もんか",
  "meaning": "emphatic denial",
  "examplePattern": "あんな店、二度と行くものか。",
  "commonError": "[all] reads it as a question",
  "contrastNote": "vs わけがない: ものか is emotional",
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
  "unitId": "ja.gram.G139",
  "kind": "grammar",
  "form": "~と考えられる / ~とみられる",
  "meaning": "is considered",
  "examplePattern": "この遺跡は千年前のものと考えられる。",
  "commonError": "[all] uses と思う in academic writing",
  "contrastNote": "vs と思う: impersonal, written",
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
  "unitId": "ja.gram.G156",
  "kind": "grammar",
  "form": "~づらい / ~にくい",
  "meaning": "hard to do (psych. / physical)",
  "examplePattern": "この靴は歩きづらい。",
  "commonError": "[all] uses づらい for objective properties",
  "contrastNote": "vs がたい: づらい = discomfort",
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
