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
  "unitId": "ja.gram.GF100",
  "kind": "grammar",
  "form": "そして/それから/また",
  "meaning": "and (then)",
  "examplePattern": "シャワーを浴びて、それから寝ます。",
  "commonError": "[ZH] uses そして between nouns like 和 (*パンそして牛乳)",
  "contrastNote": "vs と / て: と links nouns, て links clauses",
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
  "unitId": "ja.gram.GF160",
  "kind": "grammar",
  "form": "もう~ました / まだ~ていません / まだ~ている",
  "meaning": "already; not yet; still",
  "examplePattern": "もう宿題をしましたか。—いいえ、まだです。",
  "commonError": "[ZH] answers *まだしませんでした (needs まだです / まだしていません)",
  "contrastNote": "vs もう + quantity: もう少し = a little more",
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
  "unitId": "ja.gram.GF206",
  "kind": "grammar",
  "form": "N1やN2(など)/ N1とか N2とか",
  "meaning": "non-exhaustive listing",
  "examplePattern": "机の上に本やペンなどがある。",
  "commonError": "[all] uses や with verbs (*食べたや飲んだ)",
  "contrastNote": "vs と: や implies other items exist",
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
  "unitId": "ja.gram.GF226",
  "kind": "grammar",
  "form": "Vている (progressive)",
  "meaning": "ongoing action",
  "examplePattern": "今、雨が降っている。",
  "commonError": "[ZH] uses ている for completed actions like 了",
  "contrastNote": "vs Vる: ている = in progress, Vる = habit/future",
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
  "unitId": "ja.gram.GF017",
  "kind": "grammar",
  "form": "三人で / みんなで / 一人で",
  "meaning": "で of number or group: 'as a group of'",
  "examplePattern": "三人で旅行しました。",
  "commonError": "[EN/DE] uses と for group size (*三人と行った)",
  "contrastNote": "vs と: と = with a partner, で = as a group of N",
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
  "unitId": "ja.gram.GF019",
  "kind": "grammar",
  "form": "N1はN2にN3をあげる/教える/貸す",
  "meaning": "word order of giver, recipient, object (free scrambling)",
  "examplePattern": "兄は妹に本をあげました。",
  "commonError": "[ZH] copies 给 + person order and puts に after the object",
  "contrastNote": "vs Chinese 给: Japanese marks roles with は/に/を, order is free",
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
  "unitId": "ja.gram.GF029",
  "kind": "grammar",
  "form": "Vない / Vなかった",
  "meaning": "plain negative and plain past negative",
  "examplePattern": "今日は何も食べなかった。",
  "commonError": "[all] over-regularises irregular negatives (*ありない → ない; *来らない → 来ない; *するない → しない)",
  "contrastNote": "vs ません: polite equivalent",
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
  "unitId": "ja.gram.GF032",
  "kind": "grammar",
  "form": "A-く / A-に + V",
  "meaning": "adverbial form of adjectives",
  "examplePattern": "もっと早く来てください。",
  "commonError": "[all] uses い-adjective + に (*早いに) or な-adjective + く",
  "contrastNote": "vs い-adjective with に: い → く, な → に",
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
  "unitId": "ja.gram.GF057",
  "kind": "grammar",
  "form": "三時間 / 三か月 (duration) vs 三時に",
  "meaning": "period vs point in time",
  "examplePattern": "三時間勉強しました。",
  "commonError": "[all] confuses 三時 and 三時間 or adds に to durations (*三時間に勉強した)",
  "contrastNote": "vs ~時に: point in time takes に, duration does not",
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
  "unitId": "ja.gram.GF062",
  "kind": "grammar",
  "form": "~から (reason clause)",
  "meaning": "because; plain form + から",
  "examplePattern": "雨だから、出かけない。",
  "commonError": "[ZH] places から before the clause like 因为 (*から雨だ)",
  "contrastNote": "vs ので: から is subjective and can introduce requests",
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
  "unitId": "ja.gram.GF094",
  "kind": "grammar",
  "form": "~ぐらい/くらい",
  "meaning": "approximately; to the extent of",
  "examplePattern": "駅まで十分ぐらいです。",
  "commonError": "[all] puts ぐらい after clock times where careful speech uses ごろ (三時ごろ; 三時ぐらい is colloquial) and ごろ after durations (*三時間ごろ → 三時間ぐらい)",
  "contrastNote": "vs ごろ: ごろ for clock times, ぐらい for amounts",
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
  "unitId": "ja.gram.GF161",
  "kind": "grammar",
  "form": "~前に / Nの前に",
  "meaning": "before doing (always dictionary form)",
  "examplePattern": "寝る前に歯を磨きます。",
  "commonError": "[all] uses past form before 前に (*寝た前に)",
  "contrastNote": "vs あとで: 前に always takes dictionary form",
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
  "unitId": "ja.gram.GF162",
  "kind": "grammar",
  "form": "Vてから",
  "meaning": "after doing",
  "examplePattern": "手を洗ってから食べます。",
  "commonError": "[all] uses てから for events in different time frames",
  "contrastNote": "vs あとで: てから stresses order, あとで a later point",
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
  "unitId": "ja.gram.GF227",
  "kind": "grammar",
  "form": "お/ご+N (お金, ご飯, お名前)",
  "meaning": "polite prefix on nouns",
  "examplePattern": "お名前を教えてください。",
  "commonError": "[all] attaches お/ご to own things or to katakana words (*おコーヒー for self)",
  "contrastNote": "vs bikago: お for wago, ご for kango (exceptions)",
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
  "unitId": "ja.gram.GF030",
  "kind": "grammar",
  "form": "Vた / A-かった / Nだった",
  "meaning": "plain past (た-form rules, see section 5)",
  "examplePattern": "昨日、映画を見た。",
  "commonError": "[all] applies wrong sound change (*行いた, *書った)",
  "contrastNote": "vs て-form: same sound changes, different function",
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
  "unitId": "ja.gram.GF043",
  "kind": "grammar",
  "form": "Vます-stem/Nに+行く・来る・帰る",
  "meaning": "go or come in order to do",
  "examplePattern": "デパートへ服を買いに行きます。",
  "commonError": "[all] uses dictionary form (*買うに行く)",
  "contrastNote": "vs ために: に行く only with motion verbs, ます-stem + に",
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
  "unitId": "ja.gram.GF163",
  "kind": "grammar",
  "form": "~たあとで / Nのあとで",
  "meaning": "after (plain past + あとで)",
  "examplePattern": "授業のあとで、図書館に行く。",
  "commonError": "[all] uses dictionary form (*食べるあとで)",
  "contrastNote": "vs てから: あとで = sometime after",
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
  "unitId": "ja.gram.GF198",
  "kind": "grammar",
  "form": "一番 / ~の中で~がいちばん",
  "meaning": "superlative",
  "examplePattern": "クラスの中で田中さんがいちばん背が高い。",
  "commonError": "[ZH] uses 最 alone in speech (*最高い)",
  "contrastNote": "vs もっと: いちばん = most, もっと = more",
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
  "unitId": "ja.gram.GF015",
  "kind": "grammar",
  "form": "NはNが+predicate (象は鼻が長い)",
  "meaning": "topic plus a subject describing a part or property",
  "examplePattern": "この町は緑が多いです。",
  "commonError": "[EN/DE] avoids the は-が frame and makes everything possessive (象の鼻は長い is grammatical but talks about the nose, not about elephants: 象は鼻が長い)",
  "contrastNote": "vs N1のN2は: は-が frames the whole, の narrows to the part",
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
  "unitId": "ja.gram.GF031",
  "kind": "grammar",
  "form": "plain style: だ / じゃない / だった",
  "meaning": "speaking to friends: plain endings, dropped です, dropped particles",
  "examplePattern": "それ、本当？—うん、本当だよ。",
  "commonError": "[EN/DE] mixes です and plain forms in one chat, or ends with bare だ sounding harsh",
  "contrastNote": "vs ます style: choose by relationship, keep it consistent",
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
