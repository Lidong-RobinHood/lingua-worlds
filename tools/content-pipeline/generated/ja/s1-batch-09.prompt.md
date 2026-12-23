<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Japanese (ja-JP), variety Tokyo standard.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): 勉強, 手紙, 大丈夫, 新聞, 質問, 野菜, 大変.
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
  "unitId": "ja.gram.GF037",
  "kind": "grammar",
  "form": "Vないでください",
  "meaning": "negative request",
  "examplePattern": "ここで写真を撮らないでください。",
  "commonError": "[all] *撮らなくてください by analogy with なくて",
  "contrastNote": "vs ~てはいけません: request vs prohibition",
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
  "unitId": "ja.gram.GF038",
  "kind": "grammar",
  "form": "A-くて / A-で / Nで (list properties)",
  "meaning": "te of adjectives and copula to link clauses",
  "examplePattern": "この部屋は広くて明るいです。",
  "commonError": "[EN/DE/ZH] links adjectives with と (*広いと明るい)",
  "contrastNote": "vs と: と links nouns only",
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
  "unitId": "ja.gram.GF058",
  "kind": "grammar",
  "form": "いつも/よく/ときどき/たまに/あまり~ない/ぜんぜん~ない",
  "meaning": "frequency adverbs and their negative partners",
  "examplePattern": "あまりテレビを見ません。",
  "commonError": "[all] uses あまり/ぜんぜん with affirmative verbs (*あまり見ます)",
  "contrastNote": "vs 全然 + positive: casual usage only",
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
  "unitId": "ja.gram.GF164",
  "kind": "grammar",
  "form": "~まで / ~までに",
  "meaning": "until / by (deadline)",
  "examplePattern": "金曜日までにレポートを出してください。",
  "commonError": "[all] uses まで for deadlines (*金曜日まで出す)",
  "contrastNote": "vs から…まで: まで = continuous until, までに = by",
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
  "unitId": "ja.gram.GF199",
  "kind": "grammar",
  "form": "NよりA / AよりBのほうが",
  "meaning": "comparison",
  "examplePattern": "東京は大阪より大きい。",
  "commonError": "[ZH] copies the 比 order (东京比大阪大 → *東京より大阪大きい, which reads 'Osaka is bigger'; correct 東京は大阪より大きい)",
  "contrastNote": "vs ほど…ない: より in positive comparisons",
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
  "unitId": "ja.gram.GF200",
  "kind": "grammar",
  "form": "NとおなじN / ~と違う",
  "meaning": "same as; different from",
  "examplePattern": "私の意見はあなたと同じです。",
  "commonError": "[all] *同じの意見 (同じ + noun directly)",
  "contrastNote": "vs ように: 同じ = identical, ように = similar",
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
  "unitId": "ja.gram.GF035",
  "kind": "grammar",
  "form": "Vてもいい(ですか)",
  "meaning": "permission, asking permission",
  "examplePattern": "窓を開けてもいいですか。",
  "commonError": "[ZH] says *開けることができますか for permission (ability, not permission)",
  "contrastNote": "vs てもかまわない: same meaning, more formal/neutral",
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
  "unitId": "ja.gram.GF201",
  "kind": "grammar",
  "form": "~のほうが~より",
  "meaning": "comparison with explicit subject",
  "examplePattern": "電車のほうがバスより速い。",
  "commonError": "[all] puts ほう on the wrong item",
  "contrastNote": "vs より: ほう marks the winner",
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
  "unitId": "ja.gram.GF036",
  "kind": "grammar",
  "form": "Vてはいけません",
  "meaning": "prohibition",
  "examplePattern": "ここでたばこを吸ってはいけません。",
  "commonError": "[EN/DE] uses it to superiors as a direct prohibition; [all] *吸わてはいけない",
  "contrastNote": "vs てはならない: written rules; ちゃだめ: casual",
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
  "unitId": "ja.gram.GF044",
  "kind": "grammar",
  "form": "Vること",
  "meaning": "turns a clause into a noun (abstract)",
  "examplePattern": "趣味は写真を撮ることです。",
  "commonError": "[all] uses の where こと is required (*趣味は本を読むのです → 読むことです) and こと with perception verbs (*歌うことを聞いた → 歌うのを聞いた)",
  "contrastNote": "vs の: こと for abstract facts, の for perceived events",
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
  "unitId": "ja.gram.GF075",
  "kind": "grammar",
  "form": "でも/しかし/だが/ところが (sentence initial)",
  "meaning": "sentence connectives of contrast",
  "examplePattern": "がんばった。でも、だめだった。",
  "commonError": "[all] uses でも at clause-end (*行くでも)",
  "contrastNote": "vs けど: でも starts a new sentence, けど joins clauses",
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
  "unitId": "ja.gram.GF045",
  "kind": "grammar",
  "form": "V/A plain form + N",
  "meaning": "relative clause: modifier before noun; が→の possible",
  "examplePattern": "昨日買った本はおもしろい。",
  "commonError": "[ZH] inserts の after the verb like 的 (*買ったの本)",
  "contrastNote": "vs Chinese 的: plain verb form attaches directly",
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
  "unitId": "ja.gram.GF061",
  "kind": "grammar",
  "form": "そういう/こういう/こんな/そんな/どんな",
  "meaning": "this kind of, that kind of",
  "examplePattern": "そんな話は聞いたことがない。",
  "commonError": "[all] uses どう before nouns (*どう人)",
  "contrastNote": "vs どう/どんな: どう modifies verbs, どんな nouns",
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
  "unitId": "ja.gram.GF063",
  "kind": "grammar",
  "form": "だから/ですから/それで/そのため",
  "meaning": "sentence-initial 'therefore'",
  "examplePattern": "電車が止まった。だから遅れた。",
  "commonError": "[EN/DE] uses だから to superiors (sounds blunt)",
  "contrastNote": "vs それで: それで narrates consequence, だから argues",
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
  "unitId": "ja.gram.GF134",
  "kind": "grammar",
  "form": "~でしょう / ~だろう",
  "meaning": "conjecture; rising: confirmation",
  "examplePattern": "明日は雨でしょう。",
  "commonError": "[all] uses でしょう to superiors' own feelings (*先生は寂しいでしょう)",
  "contrastNote": "vs かもしれない: でしょう is more confident",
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
  "unitId": "ja.gram.GF146",
  "kind": "grammar",
  "form": "N/A-に・く+なる / する",
  "meaning": "become / make (change of state)",
  "examplePattern": "部屋をきれいにしました。",
  "commonError": "[all] *きれいくなる (な-adj + に), confuses する/なる",
  "contrastNote": "vs ようになる: なる for states, ようになる for abilities/habits",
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
  "unitId": "ja.gram.GF165",
  "kind": "grammar",
  "form": "~とき",
  "meaning": "when (tense in clause matters)",
  "examplePattern": "日本に行くとき、カメラを買った。",
  "commonError": "[all] ignores tense: 行くとき = before going, 行ったとき = after arriving",
  "contrastNote": "vs たら / と: とき marks time, not condition",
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
  "unitId": "ja.gram.GF175",
  "kind": "grammar",
  "form": "~たことがある",
  "meaning": "have done (experience)",
  "examplePattern": "富士山に登ったことがある。",
  "commonError": "[ZH] uses the dictionary form for experience (登ることがある means 'I sometimes climb', not 'I have climbed' → 登ったことがある)",
  "contrastNote": "vs ている (experience): ことがある is the default",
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
  "unitId": "ja.gram.GF228",
  "kind": "grammar",
  "form": "あげる/くれる/もらう",
  "meaning": "giving and receiving objects (perspective)",
  "examplePattern": "友達が私に花をくれた。",
  "commonError": "[all] uses あげる when someone gives to me (*友達が私にあげた)",
  "contrastNote": "vs 差し上げる: humble form of あげる",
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
  "unitId": "ja.gram.GF229",
  "kind": "grammar",
  "form": "~ことができる / Nができる",
  "meaning": "can; ability",
  "examplePattern": "私は泳ぐことができる。",
  "commonError": "[ZH] uses できる for permission",
  "contrastNote": "vs potential verbs: same meaning, potential is shorter",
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
