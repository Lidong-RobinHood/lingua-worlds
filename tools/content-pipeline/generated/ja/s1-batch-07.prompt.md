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
  "unitId": "ja.gram.GF056",
  "kind": "grammar",
  "form": "~時, ~曜日, ~月~日 + に (no に with 今日/明日/毎日)",
  "meaning": "time expressions and when に is dropped",
  "examplePattern": "毎朝七時に起きます。",
  "commonError": "[all] adds に to relative time words (*明日に行く)",
  "contrastNote": "vs relative time: 今日/明日/毎日 take no に",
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
  "unitId": "ja.gram.GF012",
  "kind": "grammar",
  "form": "Nがある / Nがいる",
  "meaning": "existence of things (ある) or animate beings (いる)",
  "examplePattern": "机の上に猫がいます。",
  "commonError": "[all] uses ある for people or animals (*犬がある)",
  "contrastNote": "vs である: ある = exist, である = be (copula)",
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
  "unitId": "ja.gram.GF014",
  "kind": "grammar",
  "form": "Nが好きだ / ~がわかる / ~がほしい / ~ができる",
  "meaning": "stative predicates take the object with が",
  "examplePattern": "私はお寿司が好きです。",
  "commonError": "[EN/DE/ZH] uses を with 好き, 分かる, できる (*日本語をわかる)",
  "contrastNote": "vs を: stative predicates (好き, ほしい, わかる) take が",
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
  "unitId": "ja.gram.GF069",
  "kind": "grammar",
  "form": "Nにする",
  "meaning": "choose, decide on N (ordering)",
  "examplePattern": "私はコーヒーにします。",
  "commonError": "[all] uses になる (*コーヒーになります) for one's own choice",
  "contrastNote": "vs になる: する = I choose, なる = it becomes",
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
  "unitId": "ja.gram.GF092",
  "kind": "grammar",
  "form": "Nから~まで",
  "meaning": "from ... to ... (time, place, range)",
  "examplePattern": "九時から五時まで働きます。",
  "commonError": "[all] confuses まで and までに (*五時までに働く)",
  "contrastNote": "vs までに: までに = deadline 'by'",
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
  "unitId": "ja.gram.GF110",
  "kind": "grammar",
  "form": "Vたい",
  "meaning": "want to do",
  "examplePattern": "日本へ行きたいです。",
  "commonError": "[all] uses たい for third persons (*彼は行きたいです)",
  "contrastNote": "vs ほしい: たい + verb, ほしい + noun",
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
  "unitId": "ja.gram.GF111",
  "kind": "grammar",
  "form": "Nがほしい",
  "meaning": "want N",
  "examplePattern": "新しいパソコンがほしい。",
  "commonError": "[all] uses を with ほしい or ほしい for others",
  "contrastNote": "vs たい: ほしい takes a noun object with が",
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
  "unitId": "ja.gram.GF013",
  "kind": "grammar",
  "form": "Nの上/下/前/後ろ/中/隣/そば",
  "meaning": "location nouns used as 'on, under, in front...'",
  "examplePattern": "かばんは椅子の下にあります。",
  "commonError": "[ZH] drops の and copies 桌子上 order (*机上にある for 'on the desk')",
  "contrastNote": "vs Chinese 上面/里面: Japanese needs N + の + 上/中 + に",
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
  "unitId": "ja.gram.GF059",
  "kind": "grammar",
  "form": "とても/ちょっと/すこし/かなり/だいたい/ずいぶん",
  "meaning": "degree and approximation adverbs",
  "examplePattern": "今日はかなり寒いですね。",
  "commonError": "[EN] uses とても with negatives or ちょっと literally when it softens a refusal",
  "contrastNote": "vs ちょっと as softener: 'a bit' can mean 'no'",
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
  "unitId": "ja.gram.GF218",
  "kind": "grammar",
  "form": "~ね / ~よ / ~よね",
  "meaning": "agreement-seeking, informing",
  "examplePattern": "この映画、おもしろいですよね。",
  "commonError": "[all] overuses よ to superiors, sounding pushy",
  "contrastNote": "vs tone: ね seeks agreement, よ informs",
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
  "unitId": "ja.gram.GF219",
  "kind": "grammar",
  "form": "~ましょう / ~ませんか / ~ましょうか",
  "meaning": "invitation and offer",
  "examplePattern": "一緒に昼ご飯を食べませんか。",
  "commonError": "[all] uses ましょうか for invitations (it offers help)",
  "contrastNote": "vs ない?: ませんか = polite invitation",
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
  "unitId": "ja.gram.GF027",
  "kind": "grammar",
  "form": "ありません / ない / なかった",
  "meaning": "negative and past of ある (irregular)",
  "examplePattern": "時間がありません。",
  "commonError": "[all] produces *あらない by analogy with godan verbs",
  "contrastNote": "vs いない: negative of いる is regular",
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
  "unitId": "ja.gram.GF033",
  "kind": "grammar",
  "form": "Vて / A-くて / Nで",
  "meaning": "connecting form: sequence, manner, cause (rules in 5.3)",
  "examplePattern": "朝ご飯を食べて、学校に行きます。",
  "commonError": "[all] wrong te-form sound change (*書いで, *飲みて)",
  "contrastNote": "vs た-form: て links, た ends in past",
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
  "unitId": "ja.gram.GF016",
  "kind": "grammar",
  "form": "これは私のです / Nの (pronoun use)",
  "meaning": "の replaces the noun ('mine')",
  "examplePattern": "この傘は私のです。",
  "commonError": "[EN] omits の for 'mine' (*これは私です → これは私のです) or overuses 私のもの where 私の is natural",
  "contrastNote": "vs nominaliser の/こと: here の stands for a thing",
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
  "unitId": "ja.gram.GF018",
  "kind": "grammar",
  "form": "NからV / N(人)からもらう",
  "meaning": "origin, source, starting point",
  "examplePattern": "母から手紙をもらいました。",
  "commonError": "[all] uses から where に is preferred with もらう from a person, or vice versa with institutions",
  "contrastNote": "vs に: に = from a person (receiving), から = from any source",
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
  "unitId": "ja.gram.GF028",
  "kind": "grammar",
  "form": "V辞書形 (plain non-past)",
  "meaning": "dictionary form as plain non-past; verb classes",
  "examplePattern": "明日、東京に行く。",
  "commonError": "[all] misclassifies る-final godan verbs (帰る, 入る, 走る) as ichidan (*帰ない)",
  "contrastNote": "vs ます form: same tense, plain register",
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
  "unitId": "ja.gram.GF034",
  "kind": "grammar",
  "form": "Vてください",
  "meaning": "polite request or instruction",
  "examplePattern": "ここに名前を書いてください。",
  "commonError": "[EN/DE] uses てください to superiors where ていただけますか is expected",
  "contrastNote": "vs ~ませんか / ~てくれ: politer invitation vs blunt casual request",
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
  "unitId": "ja.gram.GF054",
  "kind": "grammar",
  "form": "~つ, ~個, ~人, ~枚, ~本, ~冊, ~台, ~回, ~歳",
  "meaning": "basic counters and sound changes (section 5.5)",
  "examplePattern": "ペンを三本ください。",
  "commonError": "[all] wrong sound change (*さんほん, *ろくほん)",
  "contrastNote": "vs Mandarin measure words: similar idea, different list and readings",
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
  "unitId": "ja.gram.GF074",
  "kind": "grammar",
  "form": "~が (but)",
  "meaning": "clause-final 'but'; also softener (すみませんが)",
  "examplePattern": "すみませんが、駅はどこですか。",
  "commonError": "[EN/DE] uses が only for contrast and misses the softening use",
  "contrastNote": "vs けど/でも: が is more formal, でも starts a sentence",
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
  "unitId": "ja.gram.GF093",
  "kind": "grammar",
  "form": "~だけ",
  "meaning": "only, just",
  "examplePattern": "一つだけください。",
  "commonError": "[all] uses だけ with negative verbs where しか is natural",
  "contrastNote": "vs しか: だけ + affirmative, しか + negative",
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
