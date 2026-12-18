<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: Japanese (ja-JP), variety Tokyo standard.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): .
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
  "unitId": "ja.gram.GF001",
  "kind": "grammar",
  "form": "N1はN2です",
  "meaning": "identify or describe (polite copula)",
  "examplePattern": "田中さんは医者です。",
  "commonError": "[EN/DE] adds です after verbs (*行くです); [ZH] maps です onto 是 in every sentence",
  "contrastNote": "vs だ/である: same copula, plain and written registers",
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
  "unitId": "ja.gram.GF002",
  "kind": "grammar",
  "form": "Nは",
  "meaning": "marks the topic of the sentence",
  "examplePattern": "私は学生です。",
  "commonError": "[EN/DE] treats は as a subject marker and uses it in wh-answers (*誰は来た?)",
  "contrastNote": "vs が: は = topic/known, が = subject/new or focus",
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
  "unitId": "ja.gram.GF008",
  "kind": "grammar",
  "form": "NのN",
  "meaning": "attribute, possession, apposition",
  "examplePattern": "これは会社の車です。",
  "commonError": "[ZH] inserts の after adjectives or verbs like 的 (*高いの山, *読んだの本)",
  "contrastNote": "vs 的: の links nouns only; adjectives and verbs attach directly",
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
  "unitId": "ja.gram.GF011",
  "kind": "grammar",
  "form": "~か",
  "meaning": "yes/no question marker; alternatives (AかB)",
  "examplePattern": "コーヒーか紅茶はいかがですか。",
  "commonError": "[EN] adds か to casual plain questions (行くか? sounds blunt or male; natural: 行く? / 行くの?)",
  "contrastNote": "vs casual の/rising tone: か in plain speech sounds rough or male",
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
  "unitId": "ja.gram.GF021",
  "kind": "grammar",
  "form": "Vます / ません / ました / ませんでした",
  "meaning": "polite non-past, negative, past, past negative",
  "examplePattern": "昨日は早く寝ませんでした。",
  "commonError": "[all] forms past negative as *寝ないでした or *寝ませんだった",
  "contrastNote": "vs plain forms: ます-style for strangers, plain for friends",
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
  "unitId": "ja.gram.GF051",
  "kind": "grammar",
  "form": "これ/それ/あれ/どれ; この/その/あの; ここ/そこ/あそこ",
  "meaning": "demonstratives (near me, near you, far, which)",
  "examplePattern": "その本、ちょっと見せて。",
  "commonError": "[ZH/EN] uses あれ for something just mentioned by the listener (*あの話 instead of その話)",
  "contrastNote": "vs そ in anaphora: そ refers back to what was said",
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
  "unitId": "ja.gram.GF010",
  "kind": "grammar",
  "form": "Nも",
  "meaning": "also, too; replaces は/が/を",
  "examplePattern": "私も行きます。",
  "commonError": "[all] stacks も after を (*本をも読んだ) instead of replacing it",
  "contrastNote": "vs でも/も in negatives: 何も…ない = nothing, 何でも = anything",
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
  "unitId": "ja.gram.GF022",
  "kind": "grammar",
  "form": "A-い + です / A-い+N",
  "meaning": "い-adjective predicate and prenominal",
  "examplePattern": "この料理はおいしいです。",
  "commonError": "[all] adds な or だ to い-adjectives (*おいしいな料理, *おいしいだ)",
  "contrastNote": "vs な-adjectives: い-adjectives attach directly to nouns",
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
  "unitId": "ja.gram.GF023",
  "kind": "grammar",
  "form": "A-な + です / A-な+N",
  "meaning": "な-adjective predicate (な before nouns)",
  "examplePattern": "ここは静かな町です。",
  "commonError": "[all] drops な before nouns (*静か町) or uses の",
  "contrastNote": "vs い-adjectives and nouns with の",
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
  "unitId": "ja.gram.GF053",
  "kind": "grammar",
  "form": "numerals, clock time, dates, ages, prices",
  "meaning": "number system incl. 万, irregular day names",
  "examplePattern": "会議は四月八日の九時です。",
  "commonError": "[all] reads 4時 as *よんじ and 9時 as *きゅうじ (→ よじ, くじ); [EN/DE] groups large numbers in thousands instead of 万 (10,000)",
  "contrastNote": "vs Mandarin 两/二: Japanese has no split, but irregular day readings",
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
  "unitId": "ja.gram.GF004",
  "kind": "grammar",
  "form": "Nを",
  "meaning": "marks the direct object; also the place passed through (道を歩く)",
  "examplePattern": "毎朝公園を歩きます。",
  "commonError": "[ZH/EN] uses を with intransitive motion goals (*駅を行く for 'go to the station')",
  "contrastNote": "vs に: を = path passed through, に = destination",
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
  "unitId": "ja.gram.GF005",
  "kind": "grammar",
  "form": "Nに",
  "meaning": "time point, goal, place of existence, indirect object, agent of passive",
  "examplePattern": "七時に駅に着きます。",
  "commonError": "[ZH] uses で for place of existence because 在 covers both (*部屋で猫がいる)",
  "contrastNote": "vs で: に = where something is or goes, で = where an action happens",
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
  "unitId": "ja.gram.GF007",
  "kind": "grammar",
  "form": "Nへ (read え)",
  "meaning": "direction of movement",
  "examplePattern": "来週、京都へ行きます。",
  "commonError": "[all] writes え instead of へ, or uses へ for static location",
  "contrastNote": "vs に: へ stresses direction, に the arrival point; mostly interchangeable with motion verbs",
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
  "unitId": "ja.gram.GF009",
  "kind": "grammar",
  "form": "N1とN2 / Nと(一緒に)V",
  "meaning": "exhaustive 'and'; 'together with'",
  "examplePattern": "友達と映画を見ました。",
  "commonError": "[EN/DE] links verbs or clauses with と (*食べてと飲む)",
  "contrastNote": "vs や: と lists everything, や gives examples",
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
  "unitId": "ja.gram.GF024",
  "kind": "grammar",
  "form": "Nじゃありません / ではありません",
  "meaning": "negative copula (polite)",
  "examplePattern": "これは私の傘じゃありません。",
  "commonError": "[all] says *ないです after nouns without じゃ (*学生ないです)",
  "contrastNote": "vs じゃない: same meaning, plain register",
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
  "unitId": "ja.gram.GF025",
  "kind": "grammar",
  "form": "Nでした / ではありませんでした",
  "meaning": "past copula",
  "examplePattern": "昨日は休みでした。",
  "commonError": "[all] puts past on adjectives with でした (*おいしいでした)",
  "contrastNote": "vs だった: plain past copula",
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
  "unitId": "ja.gram.GF052",
  "kind": "grammar",
  "form": "何/誰/いつ/どこ/どう/なぜ/どうして/いくら/いくつ",
  "meaning": "question words (no word-order change)",
  "examplePattern": "週末はどこへ行きましたか。",
  "commonError": "[EN/DE] fronts the question word and drops か",
  "contrastNote": "vs Chinese fronting: question word stays in place + か",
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
  "unitId": "ja.gram.GF003",
  "kind": "grammar",
  "form": "Nが",
  "meaning": "marks subject or focus; new information; answer to a wh-question",
  "examplePattern": "誰が来ましたか。—山田さんが来ました。",
  "commonError": "[ZH] uses は in answers to wh-questions because 话题 feels natural (*山田さんは来ました)",
  "contrastNote": "vs は: が answers 'who/what', は sets the frame",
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
  "unitId": "ja.gram.GF006",
  "kind": "grammar",
  "form": "Nで",
  "meaning": "place of an action, means, tool, scope",
  "examplePattern": "図書館で本を読みます。",
  "commonError": "[ZH] uses に for action place (*図書館に勉強する); [EN] uses で with いる",
  "contrastNote": "vs に: で marks the stage of an action, に the location of being",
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
  "unitId": "ja.gram.GF026",
  "kind": "grammar",
  "form": "A-かったです / A-くなかったです",
  "meaning": "past and past negative of い-adjectives",
  "examplePattern": "旅行は楽しかったです。",
  "commonError": "[all] says *楽しいでした",
  "contrastNote": "vs な-adjective past: 静かでした, not 静かかった",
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
