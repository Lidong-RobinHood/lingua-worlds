<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: French (fr-FR), variety metropolitan France.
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
Use metropolitan French; vous for formal, tu for casual; standard typography in the text (the app adds display spacing).
USER
Units (one object per unit, in this order):
[
 {
  "unitId": "fr.gram.FF085",
  "kind": "grammar",
  "form": "Adverbs of degree and manner (très, trop, assez, bien, mal, vite)",
  "meaning": "degree and manner adverbs",
  "examplePattern": "Il parle très vite",
  "commonError": "[EN] uses très with beaucoup (*très beaucoup)",
  "contrastNote": "vs beaucoup: très + adjective, beaucoup + verb",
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
  "unitId": "fr.gram.FF097",
  "kind": "grammar",
  "form": "Punctuation: spaces before : ; ? !, guillemets, lowercase days/months",
  "meaning": "French punctuation conventions",
  "examplePattern": "Il a dit : « oui ».",
  "commonError": "[EN/DE] omits the space before : ; ? ! or capitalises days and months",
  "contrastNote": "vs EN/DE: spaces and guillemets differ",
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
  "unitId": "fr.gram.FF012",
  "kind": "grammar",
  "form": "Numbers above 100, ordinals, prices, percentages, fractions",
  "meaning": "large numbers, ordinals, prices, percentages",
  "examplePattern": "Le billet coûte mille deux cents euros.",
  "commonError": "[all] drops the s of a final multiple (*deux cent euros → deux cents euros) or keeps it before another number (*deux cents trois → deux cent trois); [EN] maps billion to billion (French billion = 10^12, milliard = 10^9)",
  "contrastNote": "vs EN/DE decimal point: French uses a comma (2,5 %)",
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
  "unitId": "fr.gram.FF014",
  "kind": "grammar",
  "form": "Past time markers hier, la semaine dernière, il y a trois jours",
  "meaning": "talk about when something happened in the past",
  "examplePattern": "Hier, j'ai travaillé.",
  "commonError": "[EN] uses pour for a past duration (*j'ai habité là pour deux ans → pendant deux ans) and confuses il y a (ago) with depuis",
  "contrastNote": "vs depuis/pendant: il y a = ago, depuis = since",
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
  "unitId": "fr.gram.FF030",
  "kind": "grammar",
  "form": "Direct object pronouns le/la/les, me/te",
  "meaning": "replace direct objects with pronouns",
  "examplePattern": "Je le vois",
  "commonError": "[EN] puts the object pronoun after the verb (*je vois le → je le vois)",
  "contrastNote": "vs lui/leur: COD vs COI",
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
  "unitId": "fr.gram.FF007",
  "kind": "grammar",
  "form": "More irregulars: dire, voir, savoir, devoir, mettre, partir/sortir/dormir, lire, écrire, boire, connaître, croire",
  "meaning": "present of further high-frequency irregular verbs",
  "examplePattern": "Vous dites la vérité, nous voyons le problème.",
  "commonError": "[all] regularises (*vous disez → vous dites; *ils voyent → ils voient)",
  "contrastNote": "vs regular patterns: dites/faites/êtes are the only -tes forms",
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
  "unitId": "fr.gram.FF049",
  "kind": "grammar",
  "form": "quand / si / pendant que + présent",
  "meaning": "when / if / while + present",
  "examplePattern": "Quand il pleut, je reste.",
  "commonError": "future after quand (both)",
  "contrastNote": "vs si: quand = whenever, si = condition",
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
  "unitId": "fr.gram.FF074",
  "kind": "grammar",
  "form": "Articles for generalisation, languages, countries, days",
  "meaning": "articles for generalisations, languages, days",
  "examplePattern": "J'aime le café; le lundi",
  "commonError": "omission (EN)",
  "contrastNote": "vs no article in EN/DE: French uses le for generalisations",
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
  "unitId": "fr.gram.FF080",
  "kind": "grammar",
  "form": "à, en, dans, pendant, depuis, il y a (time)",
  "meaning": "time prepositions",
  "examplePattern": "J'habite ici depuis deux ans.",
  "commonError": "*depuis* + PC (both)",
  "contrastNote": "vs il y a: depuis + present for ongoing actions",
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
  "unitId": "fr.gram.FF086",
  "kind": "grammar",
  "form": "Comparatives plus/moins/aussi … que",
  "meaning": "comparatives",
  "examplePattern": "Paul est plus grand que Marie.",
  "commonError": "*plus bon* (both)",
  "contrastNote": "vs meilleur: plus bon is wrong",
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
  "unitId": "fr.gram.FF098",
  "kind": "grammar",
  "form": "Core homophones a/à, et/est, ou/où, son/sont, on/ont",
  "meaning": "core homophones",
  "examplePattern": "Il a un chat et il va à Paris.",
  "commonError": "*a/à* swaps (both)",
  "contrastNote": "vs verb/preposition: a = has, à = to",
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
  "unitId": "fr.gram.FF103",
  "kind": "grammar",
  "form": "devoir / savoir + infinitive",
  "meaning": "must / know how to + infinitive",
  "examplePattern": "Je dois partir; je sais nager.",
  "commonError": "[EN] uses pouvoir for skills (*je peux nager for 'I know how')",
  "contrastNote": "vs pouvoir: savoir = learned skill",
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
  "unitId": "fr.gram.FF016",
  "kind": "grammar",
  "form": "Irregular participles: fait, pris, mis, eu, été, vu, dit, écrit, lu, bu, voulu, pu",
  "meaning": "irregular past participles",
  "examplePattern": "J'ai fait, il a pris",
  "commonError": "*j'ai prendu* (both)",
  "contrastNote": "vs regular -é/-i/-u participles",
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
  "unitId": "fr.gram.FF017",
  "kind": "grammar",
  "form": "Passé composé with être (aller, venir, arriver, partir, rester, tomber…) and reflexives",
  "meaning": "past tense with être (movement verbs, reflexives)",
  "examplePattern": "Elle est allée; je me suis levé",
  "commonError": "avoir for movement (EN)",
  "contrastNote": "vs avoir auxiliary: most verbs take avoir",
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
  "unitId": "fr.gram.FF031",
  "kind": "grammar",
  "form": "Indirect object pronouns lui/leur, me/te/nous/vous",
  "meaning": "replace indirect objects (à + person)",
  "examplePattern": "Je lui parle",
  "commonError": "*je parle à il* (both)",
  "contrastNote": "vs le/la: verbs with à take lui/leur",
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
  "unitId": "fr.gram.FF042",
  "kind": "grammar",
  "form": "-ment adverbs from adjectives",
  "meaning": "form -ment adverbs from adjectives",
  "examplePattern": "Il conduit lentement et prudemment.",
  "commonError": "[EN/DE] uses the adjective as an adverb (*il conduit lent)",
  "contrastNote": "vs bien/mal/vite: irregular adverbs",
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
  "unitId": "fr.gram.FF075",
  "kind": "grammar",
  "form": "Quantifiers tout/chaque/plusieurs/quelques/un peu de/assez de",
  "meaning": "quantifiers (all, each, several, some)",
  "examplePattern": "Je vois plusieurs amis tous les jours.",
  "commonError": "tout/tous mix (both)",
  "contrastNote": "vs chaque: tous les = all, chaque = each",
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
  "unitId": "fr.gram.FF104",
  "kind": "grammar",
  "form": "avoir besoin de / avoir envie de",
  "meaning": "need / feel like (doing)",
  "examplePattern": "J'ai besoin de dormir.",
  "commonError": "[EN] drops de or adds pour (*j'ai besoin un stylo, *besoin pour → besoin d'un stylo)",
  "contrastNote": "vs vouloir: avoir envie de is softer",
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
  "unitId": "fr.gram.FF008",
  "kind": "grammar",
  "form": "Spelling-change -er verbs: -cer/-ger, -yer, appeler/jeter, acheter/lever, préférer",
  "meaning": "spelling changes that keep the sound in -er verbs",
  "examplePattern": "Nous mangeons tôt et j'appelle ma mère.",
  "commonError": "*j'apelle*, *nous mangons* (both)",
  "contrastNote": "vs regular -er: spelling, not sound, changes",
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
  "unitId": "fr.gram.FF018",
  "kind": "grammar",
  "form": "Negation and adverb placement in PC",
  "meaning": "negation and adverbs around the past tense",
  "examplePattern": "Je n'ai pas vu; j'ai déjà fini",
  "commonError": "*je n'ai vu pas* (EN)",
  "contrastNote": "vs simple tenses: ne…pas wraps the auxiliary only",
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
