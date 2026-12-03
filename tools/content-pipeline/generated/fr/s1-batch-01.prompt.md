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
  "unitId": "fr.gram.PR01",
  "kind": "grammar",
  "form": "COD vs COI (le/la/les vs lui/leur)",
  "meaning": "direct vs indirect object pronouns",
  "examplePattern": "Je le vois / Je lui parle",
  "commonError": "[DE] uses le with verbs that take dative in German or vice versa (*je le téléphone)",
  "contrastNote": "vs DE dative/accusative: verb government differs",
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
  "unitId": "fr.gram.RL01",
  "kind": "grammar",
  "form": "qui / que / où",
  "meaning": "relative who/that/where",
  "examplePattern": "L'homme que j'ai vu… / La ville où j'habite",
  "commonError": "[EN] drops que (*l'homme j'ai vu)",
  "contrastNote": "vs dont: de + noun",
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
  "unitId": "fr.gram.PR02",
  "kind": "grammar",
  "form": "Pronoun placement before the conjugated verb, or before infinitive",
  "meaning": "pronoun placement with infinitives",
  "examplePattern": "Je veux le voir.",
  "commonError": "[EN/DE] places the pronoun before the first verb (*je le veux voir, archaic)",
  "contrastNote": "vs compound tenses: before the auxiliary",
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
  "unitId": "fr.gram.PR03",
  "kind": "grammar",
  "form": "y (place, à + thing)",
  "meaning": "y for places and à + thing",
  "examplePattern": "J'y vais. / Je n'y pense pas.",
  "commonError": "[all] uses y for persons (*j'y pense for 'I think of him')",
  "contrastNote": "vs à lui: persons keep à + tonic pronoun",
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
  "unitId": "fr.gram.SJ01",
  "kind": "grammar",
  "form": "Subjonctif présent regular formation (3rd plural stem + -e, -es, -e, -ions, -iez, -ent)",
  "meaning": "form the regular present subjunctive",
  "examplePattern": "Il faut que je finisse et que nous parlions.",
  "commonError": "indicatif forms (both)",
  "contrastNote": "vs indicative: nous/vous forms look like imparfait",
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
  "unitId": "fr.gram.PR04",
  "kind": "grammar",
  "form": "en (quantity, de + thing)",
  "meaning": "en for quantity and de + thing",
  "examplePattern": "J'en ai trois. / J'en reviens.",
  "commonError": "[all] drops en with numbers (*j'ai trois)",
  "contrastNote": "vs le: en for quantities, le for definite objects",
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
  "unitId": "fr.gram.SJ02",
  "kind": "grammar",
  "form": "Irregular subjonctif (être, avoir, aller, faire, pouvoir, savoir, vouloir, valoir, falloir)",
  "meaning": "irregular subjunctive forms",
  "examplePattern": "Il faut que je sois là et que j'aille à la banque.",
  "commonError": "[all] uses the indicative stem (*que je suis → que je sois; *que je vais → que j'aille) or regularises (*que j'alle, *que je fais → que je fasse)",
  "contrastNote": "vs indicative of être/aller",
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
  "unitId": "fr.gram.PR05",
  "kind": "grammar",
  "form": "Order of two object pronouns (me/te/nous/vous > le/la/les > lui/leur > y > en)",
  "meaning": "order of two object pronouns",
  "examplePattern": "Il me le donne. Je le lui dis.",
  "commonError": "*Il le me donne* (both)",
  "contrastNote": "vs imperative order (PR06): verb-le-moi",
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
  "unitId": "fr.gram.PR06",
  "kind": "grammar",
  "form": "Affirmative imperative with pronouns (verb-le-moi, donne-m'en)",
  "meaning": "affirmative imperative with pronouns",
  "examplePattern": "Donne-le-moi ! Vas-y !",
  "commonError": "*Me le donne !* (both)",
  "contrastNote": "vs PR07: negative imperative restores normal order",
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
  "unitId": "fr.gram.SJ03",
  "kind": "grammar",
  "form": "Triggers of volition, necessity (vouloir, souhaiter, exiger, il faut, il est nécessaire)",
  "meaning": "subjunctive after wanting and necessity",
  "examplePattern": "Je veux qu'il vienne.",
  "commonError": "[EN] uses an infinitive with a different subject (*je veux lui venir)",
  "contrastNote": "vs infinitive: same subject → infinitive",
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
  "unitId": "fr.gram.SJ04",
  "kind": "grammar",
  "form": "Triggers of emotion (être content/triste/surpris que, regretter que, avoir peur que)",
  "meaning": "subjunctive after emotions",
  "examplePattern": "Je suis ravi que tu sois là.",
  "commonError": "indicatif after emotion (EN)",
  "contrastNote": "vs indicative after espérer: j'espère qu'il viendra",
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
  "unitId": "fr.gram.SJ07",
  "kind": "grammar",
  "form": "Subjunctive-triggering conjunctions (pour que, afin que, bien que, quoique, avant que, jusqu'à ce que, à condition que, pourvu que, sans que, à moins que)",
  "meaning": "conjunctions that take the subjunctive",
  "examplePattern": "Bien qu'il soit fatigué, il travaille.",
  "commonError": "[all] uses indicative after bien que (*bien qu'il est)",
  "contrastNote": "vs SJ08: parce que, pendant que take indicative",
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
  "unitId": "fr.gram.SJ09",
  "kind": "grammar",
  "form": "Avoidance via infinitive when the subject is the same (avant de, pour, afin de, sans, à condition de)",
  "meaning": "use an infinitive when the subject is the same",
  "examplePattern": "Je pars avant de manger / avant que tu manges",
  "commonError": "[all] *avant que je mange when the subject is the same",
  "contrastNote": "vs SJ07: different subject → que + subjunctive",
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
  "unitId": "fr.gram.PR07",
  "kind": "grammar",
  "form": "Negative imperative (pronouns before the verb: ne + pronouns + verb + pas)",
  "meaning": "negative imperative with pronouns",
  "examplePattern": "Ne me le dis pas.",
  "commonError": "[all] keeps imperative order (*ne dis-le-moi pas)",
  "contrastNote": "vs PR06: pronouns move before the verb",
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
  "unitId": "fr.gram.AJ01",
  "kind": "grammar",
  "form": "Gender and number agreement of adjectives; irregular feminines (beau/belle, nouveau/nouvelle)",
  "meaning": "adjective agreement and irregular feminines",
  "examplePattern": "C'est une belle maison et un nouvel ami.",
  "commonError": "[all] *un beau ami (bel before vowel)",
  "contrastNote": "vs FF082",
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
  "unitId": "fr.gram.AR01",
  "kind": "grammar",
  "form": "Definite vs partitive vs indefinite (du, de la, des)",
  "meaning": "definite vs partitive vs indefinite",
  "examplePattern": "Je mange du pain.",
  "commonError": "omission: *je mange pain* (EN)",
  "contrastNote": "vs FF074: generic le",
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
  "unitId": "fr.gram.PT03",
  "kind": "grammar",
  "form": "Imparfait formation and core uses (habit, description, background)",
  "meaning": "describe habits, settings and states in the past",
  "examplePattern": "Quand j'étais petit, on allait à la mer.",
  "commonError": "using PC for habit (DE Perfekt habit, EN \"used to\")",
  "contrastNote": "vs passé composé: repeated background vs single event",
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
  "unitId": "fr.gram.FU01",
  "kind": "grammar",
  "form": "Futur simple, irregular stems (ser-, aur-, ir-, fer-, pourr-, voudr-, viendr-, verr-)",
  "meaning": "irregular future stems",
  "examplePattern": "Il faudra qu'on parte.",
  "commonError": "regularising (both)",
  "contrastNote": "vs conditional: same stems, different endings",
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
  "unitId": "fr.gram.MD01",
  "kind": "grammar",
  "form": "pouvoir / devoir / vouloir / savoir with infinitive; nuances of devoir (obligation vs probability)",
  "meaning": "modal verbs; devoir as obligation or probability",
  "examplePattern": "Il doit être là.",
  "commonError": "[all] reads il doit être only as obligation and misses the probability sense (il doit être fatigué = 'he must be tired')",
  "contrastNote": "vs il faut: impersonal obligation",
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
  "unitId": "fr.gram.NG01",
  "kind": "grammar",
  "form": "ne … pas / jamais / plus / rien / personne order with compound tenses",
  "meaning": "negation with compound tenses",
  "examplePattern": "Je n'ai rien vu / Je n'ai vu personne",
  "commonError": "*je n'ai personne vu* (both)",
  "contrastNote": "vs personne: placed after the participle",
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
