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
  "unitId": "fr.gram.CD07",
  "kind": "grammar",
  "form": "Hypothesis connectors au cas où, à supposer que, en admettant que, sinon",
  "meaning": "hypothesis connectors",
  "examplePattern": "Au cas où il pleuvrait, prends un parapluie.",
  "commonError": "[all] uses indicative or subjunctive after au cas où",
  "contrastNote": "vs à supposer que: + subjunctive",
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
  "unitId": "fr.gram.CN04",
  "kind": "grammar",
  "form": "Consequence with subjonctif nuance (de façon à ce que, de manière que, trop … pour que)",
  "meaning": "consequence with a purpose nuance (subjunctive)",
  "examplePattern": "Il parle trop vite pour qu'on comprenne.",
  "commonError": "indicatif after pour que (both)",
  "contrastNote": "vs CN03: result vs intended effect",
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
  "unitId": "fr.gram.DR05",
  "kind": "grammar",
  "form": "Reporting verbs with nuance (affirmer, soutenir, prétendre, avouer, reconnaître, nier, soupçonner)",
  "meaning": "reporting verbs with nuance",
  "examplePattern": "Il prétend qu'il n'y était pas.",
  "commonError": "prétendre = pretend (EN)",
  "contrastNote": "vs dire: reporting verb shows stance",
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
  "unitId": "fr.gram.NG06",
  "kind": "grammar",
  "form": "Negation of infinitive (ne pas partir, ne rien faire)",
  "meaning": "negating an infinitive",
  "examplePattern": "Il m'a dit de ne pas partir.",
  "commonError": "*pas ne* (both)",
  "contrastNote": "vs conjugated verb: ne pas stay together before the infinitive",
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
  "unitId": "fr.gram.PR11",
  "kind": "grammar",
  "form": "Pronoun case in infinitive with auxiliaries (devoir, pouvoir) vs compound tenses",
  "meaning": "pronouns with modals and compound tenses",
  "examplePattern": "Je n'ai pas pu le faire.",
  "commonError": "[all] attaches the pronoun to the wrong verb in modern French (*je peux faire le → je peux le faire)",
  "contrastNote": "vs PR02: pronoun stays before the infinitive",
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
  "unitId": "fr.gram.PR12",
  "kind": "grammar",
  "form": "le neutral (referring to a clause, attribute)",
  "meaning": "neuter le for clauses and attributes",
  "examplePattern": "Je le sais. / Elle l'est.",
  "commonError": "[EN/DE] omits le (*je sais for 'I know it')",
  "contrastNote": "vs le as object: refers to a whole idea",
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
  "unitId": "fr.gram.PS04",
  "kind": "grammar",
  "form": "faire + infinitive, laisser + infinitive",
  "meaning": "have something done / let someone do",
  "examplePattern": "Je fais réparer ma voiture.",
  "commonError": "[EN/DE] uses avoir (*j'ai ma voiture réparée)",
  "contrastNote": "vs laisser: faire = cause, laisser = allow",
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
  "unitId": "fr.gram.PT14",
  "kind": "grammar",
  "form": "Aspectual periphrases (être en train de, venir de, finir par, se mettre à, ne pas arrêter de, continuer à/de)",
  "meaning": "aspect periphrases (start, finish, keep doing)",
  "examplePattern": "Il a fini par accepter.",
  "commonError": "[EN] uses finir de for 'end up' (*il a fini d'accepter)",
  "contrastNote": "vs finir de: finir par = end up, finir de = stop doing",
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
  "unitId": "fr.gram.PV05",
  "kind": "grammar",
  "form": "Transitive vs indirect differences with German/English (écouter, regarder, attendre, chercher no preposition; téléphoner à, plaire à)",
  "meaning": "transitive verbs that differ from EN/DE",
  "examplePattern": "J'écoute la radio.",
  "commonError": "[EN] *écouter à la radio, *chercher pour; [DE] *téléphoner quelqu'un",
  "contrastNote": "vs EN/DE: no preposition with écouter/regarder/attendre/chercher",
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
  "unitId": "fr.gram.PV06",
  "kind": "grammar",
  "form": "Prepositional locutions (à propos de, au sujet de, à l'égard de, en ce qui concerne, quant à)",
  "meaning": "prepositional locutions for topics",
  "examplePattern": "En ce qui concerne ce point…",
  "commonError": "*concernant* misuse (both)",
  "contrastNote": "vs sur: formal topic markers",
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
  "unitId": "fr.gram.RL06",
  "kind": "grammar",
  "form": "où / par où / d'où / la veille où (temporal relative)",
  "meaning": "relative où for place and time",
  "examplePattern": "Le jour où il est parti.",
  "commonError": "[EN] uses quand for 'the day when' (*le jour quand)",
  "contrastNote": "vs quand: après un nom de temps, où",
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
  "unitId": "fr.gram.SJ10",
  "kind": "grammar",
  "form": "Subjonctif passé (accompli, anteriority)",
  "meaning": "past subjunctive",
  "examplePattern": "Bien qu'il ait fini, … / Je suis content que tu sois venu.",
  "commonError": "[all] uses present subjunctive for completed actions",
  "contrastNote": "vs present subjunctive: anteriority",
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
  "unitId": "fr.gram.SJ11",
  "kind": "grammar",
  "form": "Impersonal expressions with subj vs indicatif (il semble que / il me semble que; il est probable que; il paraît que)",
  "meaning": "impersonal expressions: mood choice",
  "examplePattern": "Il me semble qu'il a raison.",
  "commonError": "[all] uses the subjunctive after il me semble que",
  "contrastNote": "vs il semble que: subjunctive more likely",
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
  "unitId": "fr.gram.SX03",
  "kind": "grammar",
  "form": "Complex sentences, parataxis vs hypotaxis in writing",
  "meaning": "complex sentences in writing",
  "examplePattern": "Bien qu'il soit tard, il continue à travailler.",
  "commonError": "[DE/EN] chains short main clauses where subordination is expected",
  "contrastNote": "vs parataxis",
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
  "unitId": "fr.gram.SX07",
  "kind": "grammar",
  "form": "Number and gender agreement chain in long noun phrases",
  "meaning": "agreement chains in long noun phrases",
  "examplePattern": "Les deux premières mesures prises …",
  "commonError": "missing plural agreement in long chains (both)",
  "contrastNote": "vs short NPs: each word agrees",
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
  "unitId": "fr.gram.CD10",
  "kind": "grammar",
  "form": "Conditionnel for advice, suggestion and speculation in discussion (on pourrait, il vaudrait mieux)",
  "meaning": "advice and speculation with the conditional",
  "examplePattern": "Il vaudrait mieux que tu attendes.",
  "commonError": "subjonctif omitted after vaudrait mieux que (both)",
  "contrastNote": "vs imperative: softer suggestion",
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
  "unitId": "fr.gram.GR07",
  "kind": "grammar",
  "form": "Infinitive after verbs of perception and causation",
  "meaning": "infinitive after perception and causation verbs",
  "examplePattern": "Je l'entends chanter.",
  "commonError": "[EN] uses -ing (*je l'entends chantant)",
  "contrastNote": "vs EN -ing: French infinitive",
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
  "unitId": "fr.gram.NG07",
  "kind": "grammar",
  "form": "Negation with personne/rien as subject (personne ne …, rien ne …)",
  "meaning": "nobody/nothing as subject",
  "examplePattern": "Personne ne le sait.",
  "commonError": "omitting ne (both)",
  "contrastNote": "vs object position: ne still required",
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
  "unitId": "fr.gram.PR08",
  "kind": "grammar",
  "form": "Pronouns with causatives and perception (faire, laisser, voir + inf)",
  "meaning": "pronouns with faire/laisser/perception + infinitive",
  "examplePattern": "Je le lui fais lire.",
  "commonError": "[all] places pronouns after faire (*je fais le lire)",
  "contrastNote": "vs PR02: pronouns attach to faire, not the infinitive",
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
  "unitId": "fr.gram.PR15",
  "kind": "grammar",
  "form": "Demonstratives (celui-ci, celui de, ceux qui, ce dont, cela/ça)",
  "meaning": "demonstrative pronouns",
  "examplePattern": "Celui que je préfère…",
  "commonError": "[EN] uses celui alone (*celui est bon)",
  "contrastNote": "vs ce/cet: determiner vs pronoun",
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
