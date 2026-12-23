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
  "unitId": "fr.gram.SX05",
  "kind": "grammar",
  "form": "Apposition and parenthetical clauses",
  "meaning": "apposition and parentheticals",
  "examplePattern": "Paris, capitale de la France, attire des millions de visiteurs.",
  "commonError": "[EN/DE] forgets the commas around an apposition or uses a relative clause where French writing prefers the bare apposition (Paris, capitale de la France, …)",
  "contrastNote": "vs relative clause: shorter, no verb",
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
  "unitId": "fr.gram.DR09",
  "kind": "grammar",
  "form": "Quotation integration and attribution in compte rendu",
  "meaning": "integrate and attribute quotations",
  "examplePattern": "Il déclare : « … ».",
  "commonError": "punctuation « » and spacing (both)",
  "contrastNote": "vs DR08: quotation vs paraphrase",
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
  "unitId": "fr.gram.NM06",
  "kind": "grammar",
  "form": "Infinitive as noun, nominal groups in headlines",
  "meaning": "infinitive as noun and headline nominal groups",
  "examplePattern": "Le fait de partir tôt ne change rien.",
  "commonError": "[EN/DE] starts long written sentences with a bare infinitive where le fait de + infinitive is clearer (Partir tôt ne change rien is fine in short sentences)",
  "contrastNote": "vs gerund: French has no -ing noun",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.PS07",
  "kind": "grammar",
  "form": "Passive in formal reports, agent omission, participle phrases",
  "meaning": "passive in formal reports, no agent",
  "examplePattern": "Les mesures annoncées ont été saluées.",
  "commonError": "overuse of active \"on\" or agent by (both)",
  "contrastNote": "vs active spoken style",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.RL09",
  "kind": "grammar",
  "form": "Relative + preposition + quoi, chains of relatives",
  "meaning": "preposition + quoi and chains of relatives",
  "examplePattern": "C'est ce à quoi je pense depuis hier.",
  "commonError": "[all] uses ce que with à-verbs (*ce que je pense à)",
  "contrastNote": "vs ce dont: de-verbs take ce dont",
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
  "unitId": "fr.gram.CN15",
  "kind": "grammar",
  "form": "Concession and counter-argument chains (certes … néanmoins … il n'en reste pas moins que)",
  "meaning": "chain concession and counter-argument",
  "examplePattern": "Certes, le coût est élevé ; il n'en reste pas moins que le projet est utile.",
  "commonError": "[all] uses mais after certes repeatedly instead of varied counter-markers",
  "contrastNote": "vs CN06: chained argument",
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
  "unitId": "fr.gram.NM08",
  "kind": "grammar",
  "form": "Abstract nouns and their collocate verbs (susciter, entraîner, engendrer, relever de)",
  "meaning": "abstract nouns with their collocate verbs",
  "examplePattern": "La mesure suscite un débat.",
  "commonError": "[EN/DE] uses faire with every abstract noun (*faire une décision → prendre une décision)",
  "contrastNote": "vs light verbs: susciter, entraîner are register-specific",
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
  "unitId": "fr.gram.RG13",
  "kind": "grammar",
  "form": "Register switch within one idea (formal ↔ colloquial)",
  "meaning": "switch register within one idea",
  "examplePattern": "Il est décédé hier ; entre nous, il a clamsé.",
  "commonError": "[all] picks a word from the wrong register for the situation (e.g. décéder with friends)",
  "contrastNote": "vs RG06: three-level scale",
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
  "unitId": "fr.gram.CN16",
  "kind": "grammar",
  "form": "Conclusion and balance (en somme, tout bien considéré, au final, en définitive)",
  "meaning": "conclude and weigh up",
  "examplePattern": "En définitive, il faut agir vite.",
  "commonError": "[EN] uses finalement for 'in conclusion' (means 'eventually')",
  "contrastNote": "vs enfin: en définitive concludes an argument",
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
  "unitId": "fr.gram.FRP05",
  "kind": "grammar",
  "form": "Impersonal objectivity in academic writing (il convient de, il importe que, il est à noter que)",
  "meaning": "impersonal objectivity in academic writing",
  "examplePattern": "Il convient de vérifier les résultats.",
  "commonError": "[EN/DE] uses je or on pense in academic writing",
  "contrastNote": "vs PS06: impersonal constructions for stance",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.FRP08",
  "kind": "grammar",
  "form": "Relatives in dense formal style (auquel cas, lequel as disambiguating subject, relative + infinitive: un endroit où dormir)",
  "meaning": "relatives in dense formal style",
  "examplePattern": "Il cherche un endroit où dormir ; auquel cas, appelez-moi.",
  "commonError": "[all] uses que instead of où + infinitive (*un endroit que dormir)",
  "contrastNote": "vs RL04: lequel forms",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.FRP03",
  "kind": "grammar",
  "form": "Source modalisation in synthèse (selon X, à en croire, X aurait déclaré, il semblerait que)",
  "meaning": "attribute and distance yourself from sources",
  "examplePattern": "À en croire la presse, le ministre aurait démissionné.",
  "commonError": "[EN/DE] states reported facts in the indicative, losing the distance",
  "contrastNote": "vs FU04: conditional of reported information",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.FRP04",
  "kind": "grammar",
  "form": "Hypothesis in formal argument: pour peu que, si tant est que, pour autant que + subjonctif",
  "meaning": "formal hypothesis with subjunctive connectors",
  "examplePattern": "Pour peu qu'il pleuve, la récolte sera perdue.",
  "commonError": "[all] uses the indicative after pour peu que / si tant est que",
  "contrastNote": "vs CD07: stronger, more formal hypothesis",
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
  "unitId": "fr.gram.FRP06",
  "kind": "grammar",
  "form": "Stylistic negation: ne seul with pouvoir/savoir/oser/cesser (je ne saurais dire); ne … point/guère in reading",
  "meaning": "stylistic negation with ne alone",
  "examplePattern": "Je ne saurais vous dire combien je vous remercie.",
  "commonError": "[all] reads ne saurais as a full negative of savoir 'know'",
  "contrastNote": "vs ne … pas: ne alone is literary",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.GR09",
  "kind": "grammar",
  "form": "Participial subordination for style (étant donné, vu que, attendu que)",
  "meaning": "participial subordinators",
  "examplePattern": "Vu le prix, …",
  "commonError": "spoken equivalents only (both)",
  "contrastNote": "vs parce que: formal compact cause",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.MR07",
  "kind": "grammar",
  "form": "Fronting and focus in formal writing (Rares sont ceux qui…; Peu à peu)",
  "meaning": "fronting for focus in formal writing",
  "examplePattern": "Rares sont les clients qui se plaignent.",
  "commonError": "[all] uses fronting in casual speech, sounding pompous",
  "contrastNote": "vs neutral order: written style only",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.PR18",
  "kind": "grammar",
  "form": "Dislocation and clitic doubling in speech (Moi, je…; Ça, je l'ai fait)",
  "meaning": "dislocation and doubling in speech",
  "examplePattern": "Les enfants, je les ai vus.",
  "commonError": "[DE/EN] omits the resumptive pronoun (*les enfants, j'ai vus)",
  "contrastNote": "vs written neutral order",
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
  "unitId": "fr.gram.SX06",
  "kind": "grammar",
  "form": "Ellipsis, nominal sentences, rhetorical devices",
  "meaning": "ellipsis and nominal sentences",
  "examplePattern": "Reste à savoir si le client acceptera.",
  "commonError": "[all] misreads elliptic openings (Reste à savoir si…, Encore faut-il que…) because the subject is missing or inverted",
  "contrastNote": "vs full sentence: written economy",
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
  "unitId": "fr.gram.FRP07",
  "kind": "grammar",
  "form": "Written narrative tense choice: passé simple (3rd person) vs passé composé in own narrative or biography",
  "meaning": "choose passé simple or passé composé in writing",
  "examplePattern": "Victor Hugo naquit en 1802 ; moi, je suis né en 2001.",
  "commonError": "[all] mixes passé simple and passé composé within one narrative",
  "contrastNote": "vs PT10: production in third-person narrative",
  "unitRegister": "formal",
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
  "unitId": "fr.gram.RG14",
  "kind": "grammar",
  "form": "Regional/Francophone variation (Québec, Belgium, Swiss numbers: septante, nonante)",
  "meaning": "regional French variation",
  "examplePattern": "À Bruxelles, on dit septante et nonante.",
  "commonError": "[all] treats septante/nonante as errors when listening, or uses them in France",
  "contrastNote": "vs FF010: soixante-dix, quatre-vingt-dix",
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
