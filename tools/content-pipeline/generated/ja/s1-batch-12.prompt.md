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
  "unitId": "ja.gram.GF112",
  "kind": "grammar",
  "form": "~たがる / ~がる",
  "meaning": "third person wants/feels (observed)",
  "examplePattern": "子どもが外で遊びたがっている。",
  "commonError": "[all] says *彼は行きたい about others",
  "contrastNote": "vs たい: がる reports another's visible wish",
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
  "unitId": "ja.gram.GF148",
  "kind": "grammar",
  "form": "~始める/~終わる/~続ける/~出す",
  "meaning": "begin, finish, continue, burst into",
  "examplePattern": "雨が降り出した。",
  "commonError": "[all] attaches to dictionary form (*読む始める)",
  "contrastNote": "vs はじめて: 始める = begin, はじめて = for the first time",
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
  "unitId": "ja.gram.GF167",
  "kind": "grammar",
  "form": "~あいだ(に)",
  "meaning": "during / while (state continues)",
  "examplePattern": "夏休みのあいだに、本を十冊読んだ。",
  "commonError": "[all] confuses あいだ (throughout) and あいだに (at some point within)",
  "contrastNote": "vs うちに / ながら: あいだに = within a fixed period",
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
  "unitId": "ja.gram.GF202",
  "kind": "grammar",
  "form": "~ほど~ない",
  "meaning": "not as ... as",
  "examplePattern": "今年は去年ほど寒くない。",
  "commonError": "[all] uses ほど with affirmative predicates (*去年ほど寒い)",
  "contrastNote": "vs より: ほど + negative only",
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
  "unitId": "ja.gram.GF222",
  "kind": "grammar",
  "form": "~んです / ~のだ / ~の?",
  "meaning": "explaining, asking for explanation",
  "examplePattern": "どうしたんですか。—頭が痛いんです。",
  "commonError": "[EN] overuses んです everywhere or never uses it",
  "contrastNote": "vs から: んです explains the situation, not just cause",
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
  "unitId": "ja.gram.GF223",
  "kind": "grammar",
  "form": "~ない? / ~ないか",
  "meaning": "casual invitation",
  "examplePattern": "ちょっと休まない？",
  "commonError": "[all] uses it to superiors",
  "contrastNote": "vs ませんか: polite equivalent",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.GF066",
  "kind": "grammar",
  "form": "Vて / Vなくて (reason: 遅れてすみません)",
  "meaning": "te-form as cause, usually for feelings",
  "examplePattern": "遅れてすみません。",
  "commonError": "[all] uses て-cause before requests or volition (*暑くて窓を開けてください)",
  "contrastNote": "vs から/ので: て-cause cannot precede commands or intentions",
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
  "unitId": "ja.gram.GF113",
  "kind": "grammar",
  "form": "Vてほしい",
  "meaning": "want someone to do",
  "examplePattern": "もう少しゆっくり話してほしい。",
  "commonError": "[EN] says *あなたに話したい for 'I want you to speak'",
  "contrastNote": "vs てもらいたい: same idea; てくれ is a blunt order",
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
  "unitId": "ja.gram.GF077",
  "kind": "grammar",
  "form": "~のに",
  "meaning": "although; unexpected result, feeling of dissatisfaction",
  "examplePattern": "約束したのに、来なかった。",
  "commonError": "[all] uses のに for neutral contrast or with requests (*高いのに買ってください)",
  "contrastNote": "vs けど/ても: のに carries disappointment and cannot precede requests",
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
  "unitId": "ja.gram.GF087",
  "kind": "grammar",
  "form": "~たらどうですか / ~たらいい",
  "meaning": "suggestion",
  "examplePattern": "医者に行ったらどうですか。",
  "commonError": "[EN/DE] uses it to superiors (can sound pushy)",
  "contrastNote": "vs ほうがいい: たらどう suggests, ほうがいい advises firmly",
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
  "unitId": "ja.gram.GF097",
  "kind": "grammar",
  "form": "~ばかり",
  "meaning": "only / nothing but (tendency, evaluative)",
  "examplePattern": "弟は漫画ばかり読んでいる。",
  "commonError": "[all] uses ばかり neutrally where だけ fits",
  "contrastNote": "vs だけ / たばかり: ばかり implies criticism; たばかり = just did",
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
  "unitId": "ja.gram.GF102",
  "kind": "grammar",
  "form": "~し、~し",
  "meaning": "listing reasons or traits (implies more)",
  "examplePattern": "安いし、近いし、この店にしよう。",
  "commonError": "[all] uses し with only one reason in neutral narration",
  "contrastNote": "vs たり / て: し lists reasons, たり lists actions",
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
  "unitId": "ja.gram.GF136",
  "kind": "grammar",
  "form": "~みたい(だ)",
  "meaning": "looks like; resembles (casual)",
  "examplePattern": "外は寒いみたいだ。",
  "commonError": "[all] puts だ before みたい after nouns and な-adjectives (*学生だみたい → 学生みたい; *静かだみたい → 静かみたい)",
  "contrastNote": "vs ようだ: みたい is casual",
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
  "unitId": "ja.gram.GF137",
  "kind": "grammar",
  "form": "V-stem/A-そうだ",
  "meaning": "looks like (visual impression)",
  "examplePattern": "このケーキ、おいしそう！",
  "commonError": "[all] *いいそう / *ないそう for よさそう / なさそう; uses そう for looks-adjectives (かわいそう means 'pitiable', not 'looks cute')",
  "contrastNote": "vs ようだ/らしい/そうだ (hearsay): そう = judged by looks",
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
  "unitId": "ja.gram.GF149",
  "kind": "grammar",
  "form": "~やすい / ~にくい",
  "meaning": "easy / hard to do",
  "examplePattern": "このペンは書きやすい。",
  "commonError": "[all] uses にくい for emotional difficulty",
  "contrastNote": "vs づらい: にくい = objective, づらい = personal/physical strain",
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
  "unitId": "ja.gram.GF176",
  "kind": "grammar",
  "form": "~ために (purpose)",
  "meaning": "in order to (same subject, volitional)",
  "examplePattern": "留学するために、お金をためている。",
  "commonError": "[all] uses ために with potential or non-volitional verbs (*話せるために)",
  "contrastNote": "vs ように: ために = volitional goal",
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
  "unitId": "ja.gram.GF211",
  "kind": "grammar",
  "form": "~という+N",
  "meaning": "a N called; the N that",
  "examplePattern": "「さくら」という店で会いましょう。",
  "commonError": "[all] drops という and uses の (*さくらの店)",
  "contrastNote": "vs の: という introduces a name or content",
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
  "unitId": "ja.gram.GF236",
  "kind": "grammar",
  "form": "~ておく",
  "meaning": "do in advance; leave as is",
  "examplePattern": "会議の前に資料を読んでおく。",
  "commonError": "[all] uses ておく for states (*開いておく)",
  "contrastNote": "vs てある: ておく = prepare, てある = prepared state",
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
  "unitId": "ja.gram.GF048",
  "kind": "grammar",
  "form": "Vます-stem as noun (休み, 答え, 話, 考え)",
  "meaning": "verb stem as a noun; basis for many N3 suffix patterns",
  "examplePattern": "答えを教えてください。",
  "commonError": "[all] nominalises with こと where a stem noun exists (*答えることを教えて)",
  "contrastNote": "vs 辞書形+こと: stem nouns are lexicalised and shorter",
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
  "unitId": "ja.gram.GF067",
  "kind": "grammar",
  "form": "~おかげで / ~せいで",
  "meaning": "thanks to (good) / because of (bad)",
  "examplePattern": "先生のおかげで合格できました。",
  "commonError": "[EN/DE] uses おかげで for bad results without irony",
  "contrastNote": "vs ので/ために: おかげで/せいで add gratitude or blame",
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
