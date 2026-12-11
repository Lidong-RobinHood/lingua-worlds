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
  "unitId": "fr.gram.PS08",
  "kind": "grammar",
  "form": "Verbs used reflexively with different meaning (se rappeler vs se souvenir de, s'en aller, se passer)",
  "meaning": "verbs with a different meaning when reflexive",
  "examplePattern": "Je me souviens de lui / Je me rappelle son nom.",
  "commonError": "[all] je me rappelle de son nom is common in speech; the written norm is je me rappelle son nom (se souvenir de)",
  "contrastNote": "vs se souvenir de: different construction",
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
  "unitId": "fr.gram.RG08",
  "kind": "grammar",
  "form": "Tu/vous choice and its markers",
  "meaning": "signal and negotiate the familiar or formal relationship",
  "examplePattern": "Vous pourriez … / Tu peux …",
  "commonError": "wrong vous in written chats (both)",
  "contrastNote": "vs FF062: switching and negotiation",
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
  "unitId": "fr.gram.SJ12",
  "kind": "grammar",
  "form": "Subjonctif in relatives after superlative, rare, seul, premier, dernier; and after a search (je cherche quelqu'un qui)",
  "meaning": "subjunctive in relatives after superlatives and searches",
  "examplePattern": "C'est le seul livre que j'aie lu.",
  "commonError": "[all] never uses it, or overuses it after any relative",
  "contrastNote": "vs indicative relative: certainty",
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
  "unitId": "fr.gram.CN07",
  "kind": "grammar",
  "form": "Purpose: pour, afin de, afin que, dans le but de, de peur que",
  "meaning": "purpose connectors",
  "examplePattern": "Il y va afin de comprendre.",
  "commonError": "pour que + indicatif (both)",
  "contrastNote": "vs pour que: different subject + subjunctive",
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
  "unitId": "fr.gram.CN08",
  "kind": "grammar",
  "form": "Addition: de plus, en outre, par ailleurs, d'ailleurs, non seulement … mais aussi",
  "meaning": "addition connectors",
  "examplePattern": "D'ailleurs, personne ne l'a vu.",
  "commonError": "[EN] uses en plus in formal essays",
  "contrastNote": "vs d'ailleurs: adds a supporting remark",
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
  "unitId": "fr.gram.CN09",
  "kind": "grammar",
  "form": "Condition: à condition que, pourvu que, sauf si, à moins que, au cas où, dans la mesure où",
  "meaning": "condition connectors",
  "examplePattern": "À moins qu'il ne vienne, …",
  "commonError": "[all] uses indicative after à condition que",
  "contrastNote": "vs si: à moins que + subjunctive",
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
  "unitId": "fr.gram.CN10",
  "kind": "grammar",
  "form": "Comparison/contrast structures (plus … que, autant … que, de même que, contrairement à, à l'inverse)",
  "meaning": "comparison and contrast structures",
  "examplePattern": "Contrairement à ce qu'on pense…",
  "commonError": "*comparé à* overuse (EN)",
  "contrastNote": "vs comparé à: contrairement à marks opposition",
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
  "unitId": "fr.gram.FRP02",
  "kind": "grammar",
  "form": "Exaggeration and intensification (mourir de faim, un monde fou, archi-/hyper-/super-, être crevé)",
  "meaning": "exaggerate and intensify",
  "examplePattern": "Il y avait un monde fou et je suis crevé.",
  "commonError": "[EN/DE] reads intensifying idioms literally (il y avait un monde fou = 'it was packed', not 'a crazy world')",
  "contrastNote": "vs neutral intensifiers (très, beaucoup)",
  "unitRegister": "casual",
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
  "unitId": "fr.gram.MD04",
  "kind": "grammar",
  "form": "Verbs with double constructions (rappeler à, apprendre à qn de)",
  "meaning": "verbs with two objects",
  "examplePattern": "Je lui ai demandé de venir.",
  "commonError": "[EN] *je l'ai demandé de venir",
  "contrastNote": "vs demander à qn de faire",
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
  "unitId": "fr.gram.NG08",
  "kind": "grammar",
  "form": "Contrastive \"non seulement\", \"ni … ni\", \"sans + inf\" instead of negation",
  "meaning": "alternatives to plain negation",
  "examplePattern": "Il est parti sans rien dire.",
  "commonError": "[all] adds ne or pas after sans (*sans ne rien dire, *sans pas parler → sans rien dire, sans parler)",
  "contrastNote": "vs ne … pas: sans + infinitive",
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
  "unitId": "fr.gram.NG09",
  "kind": "grammar",
  "form": "Answering negative questions (si / non)",
  "meaning": "answering negative questions",
  "examplePattern": "Tu ne viens pas ? Si.",
  "commonError": "[EN] answers oui to a negative question where si is needed (*Oui → Si); [DE] has doch and transfers well",
  "contrastNote": "vs oui: si contradicts",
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
  "unitId": "fr.gram.PP04",
  "kind": "grammar",
  "form": "Invariable participles (coûté, valu, couru, vécu in figurative uses; laissé + inf; fait + inf)",
  "meaning": "invariable participles",
  "examplePattern": "Elle s'est laissé tomber sur le canapé.",
  "commonError": "over-agreeing (both)",
  "contrastNote": "vs PP06: laissé + infinitive is invariable",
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
  "unitId": "fr.gram.RG09",
  "kind": "grammar",
  "form": "Spoken fillers and discourse particles (bon, ben, du coup, genre, enfin, quoi)",
  "meaning": "spoken fillers and discourse particles",
  "examplePattern": "Bon, ben, du coup…",
  "commonError": "missing or overuse (both)",
  "contrastNote": "vs written connectors: du coup ≈ donc",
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
  "unitId": "fr.gram.RL07",
  "kind": "grammar",
  "form": "Relative clause with subjonctif or conditional (je cherche quelqu'un qui puisse)",
  "meaning": "subjunctive or conditional in relatives",
  "examplePattern": "Un livre qui soit facile.",
  "commonError": "indicatif after indefinite antecedent (both)",
  "contrastNote": "vs indicative relative: existence certain",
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
  "unitId": "fr.gram.RL10",
  "kind": "grammar",
  "form": "Agreement of verb with antecedent in qui-clauses (c'est moi qui ai)",
  "meaning": "verb agreement in c'est moi qui",
  "examplePattern": "C'est moi qui ai fait ça.",
  "commonError": "*c'est moi qui a* (both)",
  "contrastNote": "vs third person default",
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
  "unitId": "fr.gram.SJ15",
  "kind": "grammar",
  "form": "Avoidance of subjonctif by nominalisation or infinitive (after pouvoir expressions)",
  "meaning": "avoid the subjunctive with nouns or infinitives",
  "examplePattern": "Il faut partir / son départ est nécessaire",
  "commonError": "over-literal subjonctif chains (both)",
  "contrastNote": "vs SJ03: alternative structures with the same meaning",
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
  "unitId": "fr.gram.AJ07",
  "kind": "grammar",
  "form": "tout (adverb/adjective/pronoun): tout à fait, toute seule",
  "meaning": "tout as adverb, adjective, pronoun",
  "examplePattern": "Elle est toute contente.",
  "commonError": "tout/toute agreement with adjective (both)",
  "contrastNote": "vs tous: tout varies before feminine consonants",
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
  "unitId": "fr.gram.AR09",
  "kind": "grammar",
  "form": "Subject-verb agreement with collective nouns",
  "meaning": "agreement with collective nouns",
  "examplePattern": "Une partie des gens pensent…",
  "commonError": "strict singular (both)",
  "contrastNote": "vs strict singular: plural agreement is allowed",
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
  "unitId": "fr.gram.CD08",
  "kind": "grammar",
  "form": "Hypothesis without si (à ta place, avec un peu de chance, sans lui)",
  "meaning": "hypothesis without si",
  "examplePattern": "À ta place, je refuserais. / Sans lui, on aurait échoué.",
  "commonError": "calquing \"without him we would have\" with wrong tense (EN)",
  "contrastNote": "vs si-clause: same meaning, more compact",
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
  "unitId": "fr.gram.CN11",
  "kind": "grammar",
  "form": "Discourse organisers (d'abord, ensuite, enfin, en premier lieu, par ailleurs, en dernier lieu, pour conclure)",
  "meaning": "organise a text into steps",
  "examplePattern": "En premier lieu, il faut définir le problème.",
  "commonError": "[EN] repeats d'abord… d'abord, or uses premièrement in speech",
  "contrastNote": "vs time connectors (FF047): text vs event sequence",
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
