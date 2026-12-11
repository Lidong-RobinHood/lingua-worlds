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
  "unitId": "fr.gram.FF020",
  "kind": "grammar",
  "form": "First contrast PC vs imparfait",
  "meaning": "choose between event and background in the past",
  "examplePattern": "Il pleuvait quand je suis sorti.",
  "commonError": "one tense for all (both)",
  "contrastNote": "vs DE/EN: German Präteritum/Perfekt do not map onto this split",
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
  "unitId": "fr.gram.FF043",
  "kind": "grammar",
  "form": "Prefix re-/dé-/in- and word families",
  "meaning": "word families with re-/dé-/in-",
  "examplePattern": "Il faut refaire ce travail et défaire les erreurs.",
  "commonError": "[EN] writes ré- where re- is needed and vice versa (*rémanger → remanger, *refléchir → réfléchir)",
  "contrastNote": "vs English re-: not every verb takes re-",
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
  "unitId": "fr.gram.PT06",
  "kind": "grammar",
  "form": "Plus-que-parfait (formation, anteriority, in reported speech and si-clauses)",
  "meaning": "the past before the past",
  "examplePattern": "Il avait déjà fermé quand je suis arrivé.",
  "commonError": "[EN] uses passé composé for the earlier action (*il a déjà fermé quand je suis arrivé)",
  "contrastNote": "vs passé composé: anteriority must be marked",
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
  "unitId": "fr.gram.AJ03",
  "kind": "grammar",
  "form": "Comparatives and superlatives (plus/moins/aussi … que, le plus + adj, meilleur vs mieux)",
  "meaning": "comparatives and superlatives",
  "examplePattern": "Il est meilleur / il chante mieux",
  "commonError": "*plus bon* (both)",
  "contrastNote": "vs FF087",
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
  "unitId": "fr.gram.DR02",
  "kind": "grammar",
  "form": "Time and place shifts (demain → le lendemain, ici → là)",
  "meaning": "shift time and place words in reported speech",
  "examplePattern": "Il a dit que ce serait le lendemain.",
  "commonError": "no deictic shift (both)",
  "contrastNote": "vs direct speech: demain → le lendemain",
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
  "unitId": "fr.gram.PT08",
  "kind": "grammar",
  "form": "depuis / il y a / ça fait … que / pendant / en / dans (duration vs point)",
  "meaning": "express duration and points in time",
  "examplePattern": "J'apprends le français depuis 3 ans.",
  "commonError": "[EN/DE] uses passé composé with depuis for ongoing actions (*j'ai appris depuis 3 ans)",
  "contrastNote": "vs pendant: depuis + present = still going",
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
  "unitId": "fr.gram.RG02",
  "kind": "grammar",
  "form": "on = nous in speech",
  "meaning": "on instead of nous in speech",
  "examplePattern": "On va au cinéma.",
  "commonError": "on + nous-agreement mix (both)",
  "contrastNote": "vs nous: formal writing",
  "unitRegister": "casual",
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
  "unitId": "fr.gram.AR04",
  "kind": "grammar",
  "form": "Article absence (en France, avoir faim, par jour)",
  "meaning": "no article in fixed expressions",
  "examplePattern": "J'ai peur l'été, en avion, deux fois par jour.",
  "commonError": "adding article (both)",
  "contrastNote": "vs AR03: fixed phrases drop the article",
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
  "unitId": "fr.gram.OR03",
  "kind": "grammar",
  "form": "Accents (é/è/ê, à/â, ô, ï) and cédille",
  "meaning": "accents and cedilla in writing",
  "examplePattern": "Le garçon français est à l'école.",
  "commonError": "missing graves (EN/DE)",
  "contrastNote": "vs FF094",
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
  "unitId": "fr.gram.PT05",
  "kind": "grammar",
  "form": "Verbs that change meaning in PC vs imparfait",
  "meaning": "verbs whose meaning shifts between PC and imparfait",
  "examplePattern": "J'ai su la nouvelle hier ; avant, je ne savais rien.",
  "commonError": "translating by Präteritum or \"knew\" (both)",
  "contrastNote": "vs PT04: savoir, pouvoir, vouloir, connaître change meaning",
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
  "unitId": "fr.gram.PT13",
  "kind": "grammar",
  "form": "Temporal subordinators with tense choice (quand, lorsque, dès que, après que, pendant que, tandis que)",
  "meaning": "tense choice after time conjunctions",
  "examplePattern": "Quand tu arriveras, appelle-moi.",
  "commonError": "[EN/DE] uses the present after quand for future (*quand tu arrives demain)",
  "contrastNote": "vs si: quand + future, si + present",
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
  "unitId": "fr.gram.RG03",
  "kind": "grammar",
  "form": "Questions: intonation / est-ce que / inversion",
  "meaning": "three question forms by register",
  "examplePattern": "Tu viens ? / Est-ce que tu viens ? / Viens-tu ?",
  "commonError": "wrong order with inversion *est-ce que viens-tu* (both)",
  "contrastNote": "vs FF090: register meaning of each form",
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
  "unitId": "fr.gram.PR14",
  "kind": "grammar",
  "form": "Reflexive vs reciprocal (se voir, s'aimer, se téléphoner)",
  "meaning": "reflexive vs reciprocal verbs",
  "examplePattern": "Ils se parlent.",
  "commonError": "no pronoun in reciprocals (EN)",
  "contrastNote": "vs reflexive: same form, 'each other' meaning",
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
  "unitId": "fr.gram.AR05",
  "kind": "grammar",
  "form": "Nationality / profession without article; with c'est",
  "meaning": "profession and nationality with or without article",
  "examplePattern": "Il est médecin / C'est un médecin.",
  "commonError": "c'est/il est (both)",
  "contrastNote": "vs c'est un: c'est needs the article",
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
  "unitId": "fr.gram.CD05",
  "kind": "grammar",
  "form": "Si + plus-que-parfait → conditionnel passé (regret, past counterfactual)",
  "meaning": "past counterfactual: si + pluperfect → past conditional",
  "examplePattern": "Si j'avais su, je serais venu.",
  "commonError": "wrong tense pairs (both)",
  "contrastNote": "vs CD04: present vs past unreality",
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
  "unitId": "fr.gram.CN02",
  "kind": "grammar",
  "form": "Cause: grâce à, à cause de, en raison de, du fait que, étant donné que, sous prétexte que",
  "meaning": "cause with nouns and phrases",
  "examplePattern": "Grâce à vous, j'ai réussi.",
  "commonError": "[EN] uses grâce à for negative causes",
  "contrastNote": "vs à cause de: grâce à = positive, à cause de = negative",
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
  "unitId": "fr.gram.DR03",
  "kind": "grammar",
  "form": "Reported questions (si, ce que, ce qui) and no inversion",
  "meaning": "report questions",
  "examplePattern": "Il a demandé si tu venais. / ce que je voulais",
  "commonError": "[all] keeps inversion or qu'est-ce que (*il demande qu'est-ce que tu veux)",
  "contrastNote": "vs direct question: ce que/ce qui, no inversion",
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
  "unitId": "fr.gram.NG03",
  "kind": "grammar",
  "form": "ne … que, ne … guère, ne … point, ne … ni … ni",
  "meaning": "only, hardly, not at all, neither … nor",
  "examplePattern": "Il ne boit que de l'eau.",
  "commonError": "[all] treats ne … que as negative (*il ne boit que pas)",
  "contrastNote": "vs seulement: ne…que is restrictive, not negative",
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
  "unitId": "fr.gram.NM01",
  "kind": "grammar",
  "form": "Verb → noun suffixes (-tion, -ment, -age, -ure, -ance/-ence, -eur)",
  "meaning": "turn verbs into nouns",
  "examplePattern": "La décision a retardé l'arrivée du colis.",
  "commonError": "[EN] picks the wrong suffix (*la décidation, *l'arrivement)",
  "contrastNote": "vs NM02: verb vs adjective bases",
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
  "unitId": "fr.gram.PS02",
  "kind": "grammar",
  "form": "Avoiding the passive: on, active inversion, pronominal passive",
  "meaning": "avoid the passive (on, se + verb)",
  "examplePattern": "Ça se dit. Les billets se vendent.",
  "commonError": "literal passive for \"is spoken\" (both)",
  "contrastNote": "vs PS01: pronominal passive for general truths",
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
