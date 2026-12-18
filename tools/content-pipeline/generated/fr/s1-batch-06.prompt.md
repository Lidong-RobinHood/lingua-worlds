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
  "unitId": "fr.gram.FF011",
  "kind": "grammar",
  "form": "Days, months, dates, clock time (24 h and 12 h)",
  "meaning": "say days, months, dates and clock time",
  "examplePattern": "Le rendez-vous est le 3 mars à huit heures et quart.",
  "commonError": "[DE] writes dates German-style (*le 3. mars → le 3 mars); [EN/DE] capitalises days and months (*Lundi, *Mars)",
  "contrastNote": "vs English ordinals: le 3 mars, but le premier mai",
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
  "unitId": "fr.gram.FF082",
  "kind": "grammar",
  "form": "Adjective agreement (feminine -e, plural -s)",
  "meaning": "adjective agreement",
  "examplePattern": "Un grand garçon et une grande fille.",
  "commonError": "no agreement (EN)",
  "contrastNote": "vs pronunciation: feminine -e often makes the consonant heard",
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
  "unitId": "fr.gram.FF068",
  "kind": "grammar",
  "form": "Noun plurals: +s, unchanged -s/-x/-z, -eau/-eu +x, -al → -aux, irregulars",
  "meaning": "plural of nouns",
  "examplePattern": "Il y a des chevaux et des bateaux.",
  "commonError": "*journals* (EN)",
  "contrastNote": "vs pronunciation: most plural -s are silent",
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
  "unitId": "fr.gram.FF004",
  "kind": "grammar",
  "form": "Core irregulars: aller, faire, venir, prendre, vouloir, pouvoir",
  "meaning": "present of the most frequent irregular verbs",
  "examplePattern": "Je vais au travail, il fait beau.",
  "commonError": "[all] regularises irregular forms (*vous faisez → vous faites; *ils allent → ils vont)",
  "contrastNote": "vs regular -er: aller looks like -er but is irregular",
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
  "unitId": "fr.gram.FF069",
  "kind": "grammar",
  "form": "Contractions à+le=au, à+les=aux, de+le=du, de+les=des",
  "meaning": "à/de + le/les contract",
  "examplePattern": "Je vais au marché",
  "commonError": "*à le* (EN, DE)",
  "contrastNote": "vs à la / à l': no contraction with la or l'",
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
  "unitId": "fr.gram.FF099",
  "kind": "grammar",
  "form": "vouloir / pouvoir + infinitive",
  "meaning": "want to / be able to + infinitive",
  "examplePattern": "Je veux manger; tu peux venir ?",
  "commonError": "[EN/DE] conjugates the second verb (*je veux mange)",
  "contrastNote": "vs savoir: pouvoir = be allowed/able, savoir = know how",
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
  "unitId": "fr.gram.FF101",
  "kind": "grammar",
  "form": "avoir faim/soif/chaud/froid/peur/… ans",
  "meaning": "avoir expressions (hunger, cold, age)",
  "examplePattern": "J'ai froid.",
  "commonError": "[EN] *je suis froid / *je suis faim (→ j'ai froid, j'ai faim); [DE] calques mir ist kalt (*il m'est froid)",
  "contrastNote": "vs être: être froid describes a person's character",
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
  "unitId": "fr.gram.FF028",
  "kind": "grammar",
  "form": "Stressed pronouns moi/toi/lui…",
  "meaning": "stressed pronouns after prepositions and alone",
  "examplePattern": "C'est moi; avec toi",
  "commonError": "*c'est je* (both)",
  "contrastNote": "vs subject pronouns: moi cannot be a verb subject alone",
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
  "unitId": "fr.gram.FF046",
  "kind": "grammar",
  "form": "alors, donc, puis, ensuite",
  "meaning": "so, then (consequence and sequence)",
  "examplePattern": "Il pleut, donc je reste.",
  "commonError": "[EN] uses donc for 'then' in time sequences (*j'ai mangé, donc je suis sorti)",
  "contrastNote": "vs puis/ensuite: donc = consequence, puis = time",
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
  "unitId": "fr.gram.FF058",
  "kind": "grammar",
  "form": "Infinitive after aimer, vouloir, pouvoir, aller",
  "meaning": "infinitive after verbs of liking, wanting, being able",
  "examplePattern": "J'aime danser.",
  "commonError": "gerund in EN: *j'aime dansant* (EN)",
  "contrastNote": "vs EN -ing: French uses the infinitive",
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
  "unitId": "fr.gram.FF070",
  "kind": "grammar",
  "form": "Possessives mon/ma/mes … (mon before vowel)",
  "meaning": "possessive determiners",
  "examplePattern": "C'est mon amie et ses amis.",
  "commonError": "[EN] chooses son/sa by the owner's gender (*sa livre for 'her book')",
  "contrastNote": "vs EN his/her: French agrees with the thing owned",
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
  "unitId": "fr.gram.FF077",
  "kind": "grammar",
  "form": "à + city; en/au/aux + country",
  "meaning": "prepositions with cities and countries",
  "examplePattern": "J'habite à Paris, mais je travaille au Canada.",
  "commonError": "gender of country (both)",
  "contrastNote": "vs feminine countries: en France; masculine: au Japon",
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
  "unitId": "fr.gram.FF100",
  "kind": "grammar",
  "form": "aimer / adorer / détester + noun or inf",
  "meaning": "like, love, hate + noun or infinitive",
  "examplePattern": "J'adore le thé.",
  "commonError": "[EN] omits the article (*j'adore thé)",
  "contrastNote": "vs aimer bien: weaker 'like'",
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
  "unitId": "fr.gram.FF005",
  "kind": "grammar",
  "form": "Regular -ir (finir, -iss-) and -re (vendre, attendre) present",
  "meaning": "present of regular -ir and -re verbs",
  "examplePattern": "Nous finissons à six heures et il vend sa voiture.",
  "commonError": "dropping -iss- in plural (both)",
  "contrastNote": "vs -ir verbs without -iss- (partir, dormir)",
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
  "unitId": "fr.gram.FF071",
  "kind": "grammar",
  "form": "Demonstratives ce/cet/cette/ces",
  "meaning": "demonstrative determiners",
  "examplePattern": "Cet homme et cette femme sont mes voisins.",
  "commonError": "[all] uses ce before a vowel (*ce ami → cet ami)",
  "contrastNote": "vs ce…-ci/-là: optional distance marking",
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
  "unitId": "fr.gram.FF096",
  "kind": "grammar",
  "form": "Elision and apostrophe l', j', d', qu', n'",
  "meaning": "elision with apostrophe",
  "examplePattern": "Qu'est-ce que l'ami d'Anne veut ?",
  "commonError": "*le ami* (both)",
  "contrastNote": "vs h aspiré: le héros, no elision",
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
  "unitId": "fr.gram.FF021",
  "kind": "grammar",
  "form": "Futur proche aller + inf",
  "meaning": "say what is going to happen",
  "examplePattern": "Je vais partir dans cinq minutes.",
  "commonError": "[EN/DE] conjugates both verbs (*je vais pars) or uses aller for movement only",
  "contrastNote": "vs futur simple: near/planned vs general future",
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
  "unitId": "fr.gram.FF041",
  "kind": "grammar",
  "form": "Nationalities and professions (-ien/-ienne, -eur/-euse, -er/-ère)",
  "meaning": "nationalities and professions (m./f.)",
  "examplePattern": "Il est italien et elle est infirmière.",
  "commonError": "[EN/DE] adds an article (*elle est une infirmière) or capitalises nationality adjectives",
  "contrastNote": "vs c'est un(e): il est médecin vs c'est un médecin",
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
  "unitId": "fr.gram.FF055",
  "kind": "grammar",
  "form": "pas de/d' after negation",
  "meaning": "no/not any after negation (pas de)",
  "examplePattern": "Je n'ai pas de frère.",
  "commonError": "*pas un frère* (both)",
  "contrastNote": "vs ce n'est pas un: être keeps the article",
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
  "unitId": "fr.gram.FF072",
  "kind": "grammar",
  "form": "Partitive du/de la/de l'/des",
  "meaning": "partitive article (some)",
  "examplePattern": "Je mange du pain",
  "commonError": "[EN/DE] omits the article (*je mange pain)",
  "contrastNote": "vs le: j'aime le pain (generic) vs je mange du pain",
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
