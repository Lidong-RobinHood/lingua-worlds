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
  "unitId": "fr.gram.PT01",
  "kind": "grammar",
  "form": "Passé composé with être (DR MRS VANDERTRAMPP verbs and all pronominals)",
  "meaning": "past events with être as auxiliary",
  "examplePattern": "Elle est arrivée tôt. Ils se sont levés.",
  "commonError": "avoir for movement verbs (DE sein helps, EN does not): *Elle a arrivé* (EN); mixed pronominals (both)",
  "contrastNote": "vs avoir: only movement/state-change verbs and pronominals take être",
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
  "unitId": "fr.gram.PV01",
  "kind": "grammar",
  "form": "à/en/au/aux with countries, cities",
  "meaning": "prepositions with countries and cities",
  "examplePattern": "Je vais en Italie / au Canada / à Lyon",
  "commonError": "wrong gender of country (both)",
  "contrastNote": "vs FF077",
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
  "unitId": "fr.gram.CD01",
  "kind": "grammar",
  "form": "Conditionnel présent formation (future stem + imparfait ending)",
  "meaning": "form the present conditional",
  "examplePattern": "Je voudrais sortir, mais il pourrait pleuvoir.",
  "commonError": "mixing endings (both)",
  "contrastNote": "vs futur simple: same stem, imparfait endings",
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
  "unitId": "fr.gram.PT09",
  "kind": "grammar",
  "form": "Passé récent and futur proche vs simple tense",
  "meaning": "recent past and near future vs simple tenses",
  "examplePattern": "Je viens de finir / Je vais partir",
  "commonError": "overuse as a crutch, avoid simple future (both)",
  "contrastNote": "vs passé composé/futur simple: closeness to now",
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
  "unitId": "fr.gram.AR02",
  "kind": "grammar",
  "form": "de after quantity and negation",
  "meaning": "de after quantities and negation",
  "examplePattern": "Il y a beaucoup de monde mais pas de place.",
  "commonError": "*beaucoup des* (EN/DE)",
  "contrastNote": "vs bien des: exception",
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
  "unitId": "fr.gram.CN01",
  "kind": "grammar",
  "form": "Cause: parce que, puisque, car, comme (sentence start)",
  "meaning": "cause connectors",
  "examplePattern": "Comme il pleuvait, on est resté.",
  "commonError": "[EN/DE] puts comme after the main clause (*on est resté comme il pleuvait)",
  "contrastNote": "vs parce que: comme starts the sentence",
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
  "unitId": "fr.gram.SJ08",
  "kind": "grammar",
  "form": "Indicative-only conjunctions (parce que, puisque, pendant que, après que, alors que, tandis que)",
  "meaning": "conjunctions that take the indicative",
  "examplePattern": "Après qu'il est parti, nous avons fermé le bureau.",
  "commonError": "[all] uses subjunctive after après que by analogy with avant que",
  "contrastNote": "vs avant que (SJ07): before = subjunctive, after = indicative",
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
  "unitId": "fr.gram.DR01",
  "kind": "grammar",
  "form": "Reported statements: tense and person shifts (présent → imparfait, PC → PQP, futur → conditionnel)",
  "meaning": "report statements with tense shifts",
  "examplePattern": "Il a dit qu'il viendrait.",
  "commonError": "[EN/DE] keeps the future after a past reporting verb (*il a dit qu'il viendra)",
  "contrastNote": "vs FF050: present reporting verb, no shift",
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
  "unitId": "fr.gram.MR01",
  "kind": "grammar",
  "form": "c'est … qui / c'est … que",
  "meaning": "cleft sentences for focus",
  "examplePattern": "C'est lui qui a gagné. / C'est demain que je pars.",
  "commonError": "[EN] uses qui after a time focus (*c'est demain qui je pars)",
  "contrastNote": "vs MR02: cleft vs pseudo-cleft",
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
  "unitId": "fr.gram.PR09",
  "kind": "grammar",
  "form": "Stressed pronouns (moi, toi, lui, eux, soi) in all functions",
  "meaning": "stressed pronouns in all functions",
  "examplePattern": "C'est moi qui… / avec elle / lui, il…",
  "commonError": "\"ich bin es\" literal: *c'est je* (both)",
  "contrastNote": "vs subject pronouns: tonic for emphasis",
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
  "unitId": "fr.gram.NG02",
  "kind": "grammar",
  "form": "de after negation (pas de, jamais de), exceptions with être",
  "meaning": "de after negation; exceptions with être",
  "examplePattern": "Je n'ai pas de frère / Ce n'est pas un chien",
  "commonError": "*pas un frère* (both)",
  "contrastNote": "vs être: keeps un/une",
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
  "unitId": "fr.gram.OR01",
  "kind": "grammar",
  "form": "-é / -er / -ez / -ais / -ait (homophone verb endings)",
  "meaning": "homophone verb endings -é/-er/-ez/-ait",
  "examplePattern": "Il faut le faire / il l'a fait",
  "commonError": "*il faut le fait* (both)",
  "contrastNote": "vs replacement test: vendre/vendu",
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
  "unitId": "fr.gram.PP01",
  "kind": "grammar",
  "form": "Agreement with avoir when COD precedes (la lettre que j'ai écrite)",
  "meaning": "agreement with avoir when the object comes first",
  "examplePattern": "Les clés que j'ai perdues.",
  "commonError": "no agreement in speech and writing (both)",
  "contrastNote": "vs FF040: no agreement when the object follows",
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
  "unitId": "fr.gram.PT02",
  "kind": "grammar",
  "form": "Agreement of the participle with être",
  "meaning": "participle agrees with the subject after être",
  "examplePattern": "Elles sont parties / nous sommes sorties",
  "commonError": "forgetting -s/-e on the participle (both)",
  "contrastNote": "vs avoir (PP01): agreement only with a preceding direct object",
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
  "unitId": "fr.gram.PV02",
  "kind": "grammar",
  "form": "penser à / penser de; parler de / parler à",
  "meaning": "penser à vs penser de; parler de vs parler à",
  "examplePattern": "Qu'est-ce que tu penses de ce film ?",
  "commonError": "[DE] uses penser à for opinion",
  "contrastNote": "vs penser à: think about vs opinion",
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
  "unitId": "fr.gram.RL02",
  "kind": "grammar",
  "form": "dont (de + noun)",
  "meaning": "relative dont (of which / about which)",
  "examplePattern": "Le livre dont tu parles.",
  "commonError": "[EN/DE] uses que with parler de (*le livre que tu parles)",
  "contrastNote": "vs que: dont replaces de + noun",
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
  "unitId": "fr.gram.RG01",
  "kind": "grammar",
  "form": "ne-drop in speech",
  "meaning": "drop ne in speech",
  "examplePattern": "J'sais pas. / Il y a pas.",
  "commonError": "[all] drops ne in formal writing",
  "contrastNote": "vs ne … pas: written norm",
  "unitRegister": "casual",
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
  "unitId": "fr.gram.SX01",
  "kind": "grammar",
  "form": "Word order in subordinate clauses (no V2 shift, no V-final)",
  "meaning": "word order in subordinate clauses",
  "examplePattern": "Je sais qu'il est parti.",
  "commonError": "verb-final transfer (DE)",
  "contrastNote": "vs DE: no verb-final",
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
  "unitId": "fr.gram.AR03",
  "kind": "grammar",
  "form": "Article with abstract nouns and generalisation (J'aime la musique)",
  "meaning": "articles with abstract nouns",
  "examplePattern": "J'adore le café.",
  "commonError": "omission: *j'aime musique* (EN)",
  "contrastNote": "vs EN/DE no article",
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
  "unitId": "fr.gram.CD03",
  "kind": "grammar",
  "form": "Si + présent → futur / impératif (real condition)",
  "meaning": "real conditions: si + present → future",
  "examplePattern": "Si tu viens, je cuisinerai.",
  "commonError": "[all] puts future after si (*si tu viendras)",
  "contrastNote": "vs CD04: unreal present",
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
