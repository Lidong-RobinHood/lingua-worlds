<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: French (fr-FR), variety metropolitan France.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): fournisseur, échéance, cadre, date de péremption, croissance, s'agir de, accroître, cependant, éventuellement, critère, assister, devis, approvisionnement, encadrer, thé vert, taux, s'apercevoir, s'appuyer sur, pourtant, effectivement, hypothèse, chance, livraison, s'approvisionner, entreprise, emploi, poste, salarié, employeur, patron, collègue, réunion, rendez-vous, bureau, dossier, tâche, projet, objectif, délai, retard, stage, formation, compétence, expérience, candidature, embaucher, licencier, démissionner, salaire, congé, contrat, syndicat, grève, chômage, carrière, responsable, direction, service, client, partenaire, concurrent, marché, produit, vente, achat, commande, commander, livrer, facture, payer, paiement, prix, tarif, remise, réduction, budget, coût, frais, dépense, bénéfice, chiffre d'affaires, stock, rupture de stock, entrepôt, stockage, expédition, expédier, colis, envoi, transporteur, transport, fret, palette, conteneur, douane, dédouanement, emballage, étiquette, quantité, lot, échantillon, traçabilité, délai de livraison, prévision, planification, production, fabrication, usine, chaîne d'approvisionnement, matière première, contrôle qualité, cahier des charges, norme, conformité, réclamation, défaut, retour, remboursement, garantie, négociation, négocier, conditions générales, relance, appel d'offres, cahier, économie, crise, inflation, taux d'intérêt, intérêt, prêt, emprunt, dette, crédit, investissement, investir, banque, compte, épargne, impôt, taxe, revenu, pouvoir d'achat, consommation, consommateur, concurrence, monnaie, bourse, action, actionnaire, filiale, siège social, chiffre, hausse, baisse, augmenter, diminuer, baisser, s'élever à, atteindre, dépasser, rentable, rentabilité, marge, perte, gestion, gérer, stratégie, secteur, industrie, commerce, exportation, importation, mondialisation, délocalisation, PME, start-up, hiérarchie, supérieur, subordonné, déléguer, mener, piloter, mettre en œuvre, mise en place, suivi, bilan, rapport, compte rendu, ordre du jour, échéancier, étape, priorité, enjeu, défi, atout, faiblesse, efficace, efficacité, rendement, productivité, télétravail, heures supplémentaires, arrêt maladie, retraite, recrutement, entretien d'embauche, CV, lettre de motivation, compétitif, innovation, lancer, lancement, clientèle, fidéliser, image de marque, publicité, salon, société, citoyen, gouvernement, ministre, député, élection, voter, loi, droit, devoir, politique, débat, manifestation, manifester, réforme, mesure, décision, pouvoir, État, région, commune, maire, population, immigration, intégration, égalité, liberté, solidarité, pauvreté, chômeur, logement, loyer, quartier, banlieue, sécurité, violence, délinquance, justice, tribunal, procès, avocat, juge, plainte, amende, interdire, autoriser, obligatoire, médias, presse, journal, journaliste, article, émission, chaîne, actualité, information, réseaux sociaux, publier, diffuser, annoncer, déclarer, affirmer, rumeur, source, enquête, sondage, opinion, point de vue, censure, liberté d'expression, désinformation, abonnement, abonné, environnement, climat, réchauffement climatique, pollution, polluer, déchet, tri, recycler, gaspillage.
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
  "unitId": "fr.gram.RG06",
  "kind": "grammar",
  "form": "Formal vs informal vocabulary and syntax pairs (voiture/bagnole; enfants/gamins)",
  "meaning": "formal vs informal word pairs",
  "examplePattern": "Il a une bagnole.",
  "commonError": "[all] uses bagnole or gamin in formal contexts",
  "contrastNote": "vs neutral vocabulary",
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
  "unitId": "fr.gram.RG07",
  "kind": "grammar",
  "form": "Formal letter formulae (Madame, Monsieur; Je vous prie d'agréer…)",
  "meaning": "formal letter formulae",
  "examplePattern": "Je vous prie d'agréer…",
  "commonError": "[EN/DE] uses Cher Monsieur to strangers or ends with Cordialement in a formal letter",
  "contrastNote": "vs email formulae (FF065)",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.RL05",
  "kind": "grammar",
  "form": "ce qui / ce que / ce dont / ce à quoi",
  "meaning": "what (ce qui, ce que, ce dont)",
  "examplePattern": "Ce que tu dis est vrai. / Ce dont j'ai besoin…",
  "commonError": "[EN] uses quoi or que alone (*que tu dis est vrai)",
  "contrastNote": "vs qui/que: ce + relative = 'what'",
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
  "unitId": "fr.gram.SJ06",
  "kind": "grammar",
  "form": "Opinion verbs: affirmative → indicatif, negative/question → subjonctif (penser, croire, trouver)",
  "meaning": "opinion verbs: mood depends on polarity",
  "examplePattern": "Je pense qu'il viendra / Je ne pense pas qu'il vienne",
  "commonError": "[DE] uses the subjunctive after affirmative croire (Konjunktiv I transfer)",
  "contrastNote": "vs SJ05: affirmative opinion = indicative",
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
  "unitId": "fr.gram.SX02",
  "kind": "grammar",
  "form": "Impersonal il (il faut, il y a, il est difficile de)",
  "meaning": "impersonal il constructions",
  "examplePattern": "Il est important de …",
  "commonError": "[EN] uses c'est + adj + de in writing",
  "contrastNote": "vs c'est: il est is more formal",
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
  "unitId": "fr.gram.AJ05",
  "kind": "grammar",
  "form": "Adverb formation and position (assez, bien, trop, déjà, toujours)",
  "meaning": "adverb formation and position",
  "examplePattern": "Il a déjà fini.",
  "commonError": "[EN] places adverbs before the auxiliary (*il déjà a fini)",
  "contrastNote": "vs EN: adverb between auxiliary and participle",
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
  "unitId": "fr.gram.AR06",
  "kind": "grammar",
  "form": "Indefinite adjectives (chaque, quelques, plusieurs, tout, même, autre)",
  "meaning": "indefinite adjectives",
  "examplePattern": "Nous avons la même idée et quelques autres projets.",
  "commonError": "[EN] uses chaque with plurals (*chaque jours)",
  "contrastNote": "vs tous les: chaque + singular",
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
  "unitId": "fr.gram.CD06",
  "kind": "grammar",
  "form": "Conditionnel passé alone (regret, reproach, reported anteriority)",
  "meaning": "past conditional alone (regret, reproach)",
  "examplePattern": "Tu aurais dû m'appeler.",
  "commonError": "[EN] says tu devrais m'avoir appelé (rare, unnatural) for 'you should have called me' (→ tu aurais dû m'appeler)",
  "contrastNote": "vs present conditional: tu devrais = you should (now)",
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
  "unitId": "fr.gram.CN06",
  "kind": "grammar",
  "form": "Concession: bien que, quoique, malgré, en dépit de, certes … mais, même si, il n'empêche que, toutefois",
  "meaning": "concession connectors",
  "examplePattern": "Certes, c'est cher, mais utile.",
  "commonError": "[all] uses malgré + clause (*malgré qu'il pleut)",
  "contrastNote": "vs bien que: + subjunctive; malgré + noun",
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
  "unitId": "fr.gram.DR04",
  "kind": "grammar",
  "form": "Reported commands and requests (dire de + inf, demander de, conseiller de)",
  "meaning": "report commands and requests",
  "examplePattern": "Il m'a dit de partir.",
  "commonError": "[EN] calques 'tell someone to' with a bare infinitive (*je lui ai dit venir → je lui ai dit de venir)",
  "contrastNote": "vs DR01: de + infinitive",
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
  "unitId": "fr.gram.GR03",
  "kind": "grammar",
  "form": "Gérondif with conditional or cause (en y réfléchissant)",
  "meaning": "gerund with conditional or causal sense",
  "examplePattern": "En le voyant, j'ai compris.",
  "commonError": "different subjects (both)",
  "contrastNote": "vs GR01: condition/cause rather than simultaneity",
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
  "unitId": "fr.gram.MR02",
  "kind": "grammar",
  "form": "ce qui / ce que … c'est (pseudo-cleft)",
  "meaning": "pseudo-cleft (what … is …)",
  "examplePattern": "Ce qui me gêne, c'est le bruit.",
  "commonError": "omitting \"c'est\" (both)",
  "contrastNote": "vs MR01: c'est … qui",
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
  "unitId": "fr.gram.MR03",
  "kind": "grammar",
  "form": "Dislocation (Moi, je…; Ce film, je l'ai adoré)",
  "meaning": "dislocation for topic",
  "examplePattern": "Ce film, je l'ai adoré.",
  "commonError": "missing resumptive pronoun in writing",
  "contrastNote": "vs neutral order: spoken emphasis",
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
  "unitId": "fr.gram.NG04",
  "kind": "grammar",
  "form": "Multiple negatives (je n'ai plus jamais rien dit)",
  "meaning": "several negative words together",
  "examplePattern": "Il ne dit jamais rien à personne.",
  "commonError": "[EN/DE] adds pas (*il ne dit pas jamais rien)",
  "contrastNote": "vs single negation: words combine without pas",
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
  "unitId": "fr.gram.NM02",
  "kind": "grammar",
  "form": "Adjective → noun (-té, -ité, -esse, -eur, -ie)",
  "meaning": "turn adjectives into nouns",
  "examplePattern": "La fragilité de l'emballage pose problème.",
  "commonError": "[EN] uses -ité everywhere (*la tristité for tristesse)",
  "contrastNote": "vs NM01: adjective bases",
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
  "unitId": "fr.gram.NM07",
  "kind": "grammar",
  "form": "Noun phrase with de + noun for modifiers",
  "meaning": "noun + de/à + noun modifiers",
  "examplePattern": "Il y a une salle de bains et des verres à vin.",
  "commonError": "[EN/DE] uses noun-noun compounds (*une vin verre)",
  "contrastNote": "vs à vs de: à = purpose, de = content",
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
  "unitId": "fr.gram.OR05",
  "kind": "grammar",
  "form": "Plurals/ feminine in -al/-eau/-x, -s and exceptions",
  "meaning": "plural and feminine spelling",
  "examplePattern": "On lit des journaux et on voit des chevaux.",
  "commonError": "*journals* (EN)",
  "contrastNote": "vs FF068",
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
  "unitId": "fr.gram.PV03",
  "kind": "grammar",
  "form": "Verbs + à vs de + infinitive",
  "meaning": "verbs + à or de + infinitive",
  "examplePattern": "J'ai arrêté de fumer et j'apprends à cuisiner.",
  "commonError": "wrong choice (both)",
  "contrastNote": "vs GR06",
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
  "unitId": "fr.gram.AR07",
  "kind": "grammar",
  "form": "Number, fractions, percentages, \"la plupart de\", \"la moitié de\"",
  "meaning": "fractions, percentages, la plupart, la moitié",
  "examplePattern": "La plupart des clients paient en ligne.",
  "commonError": "[all] singular verb after la plupart (*la plupart des gens pense)",
  "contrastNote": "vs la majorité de: verb agreement varies",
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
  "unitId": "fr.gram.AR08",
  "kind": "grammar",
  "form": "Possessive vs definite for body parts (Je me lave les mains)",
  "meaning": "definite article for body parts",
  "examplePattern": "Il a levé la main.",
  "commonError": "[EN] uses possessives for body parts (*je me lave mes mains → je me lave les mains)",
  "contrastNote": "vs possessive: no possessive with body parts",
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
