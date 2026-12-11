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
  "unitId": "fr.gram.PT07",
  "kind": "grammar",
  "form": "Narrative tense mix (PC, imparfait, PQP, présent de narration) with time markers",
  "meaning": "mix tenses to tell a story with time markers",
  "examplePattern": "La veille, il avait plu ; soudain, le ciel s'est dégagé.",
  "commonError": "flat PC chain without background layer (both)",
  "contrastNote": "vs single-tense narration: markers like soudain trigger PC",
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
  "unitId": "fr.gram.RL03",
  "kind": "grammar",
  "form": "dont with possession and quantity (dont le père, dont trois)",
  "meaning": "dont with possession and quantity",
  "examplePattern": "Une amie dont le frère est médecin.",
  "commonError": "*dont son frère* (both)",
  "contrastNote": "vs RL02: dont + noun subject",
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
  "unitId": "fr.gram.SJ05",
  "kind": "grammar",
  "form": "Triggers of doubt and uncertainty (douter que, il se peut que, il est possible que)",
  "meaning": "subjunctive after doubt and possibility",
  "examplePattern": "Je doute qu'il vienne.",
  "commonError": "[all] uses the indicative after douter que",
  "contrastNote": "vs il est probable que: probable takes the indicative",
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
  "unitId": "fr.gram.AJ04",
  "kind": "grammar",
  "form": "Intensifiers, degree and \"de plus en plus\", \"plus … plus\"",
  "meaning": "intensifiers and proportion",
  "examplePattern": "Plus il parle, moins je comprends.",
  "commonError": "*le plus … le plus* (EN)",
  "contrastNote": "vs EN 'the more … the more'",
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
  "unitId": "fr.gram.CN03",
  "kind": "grammar",
  "form": "Consequence: donc, alors, par conséquent, c'est pourquoi, si bien que, de sorte que (+ indicatif), tellement … que",
  "meaning": "consequence connectors",
  "examplePattern": "Il était si fatigué qu'il est parti.",
  "commonError": "[all] uses de sorte que with the indicative for purpose (needs the subjunctive) or with the subjunctive for result (needs the indicative)",
  "contrastNote": "vs CN04: si bien que + indicative, de façon que (purpose) + subjunctive",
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
  "unitId": "fr.gram.CN05",
  "kind": "grammar",
  "form": "Opposition: mais, cependant, pourtant, en revanche, par contre (spoken), alors que, tandis que",
  "meaning": "opposition connectors",
  "examplePattern": "Il aime le sport, en revanche elle préfère lire.",
  "commonError": "[EN] uses par contre in formal writing",
  "contrastNote": "vs CN06: opposition vs concession",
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
  "unitId": "fr.gram.DR06",
  "kind": "grammar",
  "form": "Concordance des temps after past-tense main verb",
  "meaning": "sequence of tenses after a past main verb",
  "examplePattern": "Je savais qu'il avait raison.",
  "commonError": "[DE] keeps present after a past main verb (*je savais qu'il a raison)",
  "contrastNote": "vs DR01: applies to all subordinate clauses",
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
  "unitId": "fr.gram.FU02",
  "kind": "grammar",
  "form": "Futur antérieur",
  "meaning": "future perfect (will have done; conjecture)",
  "examplePattern": "Quand il aura fini, on mangera. / Il aura oublié. (conjecture)",
  "commonError": "[EN/DE] uses passé composé after quand for future completion (*quand il a fini, on mangera)",
  "contrastNote": "vs futur simple: completion before another future",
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
  "unitId": "fr.gram.FU03",
  "kind": "grammar",
  "form": "Future in subordinate clauses (quand, dès que, aussitôt que, une fois que)",
  "meaning": "future in time clauses",
  "examplePattern": "Dès qu'il sera là, je te le dirai.",
  "commonError": "[EN/DE] present after dès que for future (*dès qu'il est là)",
  "contrastNote": "vs si: no future after si",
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
  "unitId": "fr.gram.GR02",
  "kind": "grammar",
  "form": "Participe présent (adjectival vs verbal), same-subject rule",
  "meaning": "present participle vs verbal adjective",
  "examplePattern": "Les enfants jouant dans la rue…",
  "commonError": "agreeing verbal -ant (both)",
  "contrastNote": "vs gérondif: no en, written style",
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
  "unitId": "fr.gram.GR04",
  "kind": "grammar",
  "form": "après avoir / après être + participle",
  "meaning": "after having done",
  "examplePattern": "Après avoir mangé, il est sorti.",
  "commonError": "[EN] uses après + present infinitive (*après finir le travail, *après arriver → après avoir fini, après être arrivé); après manger / après boire are accepted fixed exceptions",
  "contrastNote": "vs avant de: + present infinitive",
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
  "unitId": "fr.gram.GR06",
  "kind": "grammar",
  "form": "Infinitive with verb + (de/à) classification",
  "meaning": "verbs that take à or de before an infinitive",
  "examplePattern": "J'ai commencé à lire et décidé de continuer.",
  "commonError": "wrong preposition (both)",
  "contrastNote": "vs no preposition: aimer, vouloir, pouvoir",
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
  "unitId": "fr.gram.MD03",
  "kind": "grammar",
  "form": "Verbs of opinion and communication with correct mood and construction",
  "meaning": "opinion verbs with correct mood",
  "examplePattern": "Je trouve que c'est utile.",
  "commonError": "mood after trouver (both)",
  "contrastNote": "vs SJ06",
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
  "unitId": "fr.gram.NM03",
  "kind": "grammar",
  "form": "Nominal style to compress clauses (en raison de, du fait de, suite à, lors de)",
  "meaning": "compress clauses with nominal phrases",
  "examplePattern": "Suite à son départ…",
  "commonError": "clause-heavy spoken style in writing (both)",
  "contrastNote": "vs clause: après qu'il est parti",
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
  "unitId": "fr.gram.OR04",
  "kind": "grammar",
  "form": "Silent letters, double consonants (appeler/appelle, jeter/jette)",
  "meaning": "silent letters and double consonants",
  "examplePattern": "J'appelle mon frère et il jette la balle.",
  "commonError": "*j'apelle* (both)",
  "contrastNote": "vs FF008",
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
  "unitId": "fr.gram.PP03",
  "kind": "grammar",
  "form": "Agreement with en (none) and with quantity expressions (invariable)",
  "meaning": "no agreement with en and quantities",
  "examplePattern": "Des pommes ? J'en ai mangé.",
  "commonError": "agreement with en (both)",
  "contrastNote": "vs PP01: en is not a preceding direct object",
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
  "unitId": "fr.gram.PR10",
  "kind": "grammar",
  "form": "Pronouns with prepositional verbs (penser à lui / y penser; parler de lui / en parler)",
  "meaning": "pronouns after prepositional verbs (person vs thing)",
  "examplePattern": "Je pense à elle (person) / j'y pense (thing)",
  "commonError": "[all] uses y/en for persons (*j'y pense for elle)",
  "contrastNote": "vs PR03/PR04: à lui (person) vs y (thing)",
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
  "unitId": "fr.gram.PS03",
  "kind": "grammar",
  "form": "se faire + infinitive (adversative/colloquial passive)",
  "meaning": "se faire + infinitive (something happens to you)",
  "examplePattern": "Il s'est fait voler son vélo.",
  "commonError": "[EN] uses être volé with a person (*il a été volé son vélo)",
  "contrastNote": "vs être + participle: se faire stresses the affected person",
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
  "unitId": "fr.gram.PV04",
  "kind": "grammar",
  "form": "Prepositions of time (dans, en, pendant, depuis, il y a, d'ici)",
  "meaning": "prepositions of time",
  "examplePattern": "Je pars dans deux jours ; j'ai écrit le rapport en deux jours.",
  "commonError": "[all] dans/en confusion: dans = after, en = takes",
  "contrastNote": "vs FF080",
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
  "unitId": "fr.gram.RG04",
  "kind": "grammar",
  "form": "Complex inversion (subject noun + pronoun)",
  "meaning": "complex inversion with a noun subject",
  "examplePattern": "Marie viendra-t-elle ?",
  "commonError": "[all] inverts the noun (*Viendra Marie ?)",
  "contrastNote": "vs simple inversion: noun + pronoun",
  "unitRegister": "formal",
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
