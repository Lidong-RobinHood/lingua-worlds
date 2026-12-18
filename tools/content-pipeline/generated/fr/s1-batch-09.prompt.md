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
  "unitId": "fr.gram.FF036",
  "kind": "grammar",
  "form": "Relative qui/que by function",
  "meaning": "relative 'who/which/that' (qui, que)",
  "examplePattern": "L'homme qui parle / que je vois",
  "commonError": "qui vs que by person (EN 'who')",
  "contrastNote": "vs English 'that': qui = subject, que = object",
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
  "unitId": "fr.gram.FF050",
  "kind": "grammar",
  "form": "dire que / penser que + present (no tense shift yet)",
  "meaning": "report statements (dire que, penser que)",
  "examplePattern": "Il dit qu'il vient.",
  "commonError": "[DE] uses the subjunctive in reported speech by analogy with Konjunktiv I (*il dit qu'il soit malade → qu'il est malade)",
  "contrastNote": "vs direct speech: no quotation marks, no tense shift yet",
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
  "unitId": "fr.gram.FF057",
  "kind": "grammar",
  "form": "oui / non / si",
  "meaning": "yes to a negative question (si)",
  "examplePattern": "Tu ne viens pas ? Si.",
  "commonError": "[EN] answers oui to a negative question where si is needed (Tu ne viens pas ? — *Oui, je viens → Si); [DE] has doch and transfers well",
  "contrastNote": "vs oui: si contradicts a negative question",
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
  "unitId": "fr.gram.FF059",
  "kind": "grammar",
  "form": "avant de / sans / pour + infinitive",
  "meaning": "before / without / for + infinitive",
  "examplePattern": "Avant de partir, ferme la porte.",
  "commonError": "*avant je pars* (EN, DE)",
  "contrastNote": "vs avant que: different subject needs subjunctive",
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
  "unitId": "fr.gram.FF065",
  "kind": "grammar",
  "form": "Formulae for short messages and emails (Cher/Chère, Cordialement)",
  "meaning": "formulae for short messages and emails",
  "examplePattern": "Bonjour Madame Martin, merci pour votre message. Bien cordialement,",
  "commonError": "[EN] opens formal mail with Cher Monsieur Dupont (calque of 'Dear'); [DE] translates 'Sehr geehrte' as *Très honoré(e) (→ Madame, Monsieur,)",
  "contrastNote": "vs formal letter (RG07): longer closing formulae",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.FF091",
  "kind": "grammar",
  "form": "Subordinate clause with que, normal order",
  "meaning": "that-clauses with normal order",
  "examplePattern": "Je pense que c'est bien.",
  "commonError": "verb-final (DE)",
  "contrastNote": "vs DE verb-final: French keeps SVO in clauses",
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
  "unitId": "fr.gram.FF019",
  "kind": "grammar",
  "form": "Imparfait: formation (nous-stem + -ais…) and description/habit",
  "meaning": "describe the past and past habits",
  "examplePattern": "Quand j'étais petit, je jouais.",
  "commonError": "PC for habit (DE Perfekt)",
  "contrastNote": "vs passé composé: imparfait sets the scene",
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
  "unitId": "fr.gram.FF032",
  "kind": "grammar",
  "form": "y and en (place, quantity)",
  "meaning": "replace places and quantities (y, en)",
  "examplePattern": "J'y vais; j'en veux",
  "commonError": "[EN/DE] omits y or en entirely (*je vais; *j'ai deux)",
  "contrastNote": "vs le/la: y and en replace prepositional phrases",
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
  "unitId": "fr.gram.FF039",
  "kind": "grammar",
  "form": "Agreement of participle with être subject",
  "meaning": "participle agrees with the subject after être",
  "examplePattern": "Elles sont parties.",
  "commonError": "no agreement (both)",
  "contrastNote": "vs avoir: no agreement with the subject",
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
  "unitId": "fr.gram.FF081",
  "kind": "grammar",
  "form": "Verb + preposition: penser à, parler de, jouer à/de, habiter à",
  "meaning": "verbs with a fixed preposition",
  "examplePattern": "Je pense à toi.",
  "commonError": "*penser sur* (DE)",
  "contrastNote": "vs jouer à/de: sport vs instrument",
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
  "unitId": "fr.gram.FF087",
  "kind": "grammar",
  "form": "Superlatives; meilleur vs mieux",
  "meaning": "superlatives; better (adj.) vs better (adv.)",
  "examplePattern": "C'est le plus grand, et il chante mieux.",
  "commonError": "meilleur/mieux (both)",
  "contrastNote": "vs meilleur/mieux: adjective vs adverb",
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
  "unitId": "fr.gram.FF023",
  "kind": "grammar",
  "form": "Futur simple: regular and être/avoir/aller/faire",
  "meaning": "simple future tense",
  "examplePattern": "Je ferai, il sera",
  "commonError": "present for future (both)",
  "contrastNote": "vs futur proche: more distant or formal",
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
  "unitId": "fr.gram.FF033",
  "kind": "grammar",
  "form": "Imperative with pronouns (donne-le-moi, vas-y)",
  "meaning": "imperative with object pronouns",
  "examplePattern": "Donne-le-moi !",
  "commonError": "*me le donne !* (both)",
  "contrastNote": "vs negative imperative: pronouns go back before the verb",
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
  "unitId": "fr.gram.FF060",
  "kind": "grammar",
  "form": "être en train de, commencer à, finir de",
  "meaning": "in the middle of, start to, finish (doing)",
  "examplePattern": "Il est en train de manger.",
  "commonError": "*commencer manger* (EN)",
  "contrastNote": "vs simple present: en train de stresses progress",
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
  "unitId": "fr.gram.FF092",
  "kind": "grammar",
  "form": "Inversion in fixed question chunks (Parlez-vous…? Quel âge as-tu ?)",
  "meaning": "inversion in fixed question chunks",
  "examplePattern": "Avez-vous une réservation ?",
  "commonError": "no hyphen (both)",
  "contrastNote": "vs est-ce que: neutral question",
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
  "unitId": "fr.gram.FF034",
  "kind": "grammar",
  "form": "Pronouns with negation and PC",
  "meaning": "pronouns with negation and passé composé",
  "examplePattern": "Je ne l'ai pas vu.",
  "commonError": "*j'ai le vu* (EN)",
  "contrastNote": "vs simple tenses: pronoun before the auxiliary",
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
  "unitId": "fr.gram.FF038",
  "kind": "grammar",
  "form": "être + participle as a state (la porte est fermée)",
  "meaning": "state expressed with être + participle",
  "examplePattern": "Le magasin est ouvert.",
  "commonError": "agreement missing (EN)",
  "contrastNote": "vs passive: state, not action",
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
  "unitId": "fr.gram.FF040",
  "kind": "grammar",
  "form": "Default: no agreement with avoir (j'ai mangé); preview of preceding-COD agreement",
  "meaning": "no agreement with avoir by default",
  "examplePattern": "Elle a mangé; la pomme qu'elle a mangée",
  "commonError": "over- or no agreement (both)",
  "contrastNote": "vs être: agreement only with a preceding direct object",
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
  "unitId": "fr.gram.FF051",
  "kind": "grammar",
  "form": "demander si; indirect question without inversion",
  "meaning": "report yes/no questions (demander si)",
  "examplePattern": "Il demande si tu viens.",
  "commonError": "*il demande est-ce que* (EN, DE)",
  "contrastNote": "vs direct question: no inversion in indirect questions",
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
  "unitId": "fr.gram.FF027",
  "kind": "grammar",
  "form": "si + présent → futur proche/impératif",
  "meaning": "real conditions with si + present",
  "examplePattern": "Si tu veux, on y va.",
  "commonError": "*si tu viendras* (both)",
  "contrastNote": "vs quand: si = if, quand = when",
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
