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
  "unitId": "ja.gram.GF046",
  "kind": "grammar",
  "form": "A-いの / A-なの",
  "meaning": "の as 'one' after adjectives (大きいのをください)",
  "examplePattern": "もっと大きいのをください。",
  "commonError": "[all] drops の after adjectives (*赤いをください → 赤いのをください) or repeats the noun where の replaces it",
  "contrastNote": "vs もの: の = 'the one', もの = thing (general)",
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
  "unitId": "ja.gram.GF060",
  "kind": "grammar",
  "form": "何か/誰か/どこか; 何も/誰も/どこも+neg",
  "meaning": "'some-' and 'no-' words",
  "examplePattern": "何か飲みますか。—いいえ、何もいりません。",
  "commonError": "[all] uses 何か with negatives (*何か見ませんでした)",
  "contrastNote": "vs でも: 何でも = anything at all",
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
  "unitId": "ja.gram.GF064",
  "kind": "grammar",
  "form": "Nで (cause: 事故で遅れた)",
  "meaning": "noun as cause of an event",
  "examplePattern": "事故で電車が遅れた。",
  "commonError": "[EN/DE] uses から after the noun (*事故から遅れた)",
  "contrastNote": "vs のために / によって: more formal written causes",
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
  "unitId": "ja.gram.GF076",
  "kind": "grammar",
  "form": "~けど / ~けれども / ~が",
  "meaning": "'but'; also sentence-final trailing",
  "examplePattern": "行きたいけど、時間がない。",
  "commonError": "[EN/DE] ends formal emails with けど",
  "contrastNote": "vs が: けど is conversational, が is formal",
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
  "unitId": "ja.gram.GF207",
  "kind": "grammar",
  "form": "~と思う / ~と言う (plain + と)",
  "meaning": "quotation of thought or speech",
  "examplePattern": "明日は雨が降ると思う。",
  "commonError": "[ZH] uses と思う for 想 'want to' (*行くと思う for 'I want to go' → 行きたい) and drops だ after nouns (*学生と思う → 学生だと思う)",
  "contrastNote": "vs Chinese 觉得/说: と marks the quote; nouns need だ",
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
  "unitId": "ja.gram.GF208",
  "kind": "grammar",
  "form": "「~」と言う vs plain + と言う",
  "meaning": "direct vs indirect quotation",
  "examplePattern": "彼は「すぐ行く」と言った。",
  "commonError": "[all] mixes polite form into indirect speech",
  "contrastNote": "vs って言う: って is the spoken quotative",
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
  "unitId": "ja.gram.GF125",
  "kind": "grammar",
  "form": "まだ~ていません",
  "meaning": "not yet",
  "examplePattern": "まだ昼ご飯を食べていません。",
  "commonError": "[ZH/EN] says *まだ食べませんでした",
  "contrastNote": "vs もう…ました: completed vs not yet",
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
  "unitId": "ja.gram.GF248",
  "kind": "grammar",
  "form": "~てる / ~てた",
  "meaning": "contracted ている",
  "examplePattern": "今、何してるの？",
  "commonError": "[all] uses てる in formal emails",
  "contrastNote": "vs てる: spoken form only",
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
  "unitId": "ja.gram.GF084",
  "kind": "grammar",
  "form": "~と (natural consequence)",
  "meaning": "when/if A, then B always; discovery",
  "examplePattern": "このボタンを押すと、ドアが開きます。",
  "commonError": "[all] uses と with requests or intentions in the result (*着くと電話してください)",
  "contrastNote": "vs ば/たら: と = automatic result, no wishes after it",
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
  "unitId": "ja.gram.GF095",
  "kind": "grammar",
  "form": "~しか~ない",
  "meaning": "nothing but; only (negative sentence)",
  "examplePattern": "財布に百円しかない。",
  "commonError": "[all] uses しか with an affirmative verb (*百円しかある)",
  "contrastNote": "vs だけ: しか stresses insufficiency",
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
  "unitId": "ja.gram.GF135",
  "kind": "grammar",
  "form": "~かもしれない",
  "meaning": "might",
  "examplePattern": "午後から雪が降るかもしれない。",
  "commonError": "[all] makes しれる positive (*降るかもしれる) or adds だ after nouns (*学生だかもしれない → 学生かもしれない)",
  "contrastNote": "vs でしょう: かもしれない = 50 % or less",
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
  "unitId": "ja.gram.GF166",
  "kind": "grammar",
  "form": "Vながら",
  "meaning": "while doing (same subject)",
  "examplePattern": "音楽を聞きながら勉強する。",
  "commonError": "[all] uses ながら with different subjects (*母が料理しながら私が…)",
  "contrastNote": "vs つつ / あいだ: ながら needs the same subject",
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
  "unitId": "ja.gram.GF230",
  "kind": "grammar",
  "form": "開く/開ける, つく/つける pairs",
  "meaning": "intransitive vs transitive verb pairs",
  "examplePattern": "ドアが開いた。／ドアを開けた。",
  "commonError": "[ZH/EN] uses the transitive verb for events that just happen ('the door opened' → ドアが開いた, not ドアを開けた)",
  "contrastNote": "vs Chinese: Japanese marks the pair lexically",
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
  "unitId": "ja.gram.GF020",
  "kind": "grammar",
  "form": "一週間に三回 / 一人に一つ",
  "meaning": "per (rate): に after a period or person",
  "examplePattern": "一週間に三回ジムに行きます。",
  "commonError": "[EN/DE] uses で or drops に (*一週間三回)",
  "contrastNote": "vs ごとに: に = per unit, ごとに = every (each one)",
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
  "unitId": "ja.gram.GF040",
  "kind": "grammar",
  "form": "Vなくて",
  "meaning": "negative te: cause or reason ('because I didn't')",
  "examplePattern": "連絡がなくて、心配しました。",
  "commonError": "[all] uses ないで for cause (*来ないで困った)",
  "contrastNote": "vs ないで: なくて gives a reason, ないで a manner",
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
  "unitId": "ja.gram.GF041",
  "kind": "grammar",
  "form": "Vてくれませんか / Vてもらえませんか / Vていただけませんか",
  "meaning": "graded polite requests",
  "examplePattern": "少し待っていただけませんか。",
  "commonError": "[ZH] uses くれませんか to superiors; [EN] mixes くれる/もらう direction",
  "contrastNote": "vs てください: more indirect and politer",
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
  "unitId": "ja.gram.GF085",
  "kind": "grammar",
  "form": "~たら",
  "meaning": "if/when completed; free use incl. wishes and requests",
  "examplePattern": "駅に着いたら、電話してください。",
  "commonError": "[EN] uses たら for general truths in formal writing",
  "contrastNote": "vs と/ば/なら: たら is the most general, conversational choice",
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
  "unitId": "ja.gram.GF126",
  "kind": "grammar",
  "form": "~ないですか / ~じゃないですか",
  "meaning": "isn't it? (confirm or suggest)",
  "examplePattern": "この店、いいじゃないですか。",
  "commonError": "[all] reads it as a negative statement",
  "contrastNote": "vs でしょう: じゃないですか presses the listener to agree",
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
  "unitId": "ja.gram.GF186",
  "kind": "grammar",
  "form": "Nは (contrastive)",
  "meaning": "X, (but not Y)",
  "examplePattern": "肉は食べますが、魚は食べません。",
  "commonError": "[ZH] puts は on objects without meaning contrast (本は読みます implies 'but not other things')",
  "contrastNote": "vs は (topic): contrastive は often appears in pairs or negatives",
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
  "unitId": "ja.gram.GF209",
  "kind": "grammar",
  "form": "~たり~たりする",
  "meaning": "listing actions as examples",
  "examplePattern": "休みの日は掃除したり洗濯したりする。",
  "commonError": "[all] drops the final する or second たり",
  "contrastNote": "vs て: たり gives examples, て a strict sequence",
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
