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
  "unitId": "fr.gram.CD09",
  "kind": "grammar",
  "form": "Concession by conditionnel (quand bien même, même si + imparfait)",
  "meaning": "concession with the conditional",
  "examplePattern": "Même s'il le savait, il ne dirait rien.",
  "commonError": "[all] uses future after même si",
  "contrastNote": "vs bien que: même si takes indicative",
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
  "unitId": "fr.gram.CN13",
  "kind": "grammar",
  "form": "Time connectors in argument (désormais, auparavant, dès lors, jusqu'à présent)",
  "meaning": "time connectors in argument",
  "examplePattern": "Dès lors, on peut penser que le projet échouera.",
  "commonError": "[EN] translates désormais as 'meanwhile'",
  "contrastNote": "vs maintenant: désormais = from now on",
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
  "unitId": "fr.gram.CN14",
  "kind": "grammar",
  "form": "Stance adverbials (selon moi, à mon sens, force est de constater, il semble que, de toute évidence)",
  "meaning": "state one's stance",
  "examplePattern": "À mon sens, cette mesure est inutile.",
  "commonError": "[EN] overuses je pense que in writing",
  "contrastNote": "vs je pense que: varied stance markers",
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
  "unitId": "fr.gram.FU04",
  "kind": "grammar",
  "form": "Future and conditional of conjecture / reported source (journalistic conditionnel)",
  "meaning": "conditional of hearsay and conjecture",
  "examplePattern": "Le ministre serait en route.",
  "commonError": "[EN/DE] reads it as hypothetical 'would be'",
  "contrastNote": "vs conditional of politeness: same form, reporting function",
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
  "unitId": "fr.gram.MR05",
  "kind": "grammar",
  "form": "il y a … qui / voilà … qui; \"ce n'est pas … c'est\" correction",
  "meaning": "correcting with ce n'est pas … c'est",
  "examplePattern": "Ce n'est pas lui, c'est elle qui…",
  "commonError": "repeating structure mismatched (both)",
  "contrastNote": "vs MR01: contrastive correction",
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
  "unitId": "fr.gram.NM05",
  "kind": "grammar",
  "form": "Adverbs in -ment and their adjective bases (évidemment, précisément, constamment)",
  "meaning": "-ment adverbs from -ant/-ent adjectives",
  "examplePattern": "Évidemment, il parle constamment.",
  "commonError": "[all] *évidentement, *constantment",
  "contrastNote": "vs FF042: -ant/-ent adjectives change to -amment/-emment",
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
  "unitId": "fr.gram.PR13",
  "kind": "grammar",
  "form": "Indefinite pronouns (quelqu'un, personne, chacun, certains, plusieurs, quiconque, n'importe qui)",
  "meaning": "indefinite pronouns",
  "examplePattern": "Chacun a son avis.",
  "commonError": "[all] uses plural verbs with chacun",
  "contrastNote": "vs personne: chacun = each, personne = nobody",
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
  "unitId": "fr.gram.PS06",
  "kind": "grammar",
  "form": "Impersonal constructions (il paraît que, il reste, il s'agit de, il y va de)",
  "meaning": "impersonal constructions",
  "examplePattern": "Il s'agit de la santé.",
  "commonError": "[all] gives s'agir de a personal subject (*le film s'agit de)",
  "contrastNote": "vs il y a / c'est: il s'agit de is always impersonal",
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
  "unitId": "fr.gram.PV10",
  "kind": "grammar",
  "form": "Contracted forms (au, aux, du, des) and with relatives (auquel, duquel)",
  "meaning": "contracted forms with relatives",
  "examplePattern": "Les clients auxquels j'ai écrit ont répondu.",
  "commonError": "[all] *à lesquels",
  "contrastNote": "vs FF069: au, aux, du, des",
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
  "unitId": "fr.gram.FRP01",
  "kind": "grammar",
  "form": "Adjectif verbal vs participe présent: spelling and agreement (fatigant/fatiguant, négligent/négligeant, convaincant/convainquant)",
  "meaning": "verbal adjective vs present participle spelling",
  "examplePattern": "Un travail fatigant, mais en se fatiguant on apprend.",
  "commonError": "[all] writes the participle spelling for the adjective (*un travail fatiguant)",
  "contrastNote": "vs GR02: adjective agrees and may change spelling",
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
  "unitId": "fr.gram.RG12",
  "kind": "grammar",
  "form": "Politeness and hedging (il me semble, plutôt, assez, un peu)",
  "meaning": "hedge and soften",
  "examplePattern": "C'est plutôt réussi.",
  "commonError": "overuse of \"très\" (both)",
  "contrastNote": "vs très: plutôt softens",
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
  "unitId": "fr.gram.RL04",
  "kind": "grammar",
  "form": "Prepositional relatives with lequel/laquelle/lesquels (auquel, duquel, avec lequel)",
  "meaning": "prepositional relatives with lequel",
  "examplePattern": "La personne à laquelle j'ai écrit.",
  "commonError": "[all] uses qui after à for things or lequel for people where qui is preferred",
  "contrastNote": "vs à qui: persons may take à qui",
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
  "unitId": "fr.gram.AJ06",
  "kind": "grammar",
  "form": "Colour and compound adjective agreement",
  "meaning": "agreement of colour and compound adjectives",
  "examplePattern": "Elle porte des chemises vert foncé et des chaussures marron.",
  "commonError": "[all] *des chemises vertes foncées, *marrons",
  "contrastNote": "vs simple colour adjectives: agree",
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
  "unitId": "fr.gram.DR07",
  "kind": "grammar",
  "form": "Free indirect speech and literary narration",
  "meaning": "recognise free indirect speech",
  "examplePattern": "Il regardait par la fenêtre. Où était-elle donc ?",
  "commonError": "[all] reads free indirect speech as the narrator's own question",
  "contrastNote": "vs direct speech: no quotation marks or reporting verb",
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
  "unitId": "fr.gram.GR08",
  "kind": "grammar",
  "form": "Absolute participle clauses (Ce travail terminé, …)",
  "meaning": "absolute participle clauses",
  "examplePattern": "Le soleil couché, il est parti.",
  "commonError": "[all] cannot parse a participle clause with its own subject when reading",
  "contrastNote": "vs GR04: own subject",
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
  "unitId": "fr.gram.OR07",
  "kind": "grammar",
  "form": "Typography: guillemets « », space before : ; ? !",
  "meaning": "French typography",
  "examplePattern": "Il a dit : « Oui ! »",
  "commonError": "[EN/DE] uses English quotes or no space before : and !",
  "contrastNote": "vs FF097",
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
  "unitId": "fr.gram.PP06",
  "kind": "grammar",
  "form": "Participle agreement of infinitive-dependent verbs (les chansons que j'ai entendu chanter; les enfants que j'ai laissés partir)",
  "meaning": "agreement before an infinitive",
  "examplePattern": "La femme que j'ai vue partir.",
  "commonError": "rule depends on the COD being subject of infinitive (both)",
  "contrastNote": "vs PP04: depends on who performs the infinitive",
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
  "unitId": "fr.gram.PV08",
  "kind": "grammar",
  "form": "Prepositions in abstract expression (sur, sous, au-delà de, auprès de)",
  "meaning": "abstract prepositions",
  "examplePattern": "Il a déposé une plainte auprès de la mairie.",
  "commonError": "[EN] translates auprès de as 'near' only",
  "contrastNote": "vs près de: auprès de = with/before an institution",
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
  "unitId": "fr.gram.RL08",
  "kind": "grammar",
  "form": "Appositive relatives, reduction by participle (les personnes concernées)",
  "meaning": "appositive relatives and participle reduction",
  "examplePattern": "Marie, qui habite ici, …",
  "commonError": "comma errors (both)",
  "contrastNote": "vs restrictive relatives: commas change meaning",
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
  "unitId": "fr.gram.SJ13",
  "kind": "grammar",
  "form": "Concessive indefinites (quel que soit, quoi que, qui que, où que, si … que)",
  "meaning": "whatever, whoever, wherever (concessive)",
  "examplePattern": "Quoi que tu fasses, je te soutiendrai.",
  "commonError": "[all] confuses quoi que and quoique",
  "contrastNote": "vs quoique: quoique = although",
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
