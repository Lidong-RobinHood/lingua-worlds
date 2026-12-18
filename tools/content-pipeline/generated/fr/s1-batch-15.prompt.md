<!-- contexts@1 -->
SYSTEM
You write example sentences for a language-learning app. Target language: French (fr-FR), variety metropolitan France.
Rules:
- For EACH unit below write exactly 6 different sentences that use the target unit naturally. Never explain the grammar inside the sentence.
- Vary situation, speaker, medium and register as listed for the unit. Register ranks: formal, neutral, casual. No slang, never vulgar.
- Use only vocabulary at or below the learner's level except the target. Allowed vocabulary sample (provisional, before frequency ranks exist): fournisseur, échéance, cadre, sous-traitant, hygiène, date de péremption, croissance, s'agir de, accroître, cependant, éventuellement, critère, fiabilité, assister, devis, approvisionnement, encadrer, prestataire, audit, thé vert, taux, s'apercevoir, s'appuyer sur, pourtant, effectivement, hypothèse, pertinence, chance, livraison, s'approvisionner, entreprise, emploi, poste, salarié, employeur, patron, collègue, réunion, rendez-vous, bureau, dossier, tâche, projet, objectif, délai, retard, stage, formation, compétence, expérience, candidature, embaucher, licencier, démissionner, salaire, congé, contrat, syndicat, grève, chômage, carrière, responsable, direction, service, client, partenaire, concurrent, marché, produit, vente, achat, commande, commander, livrer, facture, payer, paiement, prix, tarif, remise, réduction, budget, coût, frais, dépense, bénéfice, chiffre d'affaires, stock, rupture de stock, entrepôt, stockage, expédition, expédier, colis, envoi, transporteur, transport, fret, palette, conteneur, douane, dédouanement, emballage, étiquette, quantité, lot, échantillon, traçabilité, délai de livraison, prévision, planification, production, fabrication, usine, chaîne d'approvisionnement, matière première, contrôle qualité, cahier des charges, norme, conformité, réclamation, défaut, retour, remboursement, garantie, négociation, négocier, conditions générales, relance, appel d'offres, cahier, économie, crise, inflation, taux d'intérêt, intérêt, prêt, emprunt, dette, crédit, investissement, investir, banque, compte, épargne, impôt, taxe, revenu, pouvoir d'achat, consommation, consommateur, concurrence, monnaie, bourse, action, actionnaire, filiale, siège social, chiffre, hausse, baisse, augmenter, diminuer, baisser, s'élever à, atteindre, dépasser, rentable, rentabilité, marge, perte, gestion, gérer, stratégie, secteur, industrie, commerce, exportation, importation, mondialisation, délocalisation, PME, start-up, hiérarchie, supérieur, subordonné, déléguer, mener, piloter, mettre en œuvre, mise en place, suivi, bilan, rapport, compte rendu, ordre du jour, échéancier, étape, priorité, enjeu, défi, atout, faiblesse, efficace, efficacité, rendement, productivité, télétravail, heures supplémentaires, arrêt maladie, retraite, recrutement, entretien d'embauche, CV, lettre de motivation, compétitif, innovation, lancer, lancement, clientèle, fidéliser, image de marque, publicité, salon, conjoncture, récession, reprise, pénurie, excédent, déficit, endettement, faillite, fusion, rachat, subvention, fiscalité, rémunération, précarité, inégalité, délocaliser, externaliser, prestation, cotisation, plafond, seuil, écart, tendance, fluctuation, stagner, chuter, grimper, s'effondrer, redresser, relancer, miser sur, parier, rentabiliser, optimiser, anticiper, prévoir, société, citoyen, gouvernement, ministre, député, élection, voter, loi, droit, devoir, politique, débat, manifestation, manifester, réforme, mesure, décision, pouvoir, État, région, commune, maire, population, immigration, intégration, égalité, liberté, solidarité, pauvreté, chômeur, logement, loyer, quartier, banlieue, sécurité, violence, délinquance, justice, tribunal, procès.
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
  "unitId": "fr.gram.CN12",
  "kind": "grammar",
  "form": "Exemplification and reformulation (par exemple, notamment, c'est-à-dire, en d'autres termes, autrement dit)",
  "meaning": "give examples and reformulate",
  "examplePattern": "Il voyage beaucoup, notamment en Asie, autrement dit il est rarement là.",
  "commonError": "[EN] uses par exemple for 'especially' (notamment)",
  "contrastNote": "vs par exemple: notamment = in particular",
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
  "unitId": "fr.gram.DR08",
  "kind": "grammar",
  "form": "Summarising speech in writing (selon X, d'après, comme l'indique, X soutient que)",
  "meaning": "summarise others' speech in writing",
  "examplePattern": "Selon l'auteur, la crise aurait pu être évitée.",
  "commonError": "[EN] uses selon moi and selon X interchangeably with je pense",
  "contrastNote": "vs DR05: summary vs stance",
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
  "unitId": "fr.gram.MD05",
  "kind": "grammar",
  "form": "Expressing quantity precisely (une dizaine, des milliers, environ, à peu près)",
  "meaning": "express quantities precisely",
  "examplePattern": "Une dizaine de personnes sont venues.",
  "commonError": "[EN] uses environ dix for a dizaine in formal writing, or *des milles",
  "contrastNote": "vs exact numbers",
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
  "unitId": "fr.gram.MD06",
  "kind": "grammar",
  "form": "Time expressions in discourse (il y a longtemps, jadis, naguère, désormais)",
  "meaning": "time expressions in discourse",
  "examplePattern": "Désormais, nous livrerons le lundi.",
  "commonError": "[EN] confuses désormais with déjà",
  "contrastNote": "vs maintenant: désormais = from now on",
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
  "unitId": "fr.gram.MR04",
  "kind": "grammar",
  "form": "Prepositional cleft (c'est de X que / c'est à X que)",
  "meaning": "prepositional cleft",
  "examplePattern": "C'est de ça que je parle.",
  "commonError": "[all] doubles the preposition (*c'est de ça dont je parle → c'est de ça que je parle / c'est ça dont je parle)",
  "contrastNote": "vs MR01: preposition moves with the focus",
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
  "unitId": "fr.gram.MR06",
  "kind": "grammar",
  "form": "Emphasis with adverbs and intensifiers (justement, précisément, bel et bien, tout de même)",
  "meaning": "emphasis with adverbs",
  "examplePattern": "Il l'a bel et bien dit.",
  "commonError": "direct translation of \"indeed\" (EN)",
  "contrastNote": "vs très/vraiment: register-specific intensifiers",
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
  "unitId": "fr.gram.NG05",
  "kind": "grammar",
  "form": "ne explétif (avant que, à moins que, craindre que)",
  "meaning": "expletive ne (not a negation)",
  "examplePattern": "Je crains qu'il ne vienne.",
  "commonError": "[all] reads it as negative meaning",
  "contrastNote": "vs real negation: ne alone without pas",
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
  "unitId": "fr.gram.NM04",
  "kind": "grammar",
  "form": "Prefix families (dé-, re-, in-/im-, mal-, sur-, sous-, co-)",
  "meaning": "prefix families",
  "examplePattern": "Nous avons surestimé les ventes et sous-estimé les coûts.",
  "commonError": "[EN] keeps in- before p / b / m and l / r (*inpossible → impossible, *inlégal → illégal)",
  "contrastNote": "vs EN prefixes: similar but spelling differs",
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
  "unitId": "fr.gram.OR06",
  "kind": "grammar",
  "form": "Apostrophe, hyphens, elision with h aspiré",
  "meaning": "apostrophe, hyphen, h aspiré",
  "examplePattern": "Le haricot est bon, mais l'heure tourne.",
  "commonError": "[all] elides or links before h aspiré (*l'haricot → le haricot; *les‿haricots without liaison)",
  "contrastNote": "vs elision rule: h muet elides, h aspiré does not",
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
  "unitId": "fr.gram.PP05",
  "kind": "grammar",
  "form": "Participles of verbs with a measure complement (coûter, peser, valoir, courir, vivre): no agreement",
  "meaning": "no agreement with measure complements",
  "examplePattern": "Les 20 euros que ce livre m'a coûté.",
  "commonError": "agreeing as a normal COD (both)",
  "contrastNote": "vs PP01: measure is not a direct object",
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
  "unitId": "fr.gram.PR17",
  "kind": "grammar",
  "form": "Pronoun anaphora in cohesion (cela, ce dernier, celui-ci, le premier)",
  "meaning": "pronouns that link sentences",
  "examplePattern": "Ce dernier a refusé.",
  "commonError": "[all] uses il ambiguously where ce dernier is needed",
  "contrastNote": "vs il/elle: ce dernier picks the last-named",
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
  "unitId": "fr.gram.PS05",
  "kind": "grammar",
  "form": "se voir + infinitive (administrative passive), se laisser + infinitive",
  "meaning": "administrative passive (se voir + infinitive)",
  "examplePattern": "Il s'est vu refuser l'accès.",
  "commonError": "misreading as reflexive \"saw himself\" (both)",
  "contrastNote": "vs PS03: se voir is formal and neutral",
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
  "unitId": "fr.gram.PT12",
  "kind": "grammar",
  "form": "Présent historique and \"nominal style\" in news headlines",
  "meaning": "headline present and nominal style",
  "examplePattern": "Le président annonce sa démission.",
  "commonError": "[EN/DE] translates headline present as real present time",
  "contrastNote": "vs narrative past: same events, journalistic register",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.PV07",
  "kind": "grammar",
  "form": "Preposition + infinitive vs noun (grâce à, faute de, à force de)",
  "meaning": "preposition + infinitive or noun",
  "examplePattern": "À force de répéter, il a appris.",
  "commonError": "confusion with \"à cause de\" (both)",
  "contrastNote": "vs grâce à: grâce à takes a noun",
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
  "unitId": "fr.gram.SX04",
  "kind": "grammar",
  "form": "Adverb placement and adverbials fronting",
  "meaning": "adverb placement and fronting",
  "examplePattern": "Hier soir, nous…",
  "commonError": "after verb (EN)",
  "contrastNote": "vs EN: adverb after the verb",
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
  "unitId": "fr.gram.AR10",
  "kind": "grammar",
  "form": "Determiner choice with demonstratives and deictic (ce … -ci/-là)",
  "meaning": "demonstratives with -ci/-là",
  "examplePattern": "Cette fois-là, j'ai compris.",
  "commonError": "[EN] uses là for 'there' only, missing the distancing sense",
  "contrastNote": "vs ce: -là marks distance in time",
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
  "unitId": "fr.gram.PR16",
  "kind": "grammar",
  "form": "Possessive pronouns and possession structures (le mien, à moi, de lui)",
  "meaning": "possessive pronouns and structures",
  "examplePattern": "C'est le sien, pas le mien.",
  "commonError": "[EN] chooses le sien by owner gender",
  "contrastNote": "vs possessive determiners: agree with the thing owned",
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
  "unitId": "fr.gram.PV09",
  "kind": "grammar",
  "form": "Verbs with de + noun (changer de, manquer de, se servir de, s'agir de)",
  "meaning": "verbs with de + noun",
  "examplePattern": "Il manque de temps. / Je change de train.",
  "commonError": "[EN] uses an article (*changer le train)",
  "contrastNote": "vs transitive: changer de + bare noun",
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
  "unitId": "fr.gram.RG10",
  "kind": "grammar",
  "form": "Familiar syntax (c'est … quoi ?; y a, t'as, chais pas)",
  "meaning": "familiar syntax in speech",
  "examplePattern": "T'as vu ça ?",
  "commonError": "[all] cannot decode t'as, y a, chais pas at natural speed",
  "contrastNote": "vs standard forms",
  "unitRegister": "casual",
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
  "unitId": "fr.gram.AJ08",
  "kind": "grammar",
  "form": "Adjective + de + infinitive / à + infinitive (facile à faire, difficile de faire)",
  "meaning": "adjective + à/de + infinitive",
  "examplePattern": "C'est facile à comprendre.",
  "commonError": "[all] uses de after a subject noun (*ce texte est facile de comprendre → facile à comprendre) and à in the impersonal frame (*il est facile à comprendre ce texte → il est facile de comprendre ce texte)",
  "contrastNote": "vs il est + adj + de: impersonal construction",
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
