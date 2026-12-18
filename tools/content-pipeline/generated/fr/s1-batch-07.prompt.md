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
  "unitId": "fr.gram.FF083",
  "kind": "grammar",
  "form": "Irregular feminines: -eux/-euse, -er/-ère, -if/-ive, -el/-elle, beau/belle",
  "meaning": "irregular feminine adjectives",
  "examplePattern": "Il est heureux, elle est heureuse.",
  "commonError": "*un belle* (both)",
  "contrastNote": "vs regular +e pattern",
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
  "unitId": "fr.gram.FF047",
  "kind": "grammar",
  "form": "d'abord, ensuite, après, avant, enfin",
  "meaning": "first, then, after, before, finally",
  "examplePattern": "D'abord, je mange, ensuite je travaille.",
  "commonError": "[EN/DE] drops de between avant and an infinitive (*avant partir → avant de partir)",
  "contrastNote": "vs après que / avant de: connectors vs conjunctions",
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
  "unitId": "fr.gram.FF078",
  "kind": "grammar",
  "form": "Transport: en train, à pied, à vélo",
  "meaning": "means of transport",
  "examplePattern": "Je vais au travail en bus, puis à pied.",
  "commonError": "*par train* (EN, DE)",
  "contrastNote": "vs à: à pied, à vélo (open or straddled)",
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
  "unitId": "fr.gram.FF084",
  "kind": "grammar",
  "form": "Adjective position: most after the noun; BAGS before",
  "meaning": "adjective position",
  "examplePattern": "J'ai une voiture rouge et un petit chat.",
  "commonError": "EN pre-noun order (EN)",
  "contrastNote": "vs BAGS adjectives: beauty, age, goodness, size go before",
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
  "unitId": "fr.gram.FF102",
  "kind": "grammar",
  "form": "Weather and impersonal il (il pleut, il fait beau)",
  "meaning": "weather and impersonal il",
  "examplePattern": "Il pleut et il fait froid.",
  "commonError": "[EN] uses c'est for weather (*c'est froid aujourd'hui)",
  "contrastNote": "vs c'est: weather uses il fait / il pleut",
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
  "unitId": "fr.gram.FF022",
  "kind": "grammar",
  "form": "Future time markers demain, la semaine prochaine, dans deux jours",
  "meaning": "talk about when something will happen",
  "examplePattern": "Dans deux jours, je pars.",
  "commonError": "[EN] uses en for 'in two days' (*en deux jours je pars)",
  "contrastNote": "vs en + duration: dans = after, en = within",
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
  "unitId": "fr.gram.FF029",
  "kind": "grammar",
  "form": "Reflexive verbs in the present (se lever, s'appeler)",
  "meaning": "reflexive verbs in the present",
  "examplePattern": "Je m'appelle; il se lève",
  "commonError": "missing pronoun (EN)",
  "contrastNote": "vs non-reflexive use: je lève le bras vs je me lève",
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
  "unitId": "fr.gram.FF079",
  "kind": "grammar",
  "form": "près de, à côté de, en face de, jusqu'à, à droite",
  "meaning": "location prepositions",
  "examplePattern": "La pharmacie est à côté de la gare.",
  "commonError": "[EN] drops de (*près la gare, *à côté la banque → près de la gare, à côté de la banque)",
  "contrastNote": "vs contraction: à côté du parc",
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
  "unitId": "fr.gram.FF026",
  "kind": "grammar",
  "form": "Politeness je voudrais / j'aimerais / pourriez-vous (chunks)",
  "meaning": "polite requests with conditional chunks",
  "examplePattern": "Je voudrais un café.",
  "commonError": "*je veux* too blunt (both)",
  "contrastNote": "vs je veux: sounds demanding",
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
  "unitId": "fr.gram.FF006",
  "kind": "grammar",
  "form": "Imperative: tu/nous/vous forms; -er drops -s; être/avoir irregular",
  "meaning": "giving orders and instructions",
  "examplePattern": "Parle plus lentement ! Ne parle pas si fort.",
  "commonError": "[EN/DE] keeps the -s on -er verbs (*Parles !) or adds a subject pronoun",
  "contrastNote": "vs present tense: same forms but no subject, -er verbs drop -s",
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
  "unitId": "fr.gram.FF024",
  "kind": "grammar",
  "form": "il faut + infinitive, il vaut mieux + infinitive",
  "meaning": "it is necessary to / it's better to",
  "examplePattern": "Il faut partir.",
  "commonError": "[DE] adds de after il faut (*il faut de partir → il faut partir)",
  "contrastNote": "vs devoir: il faut is impersonal",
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
  "unitId": "fr.gram.FF053",
  "kind": "grammar",
  "form": "Moi, je … ; dislocation in speech",
  "meaning": "stressed topic before the subject in speech",
  "examplePattern": "Moi, j'aime ça.",
  "commonError": "[DE/EN] omits the subject pronoun after the stressed one (*Moi aime ça)",
  "contrastNote": "vs neutral order: dislocation is spoken style",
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
  "unitId": "fr.gram.FF013",
  "kind": "grammar",
  "form": "Passé récent venir de + inf",
  "meaning": "just did something (recent past)",
  "examplePattern": "Je viens de manger.",
  "commonError": "[EN] uses passé composé + juste for 'just' (*j'ai juste mangé, which means 'I only ate' → je viens de manger)",
  "contrastNote": "vs futur proche: venir de = just done, aller = about to",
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
  "unitId": "fr.gram.FF035",
  "kind": "grammar",
  "form": "Relative où (place/time)",
  "meaning": "relative 'where/when' (où)",
  "examplePattern": "La ville où j'habite",
  "commonError": "*la ville quand* (both)",
  "contrastNote": "vs que: où for place and time",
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
  "unitId": "fr.gram.FF037",
  "kind": "grammar",
  "form": "on = people/we/one (impersonal)",
  "meaning": "on = people/we/one",
  "examplePattern": "On parle français ici.",
  "commonError": "[EN] uses ils or les gens where on is natural (*ils parlent français ici → on parle français ici)",
  "contrastNote": "vs nous: on is the spoken 'we'",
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
  "unitId": "fr.gram.FF048",
  "kind": "grammar",
  "form": "pour + infinitive (purpose)",
  "meaning": "in order to (pour + infinitive)",
  "examplePattern": "Je viens pour aider.",
  "commonError": "[DE/EN] adds de or à after pour (*pour de travailler → pour travailler)",
  "contrastNote": "vs pour que: different subject needs subjunctive",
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
  "unitId": "fr.gram.FF056",
  "kind": "grammar",
  "form": "ne … plus / jamais / rien / personne",
  "meaning": "no longer, never, nothing, nobody",
  "examplePattern": "Je ne vois personne.",
  "commonError": "[EN] doubles with pas (*je ne vois pas personne)",
  "contrastNote": "vs ne…pas: these words replace pas",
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
  "unitId": "fr.gram.FF063",
  "kind": "grammar",
  "form": "Informal markers: on, ça, salut, ben",
  "meaning": "informal markers (on, ça, salut, ben)",
  "examplePattern": "On y va ? Ça va ?",
  "commonError": "[EN/DE] uses cela and nous in casual speech, sounding stiff",
  "contrastNote": "vs nous / cela: formal equivalents",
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
  "unitId": "fr.gram.FF015",
  "kind": "grammar",
  "form": "Passé composé with avoir (regular participles -é, -i, -u)",
  "meaning": "talk about completed past events (avoir)",
  "examplePattern": "J'ai mangé, il a fini, ils ont vendu",
  "commonError": "using present (both)",
  "contrastNote": "vs imparfait: completed event vs background",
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
  "unitId": "fr.gram.FF073",
  "kind": "grammar",
  "form": "de after negation and quantity (pas de, beaucoup de)",
  "meaning": "de after negation and quantities",
  "examplePattern": "Je n'ai pas de frère; beaucoup de gens",
  "commonError": "*beaucoup des* (EN, DE)",
  "contrastNote": "vs du/des: de replaces them after pas and beaucoup",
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
