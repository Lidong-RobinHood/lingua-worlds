<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Japanese (ja-JP), variety Tokyo standard.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): 荷物, 工場, 機械, 計画, 会議, 連絡, 相談, 出張, 給料, 法律, 事故, 研究, 世話, 得意, ちゃんと, はっきり, スケジュール, サービス, アルバイト, 勉強, 手紙, 大丈夫, 新聞, 無理, 留守, 怪我, 約束, 結構, 質問, 人間, 野菜, 大変, 全然, 用意, 運転, 大事, 丁寧, 受付, 場合, よろしくお願いいたします, お疲れ様です, 片付ける, 仕方, 寝坊.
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
  "unitId": "ja.gram.GF231",
  "kind": "grammar",
  "form": "Vている (resultant state)",
  "meaning": "state after a change: 結婚している, 開いている",
  "examplePattern": "窓が開いている。",
  "commonError": "[ZH] reads 結婚している as 'getting married now'",
  "contrastNote": "vs てある: ている = state, てある = someone did it on purpose",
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
  "unitId": "ja.gram.GF232",
  "kind": "grammar",
  "form": "~てみる",
  "meaning": "try doing",
  "examplePattern": "この服を着てみてもいいですか。",
  "commonError": "[all] uses てみる for effortful attempts (*起きてみたが起きられない)",
  "contrastNote": "vs ようとする: てみる = try and see",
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
  "unitId": "ja.gram.GF039",
  "kind": "grammar",
  "form": "Vないで",
  "meaning": "'without doing'; 'do X instead of Y'",
  "examplePattern": "傘を持たないで出かけた。",
  "commonError": "[all] uses なくて for 'without' (*持たなくて出かけた)",
  "contrastNote": "vs なくて: ないで = manner/instead, なくて = cause",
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
  "unitId": "ja.gram.GF047",
  "kind": "grammar",
  "form": "Vのは~だ / Vのが好き",
  "meaning": "nominaliser の for events you see or feel",
  "examplePattern": "子どもが歌うのが聞こえる。",
  "commonError": "[all] uses こと with 見る/聞こえる (*歌うことが聞こえる)",
  "contrastNote": "vs こと: perception verbs need の",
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
  "unitId": "ja.gram.GF055",
  "kind": "grammar",
  "form": "~匹, ~杯, ~階, ~足, ~軒, ~頭, ~羽, ~件, ~番",
  "meaning": "more counters; rule-based voicing (section 5.5)",
  "examplePattern": "この建物は十階まであります。",
  "commonError": "[all] misses the sound changes of these counters (*さんひき → さんびき, *ろくはい → ろっぱい, *さんけん → さんげん)",
  "contrastNote": "vs ~回: 階 = floor, 回 = times",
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
  "unitId": "ja.gram.GF065",
  "kind": "grammar",
  "form": "~ので / ~なので",
  "meaning": "softer, objective reason; N/な-adj + なので",
  "examplePattern": "熱があるので、休みます。",
  "commonError": "[all] *学生ので (needs なので after nouns)",
  "contrastNote": "vs から: ので sounds objective and polite",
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
  "unitId": "ja.gram.GF071",
  "kind": "grammar",
  "form": "Vる予定だ / N予定",
  "meaning": "scheduled plan",
  "examplePattern": "会議は三時に始まる予定です。",
  "commonError": "[all] uses 予定 for vague wishes",
  "contrastNote": "vs つもり: 予定 is fixed by a schedule",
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
  "unitId": "ja.gram.GF101",
  "kind": "grammar",
  "form": "それに / その上 / さらに",
  "meaning": "moreover",
  "examplePattern": "この部屋は広い。それに安い。",
  "commonError": "[all] uses それに for opposite facts",
  "contrastNote": "vs しかも: しかも adds a surprising feature",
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
  "unitId": "ja.gram.GF117",
  "kind": "grammar",
  "form": "~たほうがいい / ~ないほうがいい",
  "meaning": "advice: you had better",
  "examplePattern": "早く寝たほうがいいですよ。",
  "commonError": "[all] uses the dictionary form for advice (寝るほうがいい is possible but general; advice is 早く寝たほうがいい)",
  "contrastNote": "vs べきだ: ほうがいい is friendly advice",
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
  "unitId": "ja.gram.GF147",
  "kind": "grammar",
  "form": "~すぎる",
  "meaning": "too much",
  "examplePattern": "昨日は飲みすぎました。",
  "commonError": "[all] *おいしいすぎる (drop い: おいしすぎる)",
  "contrastNote": "vs すぎ (noun): 飲みすぎだ is a noun predicate",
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
  "unitId": "ja.gram.GF193",
  "kind": "grammar",
  "form": "Nで/から作る",
  "meaning": "made of / made from",
  "examplePattern": "このお酒は米から作られています。",
  "commonError": "[all] mixes で (material still visible: 木で作った机) and から (material transformed: 米から作る酒); learners use で for both",
  "contrastNote": "vs で: で = visible material, から = transformed source",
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
  "unitId": "ja.gram.GF210",
  "kind": "grammar",
  "form": "~と呼ぶ / ~という名前",
  "meaning": "naming",
  "examplePattern": "この花は日本語で桜と呼ぶ。",
  "commonError": "[all] *桜を呼ぶ for naming",
  "contrastNote": "vs という: 呼ぶ is explicit naming",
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
  "unitId": "ja.gram.GF220",
  "kind": "grammar",
  "form": "~かな / ~かしら / ~だろうか",
  "meaning": "wondering",
  "examplePattern": "明日は晴れるかな。",
  "commonError": "[all] uses かな to ask a superior directly",
  "contrastNote": "vs でしょう: かな is self-addressed",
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
  "unitId": "ja.gram.GF221",
  "kind": "grammar",
  "form": "Vよう / Vましょう (plain) / ~(よ)うと思う",
  "meaning": "let's; intend",
  "examplePattern": "週末、映画を見に行こう。",
  "commonError": "[all] wrong volitional forms of godan verbs (*行きよう → 行こう, *書きよう → 書こう; ichidan 見よう is right)",
  "contrastNote": "vs つもり: ようと思う = intention forming now",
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
  "unitId": "ja.gram.GF233",
  "kind": "grammar",
  "form": "~てしまう",
  "meaning": "finish completely; regret",
  "examplePattern": "財布を忘れてしまった。",
  "commonError": "[all] misses the regret nuance",
  "contrastNote": "vs ちゃう: spoken contraction",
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
  "unitId": "ja.gram.GF234",
  "kind": "grammar",
  "form": "V可能形 (食べられる, 読める)",
  "meaning": "can; be able",
  "examplePattern": "漢字が読めます。",
  "commonError": "[all] *読めれる, *食べれれる; object with を instead of が",
  "contrastNote": "vs ことができる / passive: same form as passive for ichidan",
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
  "unitId": "ja.gram.GF235",
  "kind": "grammar",
  "form": "~てあげる/くれる/もらう",
  "meaning": "giving/receiving of actions",
  "examplePattern": "友達が引っ越しを手伝ってくれた。",
  "commonError": "[all] uses てあげる to superiors (sounds condescending)",
  "contrastNote": "vs てあげる: offering help with てあげる can patronise",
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
  "unitId": "ja.gram.GF070",
  "kind": "grammar",
  "form": "Vる/Vないつもりだ",
  "meaning": "intend to; plan",
  "examplePattern": "夏休みに国へ帰るつもりです。",
  "commonError": "[all] uses つもり for others' fixed schedules or for tiny immediate actions",
  "contrastNote": "vs 予定: つもり = personal intention, 予定 = scheduled plan",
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
  "unitId": "ja.gram.GF086",
  "kind": "grammar",
  "form": "もし/もしも~たら・ば",
  "meaning": "'if' intensifier; hypothetical",
  "examplePattern": "もし時間があったら、手伝ってください。",
  "commonError": "[ZH] uses もし alone without a conditional form (*もし時間がある、…)",
  "contrastNote": "vs もし…ても: もし needs たら/ば/なら to follow",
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
  "unitId": "ja.gram.GF096",
  "kind": "grammar",
  "form": "~ずつ",
  "meaning": "each, at a time",
  "examplePattern": "一人に二つずつ配ります。",
  "commonError": "[all] uses ずつ for frequency (*一日ずつ for 'every day')",
  "contrastNote": "vs ごとに: ずつ = per share, ごとに = every interval",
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
