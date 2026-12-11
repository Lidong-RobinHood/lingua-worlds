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
  "unitId": "fr.gram.FF009",
  "kind": "grammar",
  "form": "Numbers 0–20",
  "meaning": "count from 0 to 20",
  "examplePattern": "J'ai six cousins et huit cousines.",
  "commonError": "[EN/DE] pronounces the final consonant of six / dix before a consonant (*six [sis] livres → [si])",
  "contrastNote": "vs liaison rules: six/dix change pronunciation by context",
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
  "unitId": "fr.gram.FF093",
  "kind": "grammar",
  "form": "Alphabet, spelling aloud, capitalisation",
  "meaning": "alphabet, spelling aloud, capitals",
  "examplePattern": "Mon nom s'écrit B-E-R-T, B comme Bernard.",
  "commonError": "[EN] confuses the letter names e / i and g / j; [DE] says [eː] for e (heard as é) and mixes g [ʒe] and j [ʒi]",
  "contrastNote": "vs DE/EN letter names: e, i, g, j, r, u differ",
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
  "unitId": "fr.gram.FF088",
  "kind": "grammar",
  "form": "Basic word order SVO",
  "meaning": "basic word order",
  "examplePattern": "Je mange une pomme.",
  "commonError": "[DE] puts the verb second after a fronted adverb (*Demain vais-je …)",
  "contrastNote": "vs DE V2: French keeps subject-verb after fronted adverbs",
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
  "unitId": "fr.gram.FF061",
  "kind": "grammar",
  "form": "Greetings, thanks, apologies, farewells",
  "meaning": "greet, thank, apologise, say goodbye",
  "examplePattern": "Bonjour madame, merci et bonne journée !",
  "commonError": "[EN/DE] uses salut with strangers or omits bonjour when entering a shop",
  "contrastNote": "vs salut: informal; bonjour is the default",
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
  "unitId": "fr.gram.FF066",
  "kind": "grammar",
  "form": "le/la/l'/les and un/une/des",
  "meaning": "definite and indefinite articles",
  "examplePattern": "J'ai un livre ; le livre est sur la table.",
  "commonError": "[EN] drops articles with plurals (*j'ai livres)",
  "contrastNote": "vs partitive (du/de la): uncountable quantities",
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
  "unitId": "fr.gram.FF001",
  "kind": "grammar",
  "form": "Subject pronouns je tu il elle on nous vous ils elles; tu vs vous",
  "meaning": "who does the action; formal vs familiar 'you'",
  "examplePattern": "Tu es libre ce soir ? Vous êtes libre demain ?",
  "commonError": "vous to friends or tu to strangers (DE du/Sie helps, EN does not)",
  "contrastNote": "vs tonic pronouns (moi, toi): subject pronouns cannot stand alone",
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
  "unitId": "fr.gram.FF044",
  "kind": "grammar",
  "form": "et, ou, mais",
  "meaning": "and, or, but",
  "examplePattern": "Je veux du thé mais il n'y en a pas.",
  "commonError": "[DE] hunts for a separate word for 'sondern' and uses *sinon (French simply uses mais: pas rouge mais bleu)",
  "contrastNote": "vs donc/alors: mais contrasts, donc concludes",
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
  "unitId": "fr.gram.FF062",
  "kind": "grammar",
  "form": "tu/vous choice in speech",
  "meaning": "choose tu or vous",
  "examplePattern": "Tu viens ? / Vous venez ?",
  "commonError": "wrong vous (both)",
  "contrastNote": "vs DE du/Sie: similar logic, but vous is also plural",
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
  "unitId": "fr.gram.FF002",
  "kind": "grammar",
  "form": "être and avoir, present",
  "meaning": "to be and to have (present)",
  "examplePattern": "Je suis fatigué et j'ai faim.",
  "commonError": "age with être: *je suis 20 ans* (EN, DE)",
  "contrastNote": "vs avoir expressions: age, hunger, cold use avoir, not être",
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
  "unitId": "fr.gram.FF052",
  "kind": "grammar",
  "form": "c'est / ce sont / voici / voilà; il est vs c'est (basic)",
  "meaning": "presenting: it is / here is / there is",
  "examplePattern": "C'est un ami. Voilà mon frère.",
  "commonError": "*il est un ami* (EN)",
  "contrastNote": "vs il est: il est + adjective, c'est + noun",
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
  "unitId": "fr.gram.FF094",
  "kind": "grammar",
  "form": "Accents and cédille: é è ê à ù ç ï ë",
  "meaning": "accents and cedilla",
  "examplePattern": "Mon élève parle français.",
  "commonError": "missing accents (EN)",
  "contrastNote": "vs è/é: different sounds",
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
  "unitId": "fr.gram.FF010",
  "kind": "grammar",
  "form": "Numbers 21–100 incl. 70/80/90",
  "meaning": "count from 21 to 100 (incl. 70, 80, 90)",
  "examplePattern": "Ma grand-mère a quatre-vingt-douze ans.",
  "commonError": "[all] writes *quatre-vingt for 80 and *quatre-vingts-deux for 82; confuses soixante-dix and quatre-vingt-dix when listening",
  "contrastNote": "vs Belgian/Swiss septante, nonante (RG14)",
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
  "unitId": "fr.gram.FF054",
  "kind": "grammar",
  "form": "ne … pas, with ne-drop awareness",
  "meaning": "not (negation), with spoken ne-drop",
  "examplePattern": "Je ne sais pas.",
  "commonError": "omitting ne in writing (both)",
  "contrastNote": "vs spoken j'sais pas (RG01): ne disappears in speech",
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
  "unitId": "fr.gram.FF076",
  "kind": "grammar",
  "form": "à, de, en, dans, sur, sous, chez, avec, pour, par",
  "meaning": "basic prepositions",
  "examplePattern": "Le chat est sous la table, chez moi.",
  "commonError": "[EN/DE] uses dans for 'at someone's' (*dans ma mère) instead of chez",
  "contrastNote": "vs à/dans/en: different place relations",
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
  "unitId": "fr.gram.FF003",
  "kind": "grammar",
  "form": "Regular -er verbs, present (e, es, e, ons, ez, ent)",
  "meaning": "regular present tense of -er verbs",
  "examplePattern": "Je parle français, ils parlent anglais.",
  "commonError": "pronouncing silent -ent (EN, DE)",
  "contrastNote": "vs -ir/-re verbs: different endings; -ent is silent",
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
  "unitId": "fr.gram.FF089",
  "kind": "grammar",
  "form": "il y a, voici/voilà",
  "meaning": "there is / there are",
  "examplePattern": "Il y a un café ici.",
  "commonError": "[DE] uses es gibt calque (*il donne); [EN] uses sont for plurals (*il y sont)",
  "contrastNote": "vs voilà: il y a states existence",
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
  "unitId": "fr.gram.FF095",
  "kind": "grammar",
  "form": "Core sound–spelling correspondences (see FP)",
  "meaning": "core sound-spelling patterns",
  "examplePattern": "Le gâteau est au chocolat.",
  "commonError": "[EN/DE] pronounces ou as [aʊ] and oi as [ɔɪ]",
  "contrastNote": "vs DE spelling: same letters, different sounds",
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
  "unitId": "fr.gram.FF045",
  "kind": "grammar",
  "form": "parce que / pourquoi",
  "meaning": "because / why",
  "examplePattern": "Je reste parce que je suis fatigué.",
  "commonError": "[DE] puts the verb at the end after parce que (*parce qu'il malade est → parce qu'il est malade)",
  "contrastNote": "vs car: parce que is spoken, car written",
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
  "unitId": "fr.gram.FF067",
  "kind": "grammar",
  "form": "Gender of nouns: learn with article; common suffix cues",
  "meaning": "noun gender learned with the article",
  "examplePattern": "La table est dans le jardin.",
  "commonError": "[DE] transfers German gender (*le table from der Tisch)",
  "contrastNote": "vs DE gender: often different",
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
  "unitId": "fr.gram.FF090",
  "kind": "grammar",
  "form": "Questions: intonation, est-ce que, question words",
  "meaning": "ask questions three ways",
  "examplePattern": "Où est-ce que tu habites ?",
  "commonError": "[EN] adds 'do' calques (*est-ce que tu fais habiter)",
  "contrastNote": "vs register: intonation casual, inversion formal",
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
