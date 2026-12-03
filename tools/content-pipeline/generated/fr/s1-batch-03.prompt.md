<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: French (fr-FR), variety metropolitan France.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): fournisseur, échéance, cadre, sous-traitant, hygiène, date de péremption, croissance, s'agir de, accroître, cependant, éventuellement, critère, fiabilité, assister, devis, approvisionnement, encadrer, prestataire, audit, thé vert, taux, s'apercevoir, s'appuyer sur, pourtant, effectivement, hypothèse, pertinence, chance, livraison, s'approvisionner, entreprise, emploi, poste, salarié, employeur, patron, collègue, réunion, rendez-vous, bureau, dossier, tâche, projet, objectif, délai, retard, stage, formation, compétence, expérience, candidature, embaucher, licencier, démissionner, salaire, congé, contrat, syndicat, grève, chômage, carrière, responsable, direction, service, client, partenaire, concurrent, marché, produit, vente, achat, commande, commander, livrer, facture, payer, paiement, prix, tarif, remise, réduction, budget, coût, frais, dépense, bénéfice, chiffre d'affaires, stock, rupture de stock, entrepôt, stockage, expédition, expédier, colis, envoi, transporteur, transport, fret, palette, conteneur, douane, dédouanement, emballage, étiquette, quantité, lot, échantillon, traçabilité, délai de livraison, prévision, planification, production, fabrication, usine, chaîne d'approvisionnement, matière première, contrôle qualité, cahier des charges, norme, conformité, réclamation, défaut, retour, remboursement, garantie, négociation, négocier, conditions générales, relance, appel d'offres, cahier, économie, crise, inflation, taux d'intérêt, intérêt, prêt, emprunt, dette, crédit, investissement, investir, banque, compte, épargne, impôt, taxe, revenu, pouvoir d'achat, consommation, consommateur, concurrence, monnaie, bourse, action, actionnaire, filiale, siège social, chiffre, hausse, baisse, augmenter, diminuer, baisser, s'élever à, atteindre, dépasser, rentable, rentabilité, marge, perte, gestion, gérer, stratégie, secteur, industrie, commerce, exportation, importation, mondialisation, délocalisation, PME, start-up, hiérarchie, supérieur, subordonné, déléguer, mener, piloter, mettre en œuvre, mise en place, suivi, bilan, rapport, compte rendu, ordre du jour, échéancier, étape, priorité, enjeu, défi, atout, faiblesse, efficace, efficacité, rendement, productivité, télétravail, heures supplémentaires, arrêt maladie, retraite, recrutement, entretien d'embauche, CV, lettre de motivation, compétitif, innovation, lancer, lancement, clientèle, fidéliser, image de marque, publicité, salon, société, citoyen, gouvernement, ministre, député, élection, voter, loi, droit, devoir, politique, débat, manifestation, manifester, réforme, mesure, décision, pouvoir, État, région, commune, maire, population, immigration, intégration, égalité, liberté, solidarité, pauvreté, chômeur, logement, loyer, quartier, banlieue, sécurité, violence, délinquance, justice, tribunal, procès, avocat, juge, plainte, amende, interdire, autoriser, obligatoire, médias, presse, journal, journaliste, article, émission, chaîne, actualité, information, réseaux sociaux, publier, diffuser, annoncer, déclarer, affirmer, rumeur, source, enquête, sondage, opinion, point de vue, censure, liberté d'expression, désinformation, abonnement, abonné, environnement, climat, réchauffement climatique.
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
  "unitId": "fr.gram.GR05",
  "kind": "grammar",
  "form": "avant de / sans / pour / afin de + infinitive",
  "meaning": "before / without / for / in order to + infinitive",
  "examplePattern": "Sans le savoir, …",
  "commonError": "gérondif instead of infinitive after prepositions (EN)",
  "contrastNote": "vs subjunctive conjunctions (SJ09)",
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
  "unitId": "fr.gram.OR02",
  "kind": "grammar",
  "form": "Homophones: a/à, ou/où, ce/se, ces/ses/c'est/s'est, on/ont, son/sont, quel/qu'elle",
  "meaning": "grammatical homophones",
  "examplePattern": "Ses amis se sont trompés de jour.",
  "commonError": "[all] confuses ces/ses/c'est/s'est in writing",
  "contrastNote": "vs FF098: extended set",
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
  "unitId": "fr.gram.PP02",
  "kind": "grammar",
  "form": "Pronominal verbs: agreement with preceding reflexive COD, none when COI or COD follows",
  "meaning": "agreement of pronominal verbs",
  "examplePattern": "Elle s'est lavée / Elle s'est lavé les mains",
  "commonError": "agreement everywhere or nowhere (both)",
  "contrastNote": "vs PP01: depends on whether se is the direct object",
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
  "unitId": "fr.gram.PT04",
  "kind": "grammar",
  "form": "PC vs imparfait in a narrative (event vs background, interrupted action)",
  "meaning": "event vs background in narrative",
  "examplePattern": "Je dormais quand il a sonné.",
  "commonError": "German Perfekt in speech maps everything to PC (DE); EN simple past ignores aspect (EN)",
  "contrastNote": "vs PT03: the contrast decides which tense each clause takes",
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
  "unitId": "fr.gram.AJ02",
  "kind": "grammar",
  "form": "Placement of adjectives and meaning change (grand homme/homme grand, ancien, propre, cher)",
  "meaning": "adjective position changes meaning",
  "examplePattern": "Mon ancien collègue travaille dans un bâtiment ancien.",
  "commonError": "EN pre-noun order: *rouge voiture* (EN)",
  "contrastNote": "vs FF084",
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
  "unitId": "fr.gram.CD02",
  "kind": "grammar",
  "form": "Politeness conditionnel (je voudrais, pourriez-vous, j'aimerais bien)",
  "meaning": "polite requests with the conditional",
  "examplePattern": "Pourriez-vous m'indiquer…",
  "commonError": "present tense requests in formal mail (both)",
  "contrastNote": "vs present: pouvez-vous is more direct",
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
  "unitId": "fr.gram.CD04",
  "kind": "grammar",
  "form": "Si + imparfait → conditionnel présent (unreal present)",
  "meaning": "unreal present: si + imparfait → conditional",
  "examplePattern": "Si j'avais le temps, je voyagerais.",
  "commonError": "[EN/DE] puts the conditional after si (*si j'aurais)",
  "contrastNote": "vs CD03: real vs hypothetical",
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
  "unitId": "fr.gram.GR01",
  "kind": "grammar",
  "form": "Gérondif (en + -ant) for simultaneity, manner, means",
  "meaning": "gerund for simultaneity, manner, means",
  "examplePattern": "Il travaille en écoutant de la musique.",
  "commonError": "[all] uses a different subject (*en sortant, la pluie a commencé)",
  "contrastNote": "vs participe présent: gérondif refers to the subject",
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
  "unitId": "fr.gram.MD02",
  "kind": "grammar",
  "form": "falloir / il vaut mieux / avoir besoin de",
  "meaning": "necessity and advice",
  "examplePattern": "Il vaut mieux partir.",
  "commonError": "*il a besoin à* (both)",
  "contrastNote": "vs devoir: personal obligation",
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
  "unitId": "fr.gram.PS01",
  "kind": "grammar",
  "form": "Passive with être + participle and par/de",
  "meaning": "passive with être + participle",
  "examplePattern": "Le texte a été écrit par lui.",
  "commonError": "[DE] uses devenir for werden (*le texte est devenu écrit)",
  "contrastNote": "vs on-active: French prefers active with on",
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
  "unitId": "fr.lexeme.fournisseur",
  "kind": "lexeme",
  "lemma": "fournisseur",
  "reading": null,
  "pos": "nm",
  "meaning": "supplier",
  "unitRegister": "neutral",
  "domain": "work and business",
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
  "unitId": "fr.lexeme.échéance",
  "kind": "lexeme",
  "lemma": "échéance",
  "reading": null,
  "pos": "nf",
  "meaning": "due date, deadline",
  "unitRegister": "neutral",
  "domain": "procurement and logistics",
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
  "unitId": "fr.lexeme.cadre",
  "kind": "lexeme",
  "lemma": "cadre",
  "reading": null,
  "pos": "nm",
  "meaning": "executive; framework",
  "unitRegister": "neutral",
  "domain": "work and business (advanced)",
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
  "unitId": "fr.lexeme.sous-traitant",
  "kind": "lexeme",
  "lemma": "sous-traitant",
  "reading": null,
  "pos": "nm",
  "meaning": "subcontractor",
  "unitRegister": "neutral",
  "domain": "economy and business (B2)",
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
  "unitId": "fr.lexeme.hygiène",
  "kind": "lexeme",
  "lemma": "hygiène",
  "reading": null,
  "pos": "nf",
  "meaning": "hygiene",
  "unitRegister": "neutral",
  "domain": "industry, quality and food sector",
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
  "unitId": "fr.lexeme.date de péremption",
  "kind": "lexeme",
  "lemma": "date de péremption",
  "reading": null,
  "pos": "nf",
  "meaning": "expiry date",
  "unitRegister": "neutral",
  "domain": "food and eating",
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
  "unitId": "fr.lexeme.croissance",
  "kind": "lexeme",
  "lemma": "croissance",
  "reading": null,
  "pos": "nf",
  "meaning": "growth",
  "unitRegister": "neutral",
  "domain": "economy and finance",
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
  "unitId": "fr.lexeme.s'agir de",
  "kind": "lexeme",
  "lemma": "s'agir de",
  "reading": null,
  "pos": "v",
  "meaning": "to be about",
  "unitRegister": "neutral",
  "domain": "B1+ verbs",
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
  "unitId": "fr.lexeme.accroître",
  "kind": "lexeme",
  "lemma": "accroître",
  "reading": null,
  "pos": "v",
  "meaning": "to increase",
  "unitRegister": "neutral",
  "domain": "B2 verbs",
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
  "unitId": "fr.lexeme.cependant",
  "kind": "lexeme",
  "lemma": "cependant",
  "reading": null,
  "pos": "adv",
  "meaning": "however",
  "unitRegister": "neutral",
  "domain": "connectors and discourse markers (W10 §3.7)",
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
