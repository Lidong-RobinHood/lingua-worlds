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
  "unitId": "ja.gram.GF072",
  "kind": "grammar",
  "form": "Vることにする",
  "meaning": "decide to (own decision)",
  "examplePattern": "毎日日本語を勉強することにした。",
  "commonError": "[all] uses ことになる for one's own decision (*行くことになりました when I decided)",
  "contrastNote": "vs ことになる: する = I decided, なる = it was decided",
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
  "unitId": "ja.gram.GF088",
  "kind": "grammar",
  "form": "~ば (conditional form)",
  "meaning": "if (general condition); formation in section 5",
  "examplePattern": "安ければ買います。",
  "commonError": "[all] wrong ば-forms (*安いれば → 安ければ, *するれば → すれば, *来るれば → 来れば)",
  "contrastNote": "vs たら/なら: ば stresses the condition itself",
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
  "unitId": "ja.gram.GF105",
  "kind": "grammar",
  "form": "数量+も (三時間も)",
  "meaning": "as much as (surprise at large quantity)",
  "examplePattern": "駅で一時間も待った。",
  "commonError": "[EN/DE] reads 三時間も as 'also three hours' and misses the emphasis 'as much as three hours'",
  "contrastNote": "vs ぐらい: も stresses the amount is large",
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
  "unitId": "ja.gram.GF118",
  "kind": "grammar",
  "form": "~なくてもいい",
  "meaning": "no need to",
  "examplePattern": "明日は来なくてもいいです。",
  "commonError": "[all] builds the form from ない + ても (*来ないてもいい → 来なくてもいい)",
  "contrastNote": "vs なくてはいけない: permission not to vs obligation",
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
  "unitId": "ja.gram.GF119",
  "kind": "grammar",
  "form": "~てもかまわない",
  "meaning": "may; I don't mind",
  "examplePattern": "鉛筆で書いてもかまいません。",
  "commonError": "[all] uses かまわない for asking favours casually",
  "contrastNote": "vs てもいい: same permission, more formal",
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
  "unitId": "ja.gram.GF138",
  "kind": "grammar",
  "form": "~ようだ / ~ような / ~ように",
  "meaning": "seems; resembles; as if",
  "examplePattern": "誰もいないようだ。",
  "commonError": "[all] confuses ようだ (inference) and ように (purpose)",
  "contrastNote": "vs みたい/らしい: ようだ is neutral-formal inference",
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
  "unitId": "ja.gram.GF139",
  "kind": "grammar",
  "form": "~そうだ (plain form + そうだ)",
  "meaning": "I heard that",
  "examplePattern": "天気予報によると、明日は晴れるそうだ。",
  "commonError": "[all] confuses hearsay 晴れるそうだ with appearance 晴れそうだ",
  "contrastNote": "vs そうだ (appearance): form differs: plain + そう vs stem + そう",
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
  "unitId": "ja.gram.GF140",
  "kind": "grammar",
  "form": "~によると / ~によれば",
  "meaning": "according to",
  "examplePattern": "ニュースによると、地震があったそうだ。",
  "commonError": "[all] ends the sentence without そうだ/らしい",
  "contrastNote": "vs と言っていた: によると needs a hearsay ending",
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
  "unitId": "ja.gram.GF150",
  "kind": "grammar",
  "form": "A-さ",
  "meaning": "noun of degree (高さ, 大きさ)",
  "examplePattern": "この山の高さは三千メートルだ。",
  "commonError": "[all] *高いさ, or uses み where さ is needed",
  "contrastNote": "vs ~み / ~け: さ = measurable degree, み = felt quality",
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
  "unitId": "ja.gram.GF168",
  "kind": "grammar",
  "form": "~たばかり",
  "meaning": "just did",
  "examplePattern": "日本に来たばかりです。",
  "commonError": "[all] uses ところだ for subjective 'recently'",
  "contrastNote": "vs ところだ / ばかり (only): たばかり can stretch weeks",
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
  "unitId": "ja.gram.GF237",
  "kind": "grammar",
  "form": "~てある",
  "meaning": "state resulting from deliberate action",
  "examplePattern": "壁に絵がかけてある。",
  "commonError": "[all] uses てある with intransitive verbs (*開いてある)",
  "contrastNote": "vs ている: てある needs a transitive verb",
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
  "unitId": "ja.gram.GF249",
  "kind": "grammar",
  "form": "~って (quote, topic) / ~っていう",
  "meaning": "casual と思う/と言う, は",
  "examplePattern": "明日休みだって。",
  "commonError": "[all] uses って in writing to superiors",
  "contrastNote": "vs と: って is the casual quotative and topic",
  "unitRegister": "casual",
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
  "unitId": "ja.gram.GF042",
  "kind": "grammar",
  "form": "V命令形 / Vな / Vなさい",
  "meaning": "commands (blunt), prohibition, soft command by a superior",
  "examplePattern": "早く寝なさい。",
  "commonError": "[EN/DE] uses 命令形 (行け) in normal requests, sounding aggressive",
  "contrastNote": "vs てください: neutral request; 命令形 is for signs, sports, quotes",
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
  "unitId": "ja.gram.GF073",
  "kind": "grammar",
  "form": "Vることになる",
  "meaning": "it has been decided / it turns out that (not own choice)",
  "examplePattern": "来月大阪に転勤することになりました。",
  "commonError": "[all] uses ことにする for company decisions",
  "contrastNote": "vs ことにする: なる hides the decider, often politely",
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
  "unitId": "ja.gram.GF078",
  "kind": "grammar",
  "form": "Vても/A-くても/Nでも",
  "meaning": "even if / even though",
  "examplePattern": "雨が降っても行きます。",
  "commonError": "[all] uses the wrong form after nouns and adjectives (*学生ても → 学生でも, *静かくても → 静かでも)",
  "contrastNote": "vs のに: ても is hypothetical or general, のに is factual",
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
  "unitId": "ja.gram.GF089",
  "kind": "grammar",
  "form": "~なら",
  "meaning": "if (it is the case that); topic-condition; advice",
  "examplePattern": "京都に行くなら、秋がいいですよ。",
  "commonError": "[all] uses たら where the result happens before the condition (*行ったら切符を買う)",
  "contrastNote": "vs たら: なら allows the result to come first",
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
  "unitId": "ja.gram.GF106",
  "kind": "grammar",
  "form": "何でも/誰でも/いつでも",
  "meaning": "any-",
  "examplePattern": "何でも食べられます。",
  "commonError": "[all] confuses 何でも and 何も (*何でも食べない)",
  "contrastNote": "vs でも (example): 何でも = anything",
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
  "unitId": "ja.gram.GF151",
  "kind": "grammar",
  "form": "~ほど (extent)",
  "meaning": "to the extent that",
  "examplePattern": "泣きたいほど痛い。",
  "commonError": "[all] uses ほど and ぐらい interchangeably in negative comparisons (*彼ぐらい背が高くない)",
  "contrastNote": "vs ぐらい: ほど is more formal and used in ほど…ない",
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
  "unitId": "ja.gram.GF169",
  "kind": "grammar",
  "form": "~ところだ (V-る/V-ている/V-た)",
  "meaning": "about to / in the middle of / just did",
  "examplePattern": "今出かけるところです。",
  "commonError": "[all] ignores the verb form: する/している/したところ",
  "contrastNote": "vs ばかり: ところ is an exact moment",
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
  "unitId": "ja.gram.GF177",
  "kind": "grammar",
  "form": "~ように (aim, non-volitional or potential)",
  "meaning": "so that",
  "examplePattern": "よく聞こえるように、大きい声で話す。",
  "commonError": "[all] uses ように with a volitional same-subject goal (*留学するように貯金する → 留学するために / 留学できるように)",
  "contrastNote": "vs ために: ように for states, potential, negatives",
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
