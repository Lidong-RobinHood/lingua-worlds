# W10 – French curriculum map (early B1 → B2 → C1), all four skills

Learner: native ZH/DE/EN, French early B1 (Duolingo + grammar books), goal DELF B2 benchmark then C1. Research and planning only; no app code. All grammar patterns, examples, idioms and minimal pairs below are my own wording. The Référentiels / FLE progressions were used only as a topic-coverage cross-check, nothing is copied.

## 0. Sources and verification status

| Item | Status | URL |
|---|---|---|
| CEFR global scale (B1/B2/C1 understanding, speaking, writing) | VERIFIED by fetch (CoE-hosted PDF of the common reference levels table). The coe.int HTML page of Table 1 failed to load in this run (client error). | https://rm.coe.int/168045bc7b ; HTML page: https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale |
| CEFR Companion Volume (finer descriptors for listening, reading, spoken interaction, mediation) | NOT opened (fetch failed). Fine-grained descriptors below are my paraphrase of the CEFR spirit, labelled "app-defined checkpoint", not CoE text. | https://www.coe.int/en/web/common-european-framework-reference-languages |
| DELF B2 tout public, official FEI page | BLOCKED (bot protection, ERR-BOT-403, tried four URL variants incl. the English page and the training-advice page). It appears in search results, so it exists. | https://www.france-education-international.fr/diplome/delf-tout-public/niveau-b2 |
| DELF B2 format, secondary sources | VERIFIED by fetch: digiSchool articles (July 2026 for oral), a NRW school-ministry copy of the official junior/scolaire B2 examiner booklet (oral timing and task structure), Wikipedia (see W6 B3). | https://www.digischool.fr/articles/fle/zomm-delf-b2/ ; https://www.digischool.fr/articles/fle/production-orale-delf-b1-b2/ ; https://www.schulministerium.nrw/sites/default/files/documents/Beispiel_B2_examinateur.pdf |
| Official sample papers (for the app builder to read in a normal browser) | Listed by search, not opened | https://france-education-international.fr/document/delf-b2-tp-candidat-ind ; https://france-education-international.fr/document/delf-b2-tp-examinateur-ind ; https://delfdalf.ch/fileadmin/user_upload/Unterlagen/Exemples_examens/B2/B2_TP/b2_ex1_PO_cand.pdf |

Open conflicts to settle against the official sample before building mock exams:
1. Listening replays: digiSchool says both recordings are played twice; Wikipedia (via W6) and my own recollection of the FEI text say document 1 (interview/talk, up to about 5 min) twice and document 2 (radio item, up to about 3 min) once. Build mocks as 2x then 1x, and make the replay count a setting.
2. Oral: digiSchool says 15–20 min; the examiner booklet says 20 min exam after 30 min preparation (presentation 5–7 min, then debate 10–13 min in the school version). Tout public is the same structure per the secondary sources.
3. digiSchool notes France Éducation international is introducing new production grids in 2026. Criteria in sections 6–7 are therefore "family of criteria", not exact point splits. Re-check on FEI before treating any weighting as official.
4. Reading: digiSchool says 3 exercises on 5 documents, 20 questions at 1 point. Treat the exact question count as unverified.

---

## 1. Level model: B1 → B1+ → B2 → B2+ → C1

### 1.1 CEFR anchors (paraphrased from the global scale, https://rm.coe.int/168045bc7b)
- B1: grasps the main points of clear standard input on familiar topics; copes with most situations and gives brief reasons for opinions; writes simple connected text on familiar or personal topics.
- B2: follows the main ideas of complex text on concrete and abstract topics, including technical discussion in one's field; interacts fluently and spontaneously enough for regular exchange with native speakers without strain; writes clear, detailed text and weighs advantages and disadvantages of options.
- C1: understands demanding longer texts and implicit meaning; expresses ideas fluently with little visible word searching and uses language flexibly for social, academic and professional purposes; writes well-structured detailed text on complex subjects with controlled cohesive devices.
- "B1+" and "B2+" are CEFR plus-levels (the 2001 text has them in some scales). Here they are app stages that gate content difficulty; they are not exam levels.

### 1.2 Skill ladder with measurable checkpoints
All checkpoints are app-defined performance tasks (learner or LLM/rubric rated), so they can be logged and re-run every 4 weeks. Numbers are design targets, not CoE figures; the reading-speed and speech-rate numbers are my estimates (UNVERIFIED as norms).

**Listening**
| Stage | Descriptor (own wording) | Checkpoint |
|---|---|---|
| B1 (start) | Gets the gist of slow, clear standard speech on familiar topics; loses the thread with reductions. | RFI "journal en français facile" gist 80%; fails at least half of a natural-speed street interview. |
| B1+ | Follows 2–3 min of clear speech at near-normal speed with one replay; picks up key facts. | Easy-French-style street interview (about 150–180 wpm), 5 questions, 70% on first play. |
| B2 | Follows extended talk and standard-speed radio/news on concrete and abstract topics, catches speaker attitude, one replay allowed. | DELF-style interview (about 5 min, 2 plays) 70%; news item (3 min, 1 play) 60%; dictation of a 25-word natural-speed sentence with at most 3 errors excluding homophone grammar. |
| B2+ | Follows rapid colloquial exchange and a lecture of 10+ min without a transcript; understands reductions (chais pas, y a, t'as) and fillers. | Native radio interview (France Inter/Culture style), 8 min, single play, 70% on gist plus 5 detail points; transcribes 80% of a reduced-speech clip. |
| C1 | Follows lengthy speech even when not clearly structured; catches implication, irony, register shifts; films and series without subtitles most of the time. | Debate programme with overlapping speakers, 12 min, single play, can summarise each speaker's stance and one implicit point; 85% word accuracy on a partial dictation of fast speech. |

**Reading**
| Stage | Descriptor | Checkpoint |
|---|---|---|
| B1 | Understands straightforward factual text; slow on abstract argument. | 500-word easy article, 70% comprehension, about 100–120 wpm (estimate). |
| B1+ | Reads opinion pieces with help of cognates; infers some unknown words. | 600 words, 4 of 6 items, about 140 wpm, at most 8 lookups. |
| B2 | Reads articles and reports on contemporary issues, identifies viewpoint and argument structure. | 800–1,000 words (two texts as in DELF), 70% in 60 min including questions; about 180–200 wpm silent on a text at about 95% known coverage (estimate). |
| B2+ | Reads long complex texts, notes stylistic and register choices, handles passé simple in literary text with a gloss. | A Le Monde opinion piece plus a literary extract, 75%; 220 wpm. |
| C1 | Reads demanding long texts, understands implicit attitude and irony, reads for pleasure. | A novel chapter (about 3,000 words) read in one sitting, free summary with 8 of 10 key points; 250+ wpm. |

**Speaking** (production and interaction)
| Stage | Descriptor | Checkpoint |
|---|---|---|
| B1 | Narrates and gives brief reasons; frequent pauses to find grammar. | 90 s on "a trip" with at most 8 false starts; L1 interference visible. |
| B1+ | Sustains 2 min on familiar topics with some linking and repair. | 2 min opinion monologue, at least 5 different connectors, speech rate above 100 wpm (estimate). |
| B2 | Argues for a view, develops points, concedes and replies in discussion; fluent enough not to strain the listener. | Presents a point of view from a text for 5 min (DELF format) after 30 min prep, then holds a 10 min debate answering 8 challenges; at most 1 pronunciation-induced misunderstanding. |
| B2+ | Speaks for 3 min on an abstract topic with no preparation, uses subjonctif and conditionnel spontaneously, repairs smoothly. | 3 min unprepared monologue on an abstract prompt (for example "la liberté d'expression a-t-elle des limites ?"), pause ratio under 25%, at least 3 subjunctive triggers correct. |
| C1 | Flexible register, nuance and hedging, effective discourse markers, almost no searching for words. | 6–8 min unprepared with a self-correct rate rising but disfluency under 10 per minute; register switch task passes without rater flags. |

**Writing**
| Stage | Descriptor | Checkpoint |
|---|---|---|
| B1 | Simple connected text, clear short messages. | 120-word email, 3 connectors; many agreement and pronoun slips. |
| B1+ | Structured paragraph with opinion and one counter-point. | 180-word paragraph, at most 12 tagged errors per 100 words (rubric target, estimate). |
| B2 | Clear detailed text, argues for and against, formal/informal register correct. | 250-word argumentative essay or formal letter in 60 min, intro-2 arguments-concession-conclusion, at least 8 connector types, error density at most 6 per 100 words with no more than 2 meaning-blocking. |
| B2+ | Controlled cohesion, nominalisation, passive, relatives with dont/lequel. | 300 words in 50 min; register-consistent; at least 3 nominalisations; complex sentences make up 40%. |
| C1 | Well-structured, detailed text on complex topics, style adapted to reader. | A synthèse (about 250–300 words) from 2 documents of about 700 words in 90 min, no copied phrases over 5 words, at most 4 errors per 100 words. |

### 1.3 Skill-profile expectation for this learner (hypothesis, from W6 B3)
Reading B1+ (cognates, strong metalinguistics), listening A2+/B1, speaking A2+/B1, writing A2+/B1 with fossilised accuracy gaps. The diagnostic (section 10) should replace these guesses. Heat-map cells = 4 skills x clusters (see 10.5), and each grammar or vocabulary item carries four FSRS states (R, L, S, W) that start from this diagnostic.

---

## 2. Grammar syllabus (206 points: 68 A, 93 B, 45 C; the 161 A+B points are the working core, the 45 C points are late polish or recognition-only)

Columns: id | level (B1/B1+/B2/B2+/C1) | point | example pattern (own) | common error for DE/EN natives (tag DE/EN/both) | priority for this learner.
Priority: A = known Duolingo gap, high payoff for DELF B2, teach and drill early; B = solid knowledge needed, check and patch; C = recognition or late polish.
Skill tags in the app: every point gets R/L/S/W states; points flagged "spoken" must be drilled orally, "written" in writing only. Cluster IDs are stable keys for the heat map.

### 2.1 PT – Past tenses and time (14)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| PT01 | B1 | Passé composé with être (DR MRS VANDERTRAMPP verbs and all pronominals) | Elle est arrivée tôt. Ils se sont levés. | avoir for movement verbs (DE sein helps, EN does not): *Elle a arrivé* (EN); mixed pronominals (both) | B |
| PT02 | B1+ | Agreement of the participle with être | Elles sont parties / nous sommes sorties | forgetting -s/-e on the participle (both) | A |
| PT03 | B1 | Imparfait formation and core uses (habit, description, background) | Quand j'étais petit, on allait à la mer. | using PC for habit (DE Perfekt habit, EN "used to") | A |
| PT04 | B1+ | PC vs imparfait in a narrative (event vs background, interrupted action) | Je dormais quand il a sonné. | German Perfekt in speech maps everything to PC (DE); EN simple past ignores aspect (EN) | A |
| PT05 | B1+ | Verbs that change meaning in PC vs imparfait | J'ai su la nouvelle (learned) / Je savais (knew) | translating by Präteritum or "knew" (both) | B |
| PT06 | B1+ | Plus-que-parfait (formation, anteriority, in reported speech and si-clauses) | Il avait déjà fermé quand je suis arrivé. | using PC for earlier event (both) | A |
| PT07 | B2 | Narrative tense mix (PC, imparfait, PQP, présent de narration) with time markers | soudain, à ce moment-là, la veille, aussitôt | flat PC chain without background layer (both) | A |
| PT08 | B1+ | depuis / il y a / ça fait … que / pendant / en / dans (duration vs point) | J'apprends le français depuis 3 ans. | depuis + PC, or "seit" mapped to pendant (DE); "for" mapped to pour (EN) | A |
| PT09 | B1 | Passé récent and futur proche vs simple tense | Je viens de finir / Je vais partir | overuse as a crutch, avoid simple future (both) | C |
| PT10 | B2 | Passé simple: recognition of 3rd person forms in literary and news-style text | Il fut, il eut, elle fit, ils prirent, il dit | no recognition of irregular stems, not a production target (both) | B |
| PT11 | B2+ | Passé antérieur and imparfait du subjonctif: recognition only | Dès qu'il eut fini… / Il fallait qu'il vînt | confusion with PQP (both) | C |
| PT12 | B2 | Présent historique and "nominal style" in news headlines | Le président annonce sa démission. | writing headline syntax in essays (both) | C |
| PT13 | B1+ | Temporal subordinators with tense choice (quand, lorsque, dès que, après que, pendant que, tandis que) | Quand tu arriveras, appelle-moi. | present for future after quand (DE/EN: "when you arrive") | A |
| PT14 | B2 | Aspectual periphrases (être en train de, venir de, finir par, se mettre à, ne pas arrêter de, continuer à/de) | Il a fini par accepter. | direct translation of "ended up", "kept doing" (EN) | B |

### 2.2 FU – Future (4)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| FU01 | B1 | Futur simple, irregular stems (ser-, aur-, ir-, fer-, pourr-, voudr-, viendr-, verr-) | Il faudra qu'on parte. | regularising (both) | B |
| FU02 | B2 | Futur antérieur | Quand il aura fini, on mangera. / Il aura oublié. (conjecture) | skipping it with PC or présent (both) | B |
| FU03 | B2 | Future in subordinate clauses (quand, dès que, aussitôt que, une fois que) | Dès qu'il sera là, je te le dirai. | EN present after "when" / DE Präsens (both) | A |
| FU04 | B2+ | Future and conditional of conjecture / reported source (journalistic conditionnel) | Le ministre serait en route. | taking it as a real hypothesis (both) | B |

### 2.3 SJ – Subjonctif and mood (16)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| SJ01 | B1+ | Subjonctif présent regular formation (3rd plural stem + -e, -es, -e, -ions, -iez, -ent) | que je finisse, que nous parlions | indicatif forms (both) | A |
| SJ02 | B1+ | Irregular subjonctif (être, avoir, aller, faire, pouvoir, savoir, vouloir, valoir, falloir) | que je sois, que j'aie, que j'aille, que je fasse | regularised *que je soye* / *que je vais* (both) | A |
| SJ03 | B1+ | Triggers of volition, necessity (vouloir, souhaiter, exiger, il faut, il est nécessaire) | Je veux qu'il vienne. | infinitive when subjects differ: *je veux lui venir* (EN "want him to") | A |
| SJ04 | B1+ | Triggers of emotion (être content/triste/surpris que, regretter que, avoir peur que) | Je suis ravi que tu sois là. | indicatif after emotion (EN) | A |
| SJ05 | B2 | Triggers of doubt and uncertainty (douter que, il se peut que, il est possible que) | Je doute qu'il vienne. | indicatif after douter (both) | A |
| SJ06 | B2 | Opinion verbs: affirmative → indicatif, negative/question → subjonctif (penser, croire, trouver) | Je pense qu'il viendra / Je ne pense pas qu'il vienne | subjonctif after affirmative penser, or indicatif after negative (both) | A |
| SJ07 | B1+ | Subjunctive-triggering conjunctions (pour que, afin que, bien que, quoique, avant que, jusqu'à ce que, à condition que, pourvu que, sans que, à moins que) | Bien qu'il soit fatigué, il travaille. | indicatif after bien que (both); EN "although + indicative" | A |
| SJ08 | B1+ | Indicative-only conjunctions (parce que, puisque, pendant que, après que, alors que, tandis que) | Après qu'il est parti… | subjonctif by analogy with avant que (both) | B |
| SJ09 | B1+ | Avoidance via infinitive when the subject is the same (avant de, pour, afin de, sans, à condition de) | Je pars avant de manger / avant que tu manges | *avant que je mange* where infinitive is needed (EN "before I eat") | A |
| SJ10 | B2 | Subjonctif passé (accompli, anteriority) | Bien qu'il ait fini, … / Je suis content que tu sois venu. | using présent for completed action (both) | B |
| SJ11 | B2 | Impersonal expressions with subj vs indicatif (il semble que / il me semble que; il est probable que; il paraît que) | Il me semble qu'il a raison. | wrong mood with semble/paraît (both) | B |
| SJ12 | B2 | Subjonctif in relatives after superlative, rare, seul, premier, dernier; and after a search (je cherche quelqu'un qui) | C'est le seul livre que j'aie lu. | indicatif after the seul (both) | B |
| SJ13 | B2+ | Concessive indefinites (quel que soit, quoi que, qui que, où que, si … que) | Quoi que tu fasses, … | quoique vs quoi que mix-up (both) | C |
| SJ14 | B2+ | Subjonctif in independent clauses (Vive…, Qu'il entre !, Que je sache) | Qu'il aille au diable. | none; low-frequency recognition | C |
| SJ15 | B2 | Avoidance of subjonctif by nominalisation or infinitive (after pouvoir expressions) | Il faut partir / son départ est nécessaire | over-literal subjonctif chains (both) | B |
| SJ16 | C1 | Imparfait du subjonctif: recognition in literary text and sequence of tenses | Il aurait fallu qu'il vînt. | not a production target (both) | C |

### 2.4 CD – Conditionnel and si-clauses (10)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| CD01 | B1 | Conditionnel présent formation (future stem + imparfait ending) | Je voudrais, il pourrait | mixing endings (both) | B |
| CD02 | B1+ | Politeness conditionnel (je voudrais, pourriez-vous, j'aimerais bien) | Pourriez-vous m'indiquer… | present tense requests in formal mail (both) | B |
| CD03 | B1+ | Si + présent → futur / impératif (real condition) | Si tu viens, je cuisinerai. | *si tu viendras* (both; EN "if you will") | A |
| CD04 | B1+ | Si + imparfait → conditionnel présent (unreal present) | Si j'avais le temps, je voyagerais. | conditionnel in both clauses (both; DE "wenn ich würde") | A |
| CD05 | B2 | Si + plus-que-parfait → conditionnel passé (regret, past counterfactual) | Si j'avais su, je serais venu. | wrong tense pairs (both) | A |
| CD06 | B2 | Conditionnel passé alone (regret, reproach, reported anteriority) | Tu aurais dû m'appeler. | présent + "should" for reproach (EN) | B |
| CD07 | B2 | Hypothesis connectors au cas où, à supposer que, en admettant que, sinon | Au cas où il pleuvrait, prends un parapluie. | *au cas où il va pleuvoir* / wrong mood after à supposer que (both) | B |
| CD08 | B2 | Hypothesis without si (à ta place, avec un peu de chance, sans lui) | À ta place, je refuserais. / Sans lui, on aurait échoué. | calquing "without him we would have" with wrong tense (EN) | C |
| CD09 | B2+ | Concession by conditionnel (quand bien même, même si + imparfait) | Même s'il le savait, il ne dirait rien. | even if translation with indicatif of wrong tense (EN) | B |
| CD10 | B2 | Conditionnel for advice, suggestion and speculation in discussion (on pourrait, il vaudrait mieux) | Il vaudrait mieux que tu attendes. | subjonctif omitted after vaudrait mieux que (both) | B |

### 2.5 PR – Pronouns and order (18)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| PR01 | B1 | COD vs COI (le/la/les vs lui/leur) | Je le vois / Je lui parle | confusing by German case instinct: verbs taking different case (both) | A |
| PR02 | B1 | Pronoun placement before the conjugated verb, or before infinitive | Je veux le voir. | English-style postposition (EN) | B |
| PR03 | B1+ | y (place, à + thing) | J'y vais. / Je n'y pense pas. | *je pense à lui* for things (both) | A |
| PR04 | B1+ | en (quantity, de + thing) | J'en ai trois. / J'en reviens. | forgetting en with quantity: *J'ai trois* (EN) | A |
| PR05 | B1+ | Order of two object pronouns (me/te/nous/vous > le/la/les > lui/leur > y > en) | Il me le donne. Je le lui dis. | *Il le me donne* (both) | A |
| PR06 | B1+ | Affirmative imperative with pronouns (verb-le-moi, donne-m'en) | Donne-le-moi ! Vas-y ! | *Me le donne !* (both) | A |
| PR07 | B1+ | Negative imperative (ne … pas before pronouns) | Ne me le dis pas. | placing pronoun after the verb (both) | B |
| PR08 | B2 | Pronouns with causatives and perception (faire, laisser, voir + inf) | Je le lui fais lire. | placing pronoun before faire only (both) | B |
| PR09 | B1+ | Stressed pronouns (moi, toi, lui, eux, soi) in all functions | C'est moi qui… / avec elle / lui, il… | "ich bin es" literal: *c'est je* (both) | B |
| PR10 | B2 | Pronouns with prepositional verbs (penser à lui / y penser; parler de lui / en parler) | Je pense à elle (person) / j'y pense (thing) | using y for a person (both) | A |
| PR11 | B2 | Pronoun case in infinitive with auxiliaries (devoir, pouvoir) vs compound tenses | Je n'ai pas pu le faire. | pronoun before auxiliary *j'ai le pu faire* (EN) | B |
| PR12 | B2 | le neutral (referring to a clause, attribute) | Je le sais. / Elle l'est. | omitting le (EN "I know") | B |
| PR13 | B2+ | Indefinite pronouns (quelqu'un, personne, chacun, certains, plusieurs, quiconque, n'importe qui) | Chacun a son avis. | translation of "each other" and "one": *l'un l'autre* misuse (both) | B |
| PR14 | B1+ | Reflexive vs reciprocal (se voir, s'aimer, se téléphoner) | Ils se parlent. | no pronoun in reciprocals (EN) | C |
| PR15 | B2 | Demonstratives (celui-ci, celui de, ceux qui, ce dont, cela/ça) | Celui que je préfère… | missing "celui" structure; "ce" vs "cela" (both) | B |
| PR16 | B2 | Possessive pronouns and possession structures (le mien, à moi, de lui) | C'est le sien. | *c'est son* for stand-alone possessive (EN) | C |
| PR17 | B2 | Pronoun anaphora in cohesion (cela, ce dernier, celui-ci, le premier) | Ce dernier a refusé. | repeating noun phrase (both) | B |
| PR18 | C1 | Dislocation and clitic doubling in speech (Moi, je…; Ça, je l'ai fait) | Les enfants, je les ai vus. | missing resumptive pronoun in spoken style (both) | C |

### 2.6 RL – Relatives and complex clauses (10)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| RL01 | B1 | qui / que / où | L'homme que j'ai vu… / La ville où j'habite | qui vs que by function not by person (EN "that" dropped) | A |
| RL02 | B1+ | dont (de + noun) | Le livre dont tu parles. | *le livre que tu parles de* (EN, DE "von dem") | A |
| RL03 | B2 | dont with possession and quantity (dont le père, dont trois) | Une amie dont le frère est médecin. | *dont son frère* (both) | A |
| RL04 | B2 | Prepositional relatives with lequel/laquelle/lesquels (auquel, duquel, avec lequel) | La personne à laquelle j'ai écrit. | *à qui* for things (both) | A |
| RL05 | B2 | ce qui / ce que / ce dont / ce à quoi | Ce que tu dis est vrai. / Ce dont j'ai besoin… | *qu'est-ce que* in statements (EN) | A |
| RL06 | B2 | où / par où / d'où / la veille où (temporal relative) | Le jour où il est parti. | *le jour quand* (both; DE "an dem Tag wo" is OK) | B |
| RL07 | B2 | Relative clause with subjonctif or conditional (je cherche quelqu'un qui puisse) | Un livre qui soit facile. | indicatif after indefinite antecedent (both) | B |
| RL08 | B2+ | Appositive relatives, reduction by participle (les personnes concernées) | Marie, qui habite ici, … | comma errors (both) | C |
| RL09 | B2+ | Relative + preposition + quoi, chains of relatives | Ce à quoi je pense. | repetition of preposition (both) | C |
| RL10 | B2 | Agreement of verb with antecedent in qui-clauses (c'est moi qui ai) | C'est moi qui ai fait ça. | *c'est moi qui a* (both) | B |

### 2.7 PS – Passive, voice and se faire (8)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| PS01 | B1+ | Passive with être + participle and par/de | Le texte a été écrit par lui. | tense confusion être/avoir; agreement (both) | B |
| PS02 | B2 | Avoiding the passive: on, active inversion, pronominal passive | Ça se dit. Les billets se vendent. | literal passive for "is spoken" (both) | A |
| PS03 | B2 | se faire + infinitive (adversative/colloquial passive) | Il s'est fait voler son vélo. | no agreement; use as causative (both) | A |
| PS04 | B2 | faire + infinitive, laisser + infinitive | Je fais réparer ma voiture. | reflexive error *je répare ma voiture* (both) | B |
| PS05 | B2 | se voir + infinitive (administrative passive), se laisser + infinitive | Il s'est vu refuser l'accès. | misreading as reflexive "saw himself" (both) | C |
| PS06 | B2+ | Impersonal constructions (il paraît que, il reste, il s'agit de, il y va de) | Il s'agit de la santé. | *il s'agit à* / *il est* mix (both) | B |
| PS07 | B2+ | Passive in formal reports, agent omission, participle phrases | Les mesures annoncées ont été saluées. | overuse of active "on" or agent by (both) | C |
| PS08 | B2 | Verbs used reflexively with different meaning (se rappeler vs se souvenir de, s'en aller, se passer) | Je me souviens de lui / Je me rappelle son nom. | wrong preposition after se rappeler (both) | B |

### 2.8 PP – Participle agreement (6)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| PP01 | B1+ | Agreement with avoir when COD precedes (la lettre que j'ai écrite) | Les clés que j'ai perdues. | no agreement in speech and writing (both) | A |
| PP02 | B1+ | Pronominal verbs: agreement with preceding reflexive COD, none when COI or COD follows | Elle s'est lavée / Elle s'est lavé les mains | agreement everywhere or nowhere (both) | A |
| PP03 | B2 | Agreement with en (none) and with quantity expressions (invariable) | Des pommes ? J'en ai mangé. | agreement with en (both) | B |
| PP04 | B2 | Invariable participles (coûté, valu, couru, vécu in figurative uses; laissé + inf; fait + inf) | Les heures que ça a coûté / Elle s'est laissée tomber? | over-agreeing (both) | C |
| PP05 | B2 | Participles of verbs with a measure complement (coûter, peser, valoir, courir, vivre): no agreement | Les 20 euros que ce livre m'a coûté. | agreeing as a normal COD (both) | C |
| PP06 | B2+ | Participle agreement of infinitive-dependent verbs (les chansons que j'ai entendu chanter; les enfants que j'ai laissés partir) | La femme que j'ai vue partir. | rule depends on the COD being subject of infinitive (both) | C |

### 2.9 NM – Nominalisation and word formation (8)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| NM01 | B2 | Verb → noun suffixes (-tion, -ment, -age, -ure, -ance/-ence, -eur) | décider → la décision; arriver → l'arrivée | wrong gender from EN/DE cognate (le/la mix) | A |
| NM02 | B2 | Adjective → noun (-té, -ité, -esse, -eur, -ie) | fragile → la fragilité | taking English -ity form wrongly *la fragility* (EN) | B |
| NM03 | B2 | Nominal style to compress clauses (en raison de, du fait de, suite à, lors de) | Suite à son départ… | clause-heavy spoken style in writing (both) | A |
| NM04 | B2 | Prefix families (dé-, re-, in-/im-, mal-, sur-, sous-, co-) | défaire, surestimer | false cognate prefix meanings | C |
| NM05 | B2+ | Adverbs in -ment and their adjective bases (évidemment, précisément, constamment) | évident → évidemment, constant → constamment | spelling -ammment/-emment pair (both) | B |
| NM06 | B2+ | Infinitive as noun, nominal groups in headlines | Le fait de partir… / Le boire et le manger | none | C |
| NM07 | B2 | Noun phrase with de + noun for modifiers | une salle de bains, un verre à vin | EN noun-noun order: *une vin verre* (EN) | A |
| NM08 | C1 | Abstract nouns and their collocate verbs (susciter, entraîner, engendrer, relever de) | La mesure suscite un débat. | simple verbs only: "make, do" (EN) | B |

### 2.10 CN – Connecteurs logiques (16)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| CN01 | B1+ | Cause: parce que, puisque, car, comme (sentence start) | Comme il pleuvait, on est resté. | car + subordinate order; parce que at sentence start (both) | A |
| CN02 | B2 | Cause: grâce à, à cause de, en raison de, du fait que, étant donné que, sous prétexte que | Grâce à vous, j'ai réussi. | à cause de for positive outcome (both) | A |
| CN03 | B2 | Consequence: donc, alors, par conséquent, c'est pourquoi, si bien que, de sorte que (+ indicatif), tellement … que | Il était si fatigué qu'il est parti. | de sorte que with wrong mood; "so … that" mapped to *si … que* ok (both) | A |
| CN04 | B2 | Consequence with subjonctif nuance (de façon à ce que, de manière que, trop … pour que) | Il parle trop vite pour qu'on comprenne. | indicatif after pour que (both) | B |
| CN05 | B2 | Opposition: mais, cependant, pourtant, en revanche, par contre (spoken), alors que, tandis que | Il aime le sport, en revanche elle préfère lire. | par contre in formal writing (register) | A |
| CN06 | B2 | Concession: bien que, quoique, malgré, en dépit de, certes … mais, même si, il n'empêche que, toutefois | Certes, c'est cher, mais utile. | malgré que (colloquial) in essays; *malgré* + clause (both) | A |
| CN07 | B2 | Purpose: pour, afin de, afin que, dans le but de, de peur que | Il y va afin de comprendre. | pour que + indicatif (both) | B |
| CN08 | B2 | Addition: de plus, en outre, par ailleurs, d'ailleurs, non seulement … mais aussi | D'ailleurs, personne ne l'a vu. | d'ailleurs = "moreover/by the way" confused with "elsewhere" (both) | B |
| CN09 | B2 | Condition: à condition que, pourvu que, sauf si, à moins que, au cas où, dans la mesure où | À moins qu'il ne vienne, … | ne explétif missing/over-used (both) | B |
| CN10 | B2 | Comparison/contrast structures (plus … que, autant … que, de même que, contrairement à, à l'inverse) | Contrairement à ce qu'on pense… | *comparé à* overuse (EN) | B |
| CN11 | B2 | Discourse organisers (d'abord, ensuite, enfin, en premier lieu, par ailleurs, en dernier lieu, pour conclure) | En premier lieu… | numbered lists in speech without variety (both) | A |
| CN12 | B2 | Exemplification and reformulation (par exemple, notamment, c'est-à-dire, en d'autres termes, autrement dit) | Autrement dit, … | "for example" without notamment (EN) | B |
| CN13 | B2+ | Time connectors in argument (désormais, auparavant, dès lors, jusqu'à présent) | Dès lors, on peut penser que… | actually/currently mix (actuellement, EN) | B |
| CN14 | B2+ | Stance adverbials (selon moi, à mon sens, force est de constater, il semble que, de toute évidence) | À mon sens, … | "in my opinion" repeated (both) | B |
| CN15 | C1 | Concession and counter-argument chains (certes … néanmoins … il n'en reste pas moins que) | Il n'en reste pas moins que… | missing "que" after (both) | B |
| CN16 | C1 | Conclusion and balance (en somme, tout bien considéré, au final, en définitive) | En définitive, il faut… | "finalement" overused (both) | B |

### 2.11 DR – Discours rapporté and tense sequence (9)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| DR01 | B1+ | Reported statements: tense and person shifts (présent → imparfait, PC → PQP, futur → conditionnel) | Il a dit qu'il viendrait. | no backshift; DE Konjunktiv I habit: *il a dit qu'il vienne* (DE) | A |
| DR02 | B1+ | Time and place shifts (demain → le lendemain, ici → là) | Il a dit que ce serait le lendemain. | no deictic shift (both) | B |
| DR03 | B2 | Reported questions (si, ce que, ce qui) and no inversion | Il a demandé si tu venais. / ce que je voulais | *il a demandé qu'est-ce que* (EN, DE) | A |
| DR04 | B2 | Reported commands and requests (dire de + inf, demander de, conseiller de) | Il m'a dit de partir. | *il m'a dit que je pars* (both) | B |
| DR05 | B2 | Reporting verbs with nuance (affirmer, soutenir, prétendre, avouer, reconnaître, nier, soupçonner) | Il prétend qu'il n'y était pas. | prétendre = pretend (EN) | B |
| DR06 | B2 | Concordance des temps after past-tense main verb | Je savais qu'il avait raison. | present in subordinate (both) | A |
| DR07 | B2+ | Free indirect speech and literary narration | Il pensait : où était-elle ? | no recognition in literature (both) | C |
| DR08 | B2 | Summarising speech in writing (selon X, d'après, comme l'indique, X soutient que) | Selon l'auteur… | *according to* wrongly rendered with d'après + opinion (EN) | B |
| DR09 | B2+ | Quotation integration and attribution in compte rendu | Il déclare : « … ». | punctuation « » and spacing (both) | C |

### 2.12 MR – Mise en relief (7)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| MR01 | B1+ | c'est … qui / c'est … que | C'est lui qui a gagné. / C'est demain que je pars. | *c'est lui que a gagné* (both) | A |
| MR02 | B2 | ce qui / ce que … c'est (pseudo-cleft) | Ce qui me gêne, c'est le bruit. | omitting "c'est" (both) | A |
| MR03 | B2 | Dislocation (Moi, je…; Ce film, je l'ai adoré) | Ce film, je l'ai adoré. | missing resumptive pronoun in writing | B |
| MR04 | B2 | Prepositional cleft (c'est de X que / c'est à X que) | C'est de ça que je parle. | *c'est de ça dont je parle* (both) | C |
| MR05 | B2+ | il y a … qui / voilà … qui; "ce n'est pas … c'est" correction | Ce n'est pas lui, c'est elle qui… | repeating structure mismatched (both) | B |
| MR06 | B2 | Emphasis with adverbs and intensifiers (justement, précisément, bel et bien, tout de même) | Il l'a bel et bien dit. | direct translation of "indeed" (EN) | C |
| MR07 | C1 | Fronting and focus in formal writing (Rares sont ceux qui…; Peu à peu) | Rares sont les cas où… | none; stylistic | C |

### 2.13 NG – Negation (9)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| NG01 | B1 | ne … pas / jamais / plus / rien / personne order with compound tenses | Je n'ai rien vu / Je n'ai vu personne | *je n'ai personne vu* (both) | B |
| NG02 | B1+ | de after negation (pas de, jamais de), exceptions with être | Je n'ai pas de frère / Ce n'est pas un chien | *pas un frère* (both) | A |
| NG03 | B2 | ne … que, ne … guère, ne … point, ne … ni … ni | Il ne boit que de l'eau. | *ne … que* read as negation (both) | A |
| NG04 | B2 | Multiple negatives (je n'ai plus jamais rien dit) | Il ne dit jamais rien à personne. | dropping "ne" spoken but writing needs it (both) | B |
| NG05 | B2 | ne explétif (avant que, à moins que, craindre que) | Je crains qu'il ne vienne. | adding pas (both) | C |
| NG06 | B2 | Negation of infinitive (ne pas partir, ne rien faire) | Il m'a dit de ne pas partir. | *pas ne* (both) | B |
| NG07 | B2 | Negation with personne/rien as subject (personne ne …, rien ne …) | Personne ne le sait. | omitting ne (both) | B |
| NG08 | B2 | Contrastive "non seulement", "ni … ni", "sans + inf" instead of negation | Il est parti sans rien dire. | *sans pas rien* (both) | B |
| NG09 | B2 | Answering negative questions (si / non) | Tu ne viens pas ? Si. | answering oui/ja (both) | B |

### 2.14 GR – Gérondif, participe présent, infinitive constructions (9)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| GR01 | B1+ | Gérondif (en + -ant) for simultaneity, manner, means | Il travaille en écoutant de la musique. | -ing mapped to infinitive: *en écouter* (EN) | B |
| GR02 | B2 | Participe présent (adjectival vs verbal), same-subject rule | Les enfants jouant dans la rue… | agreeing verbal -ant (both) | B |
| GR03 | B2 | Gérondif with conditional or cause (en y réfléchissant) | En le voyant, j'ai compris. | different subjects (both) | B |
| GR04 | B2 | après avoir / après être + participle | Après avoir mangé, il est sorti. | *après manger* (EN "after eating") | A |
| GR05 | B1+ | avant de / sans / pour / afin de + infinitive | Sans le savoir, … | gérondif instead of infinitive after prepositions (EN) | A |
| GR06 | B2 | Infinitive with verb + (de/à) classification | commencer à, décider de, réussir à, finir par | wrong preposition (both) | A |
| GR07 | B2 | Infinitive after verbs of perception and causation | Je l'entends chanter. | *il chante* (both) | B |
| GR08 | B2+ | Absolute participle clauses (Ce travail terminé, …) | Le soleil couché, il est parti. | rare in speech | C |
| GR09 | C1 | Participial subordination for style (étant donné, vu que, attendu que) | Vu le prix, … | spoken equivalents only (both) | C |

### 2.15 RG – Register, spoken French and interrogation (14)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| RG01 | B1+ | ne-drop in speech | J'sais pas. / Il y a pas. | writing without ne (both) | A |
| RG02 | B1+ | on = nous in speech | On va au cinéma. | on + nous-agreement mix (both) | B |
| RG03 | B1+ | Questions: intonation / est-ce que / inversion | Tu viens ? / Est-ce que tu viens ? / Viens-tu ? | wrong order with inversion *est-ce que viens-tu* (both) | B |
| RG04 | B2 | Complex inversion (subject noun + pronoun) | Marie viendra-t-elle ? | missing t euphonique (both) | B |
| RG05 | B2 | Spoken question words in situ (Tu vas où ?) | Tu pars quand ? | none; recognition | C |
| RG06 | B2 | Formal vs informal vocabulary and syntax pairs (voiture/bagnole; enfants/gamins) | Il a une bagnole. | mixing registers in one text (both) | A |
| RG07 | B2 | Formal letter formulae (Madame, Monsieur; Je vous prie d'agréer…) | Je vous prie d'agréer… | "Dear" mapped to Cher (EN); "Sehr geehrte" ok (DE) | A |
| RG08 | B2 | Tu/vous choice and its markers | Vous pourriez … / Tu peux … | wrong vous in written chats (both) | B |
| RG09 | B2 | Spoken fillers and discourse particles (bon, ben, du coup, genre, enfin, quoi) | Bon, ben, du coup… | missing or overuse (both) | B |
| RG10 | B2+ | Familiar syntax (c'est … quoi ?; y a, t'as, chais pas) | T'as vu ça ? | recognition failures in listening (both) | A |
| RG11 | B2+ | Verlan basics (meuf, keuf, relou, ouf, zarbi) | C'est ouf. | none; recognition | C |
| RG12 | B2+ | Politeness and hedging (il me semble, plutôt, assez, un peu) | C'est plutôt réussi. | overuse of "très" (both) | B |
| RG13 | C1 | Register switch within one idea (formal ↔ colloquial) | Il est mort / il a clamsé / il est décédé | pragmatic misfit (both) | B |
| RG14 | C1 | Regional/Francophone variation (Québec, Belgium, Swiss numbers: septante, nonante) | septante, nonante | none | C |

### 2.16 AR – Articles, determiners, quantifiers (10)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| AR01 | B1 | Definite vs partitive vs indefinite (du, de la, des) | Je mange du pain. | omission: *je mange pain* (EN) | A |
| AR02 | B1+ | de after quantity and negation | beaucoup de, trop de, pas de | *beaucoup des* (EN/DE) | A |
| AR03 | B1+ | Article with abstract nouns and generalisation (J'aime la musique) | J'adore le café. | omission: *j'aime musique* (EN) | A |
| AR04 | B1+ | Article absence (en France, avoir faim, par jour) | avoir peur, en été | adding article (both) | B |
| AR05 | B2 | Nationality / profession without article; with c'est | Il est médecin / C'est un médecin. | c'est/il est (both) | A |
| AR06 | B2 | Indefinite adjectives (chaque, quelques, plusieurs, tout, même, autre) | Tous les jours; la même chose | tout/tous/toute mix (both) | B |
| AR07 | B2 | Number, fractions, percentages, "la plupart de", "la moitié de" | La plupart des gens | *la plupart du* + singular verb (both) | B |
| AR08 | B2 | Possessive vs definite for body parts (Je me lave les mains) | Il a levé la main. | *ma main* (EN) | B |
| AR09 | B2 | Subject-verb agreement with collective nouns | Une partie des gens pensent… | strict singular (both) | C |
| AR10 | B2 | Determiner choice with demonstratives and deictic (ce … -ci/-là) | Cette fois-là | none | C |

### 2.17 PV – Prepositions and verb government (10)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| PV01 | B1 | à/en/au/aux with countries, cities | Je vais en Italie / au Canada / à Lyon | wrong gender of country (both) | B |
| PV02 | B1+ | penser à / penser de; parler de / parler à | Qu'est-ce que tu penses de ce film ? | *penser sur* (DE "denken über") | A |
| PV03 | B2 | Verbs + à vs de + infinitive | arrêter de, apprendre à, hésiter à, essayer de | wrong choice (both) | A |
| PV04 | B2 | Prepositions of time (dans, en, pendant, depuis, il y a, d'ici) | Dans deux jours / en deux jours | dans/en confusion (both) | A |
| PV05 | B2 | Transitive vs indirect differences with German/English (écouter, regarder, attendre, chercher no preposition; téléphoner à, plaire à) | J'écoute la radio. | *écouter à* (DE "zuhören + Dat") (both) | B |
| PV06 | B2 | Prepositional locutions (à propos de, au sujet de, à l'égard de, en ce qui concerne, quant à) | En ce qui concerne ce point… | *concernant* misuse (both) | B |
| PV07 | B2 | Preposition + infinitive vs noun (grâce à, faute de, à force de) | À force de répéter, il a appris. | confusion with "à cause de" (both) | C |
| PV08 | B2+ | Prepositions in abstract expression (sur, sous, au-delà de, auprès de) | Auprès de qui ? | literal translations (both) | C |
| PV09 | B2 | Verbs with de + noun (changer de, manquer de, se servir de, s'agir de) | Il manque de temps. / Je change de train. | transitive calque: *je change le train* (EN) | C |
| PV10 | B2+ | Contracted forms (au, aux, du, des) and with relatives (auquel, duquel) | Les gens auxquels… | contraction mistakes (both) | B |

### 2.18 AJ – Adjectives, adverbs, comparison (8)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| AJ01 | B1 | Gender and number agreement of adjectives; irregular feminines (beau/belle, nouveau/nouvelle) | une belle maison | *un belle* (both) | A |
| AJ02 | B1+ | Placement of adjectives and meaning change (grand homme/homme grand, ancien, propre, cher) | Un ancien collègue / un bâtiment ancien | EN pre-noun order: *rouge voiture* (EN) | B |
| AJ03 | B1+ | Comparatives and superlatives (plus/moins/aussi … que, le plus + adj, meilleur vs mieux) | Il est meilleur / il chante mieux | *plus bon* (both) | B |
| AJ04 | B2 | Intensifiers, degree and "de plus en plus", "plus … plus" | Plus il parle, moins je comprends. | *le plus … le plus* (EN) | B |
| AJ05 | B2 | Adverb formation and position (assez, bien, trop, déjà, toujours) | Il a déjà fini. | position after participle (both) | B |
| AJ06 | B2+ | Colour and compound adjective agreement | Des chemises vert foncé | agreeing both parts (both) | C |
| AJ07 | B2 | tout (adverb/adjective/pronoun): tout à fait, toute seule | Elle est toute contente. | tout/toute agreement with adjective (both) | C |
| AJ08 | B2+ | Adjective + de + infinitive / à + infinitive (facile à faire, difficile de faire) | C'est facile à comprendre. | *facile de comprendre* where subject is thing (both) | B |

### 2.19 SX – Syntax, impersonals and sentence structure (7)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| SX01 | B1+ | Word order in subordinate clauses (no V2 shift, no V-final) | Je sais qu'il est parti. | verb-final transfer (DE) | A |
| SX02 | B2 | Impersonal il (il faut, il y a, il est difficile de) | Il est important de … | *c'est* vs *il est* mix (both) | B |
| SX03 | B2 | Complex sentences, parataxis vs hypotaxis in writing | Bien qu'…, il … | string of short main clauses (both) | B |
| SX04 | B2 | Adverb placement and adverbials fronting | Hier soir, nous… | after verb (EN) | C |
| SX05 | B2+ | Apposition and parenthetical clauses | Paris, capitale de la France, … | none | C |
| SX06 | C1 | Ellipsis, nominal sentences, rhetorical devices | Reste à savoir… | none; stylistic | C |
| SX07 | B2 | Number and gender agreement chain in long noun phrases | Les deux premières mesures prises … | missing plural agreement in long chains (both) | B |

### 2.20 OR – Orthography and homophones (7)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| OR01 | B1+ | -é / -er / -ez / -ais / -ait (homophone verb endings) | Il faut le faire / il l'a fait | *il faut le fait* (both) | A |
| OR02 | B1+ | Homophones: a/à, ou/où, ce/se, ces/ses/c'est/s'est, on/ont, son/sont, quel/qu'elle | Il a, à la, où, ses amis | typical listening-to-spelling slips (both) | A |
| OR03 | B1+ | Accents (é/è/ê, à/â, ô, ï) and cédille | élève, français, garçon | missing graves (EN/DE) | B |
| OR04 | B2 | Silent letters, double consonants (appeler/appelle, jeter/jette) | j'appelle, il jette | *j'apelle* (both) | B |
| OR05 | B2 | Plurals/ feminine in -al/-eau/-x, -s and exceptions | des journaux, des chevaux | *journals* (EN) | B |
| OR06 | B2 | Apostrophe, hyphens, elision with h aspiré | le haricot, l'heure | l'haricot (both) | C |
| OR07 | B2+ | Typography: guillemets « », space before : ; ? ! | « Oui » : il a dit | English punctuation (both) | C |

### 2.21 MD – Modal and lexical-grammar points (6)
| id | lvl | point | pattern | error | pri |
|---|---|---|---|---|---|
| MD01 | B1 | pouvoir / devoir / vouloir / savoir with infinitive; nuances of devoir (obligation vs probability) | Il doit être là. | *il doit être* meaning "he must" for obligation only (both) | B |
| MD02 | B1+ | falloir / il vaut mieux / avoir besoin de | Il vaut mieux partir. | *il a besoin à* (both) | B |
| MD03 | B2 | Verbs of opinion and communication with correct mood and construction | Je trouve que c'est utile. | mood after trouver (both) | B |
| MD04 | B2 | Verbs with double constructions (rappeler à, apprendre à qn de) | Je lui ai demandé de venir. | demander + COD + de (both) | C |
| MD05 | B2 | Expressing quantity precisely (une dizaine, des milliers, environ, à peu près) | Une dizaine de personnes. | *une dizaine personnes* (both) | C |
| MD06 | B2 | Time expressions in discourse (il y a longtemps, jadis, naguère, désormais) | Désormais, … | confuse with *maintenant* in formal | C |

Totals: 206 points over 21 clusters (PT 14, FU 4, SJ 16, CD 10, PR 18, RL 10, PS 8, PP 6, NM 8, CN 16, DR 9, MR 7, NG 9, GR 9, RG 14, AR 10, PV 10, AJ 8, SX 7, OR 7, MD 6). This is above the 120-160 asked for because the A/B/C tag lets the app serve only a subset: the 16-week plan (section 9) covers the 68 A points plus about 60 of the B points tied to DELF writing and speaking; the remaining B and all C points enter after week 16 or when an error tag shows a need. Priorities are my judgement of the Duolingo-made profile (W6 B3/B4), not measured data; the diagnostic should override them per point.

Note on examples: all sentences are original, written for this map. A few C-rows describe recognition-only points where the "error" column says none. Before any item is generated, LanguageTool and a second LLM pass should check each pattern.

---

## 3. Vocabulary plan

### 3.1 Frequency bands (Lexique-based)
Source for ranking: Lexique 3.83 film-subtitle and book frequencies (CC BY-SA 4.0, see W3 section 2.1) combined with FLELex CEFR levels (non-commercial). Counts are lemmas unless said otherwise. All coverage figures are my estimates from general vocabulary-size literature, UNVERIFIED for French specifically (W6 B5 gives the same caveat).

| Band | Lemma rank | Expected state at start | Target | What it contains | SRS treatment |
|---|---|---|---|---|---|
| V0 | 1–1,000 | known (Duolingo) | keep | function words, core verbs, basics | skip unless diagnostic fails; use only as listening/speed targets |
| V1 | 1,001–2,500 | mostly known passively, productive gaps | B1+ | everyday verbs, adjectives, adverbs | R and L cards; S/W for gaps flagged by diagnostic |
| V2 | 2,501–3,500 | partly known via EN cognates | B2 entry | abstract everyday vocabulary, common phrasal verbs | full four-skill cards |
| V3 | 3,501–5,000 | mostly unknown except cognates | B2 | society, media, work, news vocabulary | full cards plus collocations |
| V4 | 5,001–7,000 | unknown | B2+ | formal register, literary-adjacent, specialised topics | R and L first, W/S later |
| V5 | 7,001–10,000 | unknown | C1 | low-frequency written and domain vocabulary, soutenu | R and L only, by extensive reading |

Notes:
- Reading goal for B2 text at about 95% coverage needs roughly the top 4,000–5,000 lemmas (W6 B5, estimate); C1 reading plus literature plausibly 7,000–9,000.
- Cognate adjustment: for EN natives a large share of V3–V5 is transparent (nation, administration, environnement). Run a cognate flag (see 3.3). These get a light "meaning + gender + spelling + pronunciation" card, not a full card set, because the gap is form, not meaning.
- Word family vs lemma: French derivation is regular (décider, décision, décisif, indécis); count one lemma per card but link family members so one card can update stability of its relatives (shared "family" tag).
- Diagnostic sampling (section 10): the yes/no test with pseudowords samples V1–V5 and estimates a band-wise known rate; set the intake start band to the first band with under 70% known.

### 3.2 DELF B2 domains and lexical fields
Each field gets a set of about 150–250 lemmas (seed from V2–V4, LLM-expanded and checked). Cards per field include: key nouns with gender, 6–8 collocating verbs, 4–6 adjectives, typical connectors for that domain, and one model paragraph. Sample seeds are my own.

| Domain | Lexical fields (examples) | Seed words (non-exhaustive) |
|---|---|---|
| Environnement | climat, énergie, déchets, biodiversité, transports durables | réchauffement, émissions, renouvelable, tri, gaspillage, empreinte carbone, polluer, préserver, durable, sensibiliser |
| Travail | emploi, chômage, télétravail, entreprise, conditions, syndicat | embauche, licenciement, salaire, congé, télétravail, hiérarchie, stage, formation continue, épuisement, effectifs |
| Éducation | système scolaire, université, orientation, numérique à l'école | cursus, filière, redoubler, bourse, enseignement, examen, apprentissage, décrochage, mention, diplôme |
| Médias | presse, réseaux sociaux, information, désinformation, publicité | rédaction, journaliste, fausse information, algorithme, abonnement, audience, chaîne, reportage, médiatisation, influenceur |
| Santé | système de soins, prévention, bien-être, vieillissement, santé mentale | ordonnance, remboursement, dépistage, traitement, hôpital, urgences, stress, sédentarité, carence, soignant |
| Technologie | IA, numérique, vie privée, cybersécurité, télétravail | intelligence artificielle, données, vie privée, piratage, connecté, innovation, plateforme, automatisation, surveillance, fracture numérique |
| Société | inégalités, immigration, famille, logement, vie urbaine, vieillissement, justice | précarité, intégration, quartier, logement social, loyer, inégalité, solidarité, citoyenneté, lien social, discrimination |
| Culture et loisirs | cinéma, musique, patrimoine, tourisme, sport | patrimoine, exposition, spectacle, festival, tournée, sortie, fréquentation, amateur, vedette |
| Économie et consommation | prix, pouvoir d'achat, mondialisation, commerce | inflation, pouvoir d'achat, consommer, circuit court, mondialisation, concurrence, croissance, endettement |
| Politique et citoyenneté | élection, institutions, engagement associatif | scrutin, abstention, mandat, réforme, manifestation, bénévolat, militant, projet de loi |
| Vie quotidienne, voyage, administration | logement, démarches, transports, réclamations | dossier, justificatif, délai, résiliation, préavis, remboursement, retard, litige |

### 3.3 Cognates and faux amis
- Tagging scheme per word: cog:EN (transparent), cog:DE, cog:both, cog:none, ff:EN, ff:DE, ff:both, plus risk level (1 = frequent trap in writing, 3 = rare).
- Existing list: W6 section B2 already gives 36 faux amis tagged EN/DE. Keep it as the base. Below are about 40 additional traps for the app's trap-card library (standard textbook examples; I did not verify them online and the app should have an LLM + dictionary pass before use).

EN-triggered (extra): avertir (warn, not avert), brave (before noun: decent, not courageous), collège (lower secondary school, not college), compréhensif (understanding, not comprehensive), crier (shout, not cry), délai (time limit, not delay), éducation (upbringing/manners, not formal schooling), engagement (commitment; an engagement to marry = fiançailles), figure (face; chiffre = figure), gentil (kind, not gentle), injure (insult, not injury = blessure), journal (newspaper or diary), nouvelle (piece of news or short story, not novel = roman), occasion (opportunity, or second-hand), parent (relative, not only mother/father), place (seat or square), régime (diet or regime), rude (harsh, rough), terrible (also "great" in slang: pas terrible = not great), trouble (disturbance or disorder), vacances (always plural), versatile (fickle), vexé (offended), achever (finish off, not achieve = réaliser), agenda (diary, not agenda = ordre du jour), cave (cellar), comédien (actor), effectivement (indeed), fameux (well-known or excellent), issue (exit or outcome), ignorer (not know), patron (boss), allure (pace/look), avis (opinion; not "advice" = conseil), consigne (instruction, not "consign"), matière (subject or material), mode (m. method vs f. fashion), voyage vs trajet.

DE-triggered (extra): konsequent → cohérent (FR conséquent = significant, e.g. un budget conséquent), brav → sage or gentil (FR brave before the noun = decent, after = courageous), Rat → conseil (FR rat = rodent), Regal → étagère (FR régal = treat), Mine → mine (face expression or mine, both exist), Kurs → cours (FR course = race or errand), Tablett → plateau (FR tablette = bar of chocolate or tablet), Fabrik → usine (FR fabrique = small factory, or in 'marque de fabrique'), bekommen → recevoir (FR devenir = become), Karton → carton (cardboard) but also 'boîte', Kantine → cantine (true friend), aktuell → actuel (true friend, use as anchor), sensibel → sensible (true friend in the sensitive sense). Promotion, Chance, Gymnase and Pension are already in the W6 list.

- Card type "trap" (see 8): sentence cloze with a distractor that is the L1-calque option, so the learner has to reject it; the error tags log which L1 triggered the slip.

### 3.4 Collocations
Collocation grids are the cheapest route from B1 to B2 writing. Plan about 400 verb–noun and noun–adjective collocations (V2–V4), generated at build time from Lexique frequencies and LLM, and checked with LanguageTool/a second LLM. Typical patterns:
- verb + noun: prendre une décision, poser une question, rendre service, mener une enquête, tirer des conclusions, faire preuve de, porter atteinte à, susciter un débat, relever un défi, mettre en place une mesure.
- noun + adjective: un enjeu majeur, un constat alarmant, une prise de conscience collective, un débat houleux, un équilibre fragile, un changement radical.
- adverb + adjective/verb: profondément ému, vivement recommandé, fortement déconseillé, largement diffusé.
- prepositional: être soumis à, faire face à, se montrer favorable à, être à l'origine de, tenir compte de, avoir recours à.
- Delivery: collocation cloze (given verb, produce noun), verb-choice pick-the-wrong-collocate, and speech production prompts.

### 3.5 Expressions idiomatiques: 150 high-value items
Selection principle: frequent in spoken French and news radio, transparent enough to infer, useful in argumentation. (F = familier, C = courant, S = soutenu.) Meanings in English for the learner; the app may swap in German or French definitions. Own selection.

Opinion and argument (30):
avoir raison / tort (C); selon moi (C); à mon avis (C); à vrai dire (C); en fait (C); au fond (C); il faut dire que (C); somme toute (S); tout compte fait (C); à tout prendre (S); en tout cas (C); de toute façon (C); quoi qu'il en soit (C); cela dit (C); ceci dit (C); il n'empêche que (C); force est de constater que (S); ça va de soi (C); cela va sans dire (C); il va sans dire que (S); ne pas être dupe (C); prendre position (C); jouer l'avocat du diable (C); tourner autour du pot (C); mettre les points sur les i (C); en avoir le cœur net (C); chercher la petite bête (F); couper les cheveux en quatre (C); poser la question (C); remettre en cause (C).

Feelings and reactions (25):
avoir le cafard (F); avoir le moral à zéro (C); être aux anges (C); être sur un petit nuage (C); avoir le trac (C); avoir la boule au ventre (C); avoir les boules (F); en avoir marre (F); en avoir ras-le-bol (F); en avoir plein le dos (F); ça m'énerve (C); ça me prend la tête (F); ne pas en revenir (C); tomber des nues (C); rester sans voix (C); avoir un coup de cœur (C); avoir un coup de foudre (C); avoir le cœur sur la main (C); avoir un fou rire (C); mourir de rire (C); rire aux éclats (C); pleurer à chaudes larmes (C); avoir les larmes aux yeux (C); être à bout (C); craquer (F).

Work, effort, time (25):
boulot, dodo (F); mettre la main à la pâte (C); se mettre au travail (C); travailler d'arrache-pied (C); avoir du pain sur la planche (C); être débordé (C); être au chômage (C); prendre un congé (C); poser un lapin (F); faire la grasse matinée (C); faire la queue (C); faire attention à (C); perdre son temps (C); gagner du temps (C); prendre son temps (C); tuer le temps (C); au bout du compte (C); au fur et à mesure (C); du jour au lendemain (C); à la longue (C); sur le coup (C); tôt ou tard (C); d'ici là (C); en un clin d'œil (C); dans l'immédiat (C).

Money and consumption (15):
coûter les yeux de la tête (C); coûter la peau des fesses (F); être fauché (F); avoir du fric (F); les fins de mois difficiles (C); mettre de côté (C); faire des économies (C); faire un chèque en blanc (C); payer cash (F); débourser (S); avoir les moyens (C); en avoir pour son argent (C); ça vaut le coup (C); ça ne vaut pas la peine (C); au prix fort (C).

Relationships and communication (20):
avoir du mal à (C); se faire des amis (C); s'entendre bien avec (C); être sur la même longueur d'onde (C); avoir un faible pour (C); faire la connaissance de (C); perdre le contact (C); tenir au courant (C); mettre quelqu'un au courant (C); donner un coup de main (C); donner un coup de fil (C); filer à l'anglaise (F); casser les pieds à quelqu'un (F); avoir un cœur d'artichaut (C); se mettre en quatre pour (C); avoir un poil dans la main (F); faire la tête (C); se brouiller avec (C); renouer le contact (C); rendre la monnaie de sa pièce (C).

Daily life and idioms with animals/food/body (20):
avoir un chat dans la gorge (C); avoir le nez fin (C); avoir la tête dans les nuages (C); être dans la lune (C); avoir la main verte (C); avoir un appétit d'oiseau (C); avoir une faim de loup (C); être têtu comme une mule (C); faire d'une pierre deux coups (C); mettre son grain de sel (C); donner sa langue au chat (C); un froid de canard (F); il pleut des cordes (C); il pleut à verse (C); couper la poire en deux (C); avoir la patate (F); être pâle comme un linge (C); être à côté de la plaque (F); manger sur le pouce (C).

Probability, evaluation and degree (15):
à peu de choses près (C); à peu près (C); ni plus ni moins (C); pas mal du tout (C); pas terrible (F); plutôt bien (C); franchement (C); tout à fait (C); pas du tout (C); de loin (C); de justesse (C); à la rigueur (C); en gros (C); en grande partie (C); dans l'ensemble (C).

Speech acts and discourse (20):
à bon entendeur, salut (S); ça marche (F); ça roule (F); c'est parti (F); n'importe quoi (F); et alors ? (C); tant mieux (C); tant pis (C); tant bien que mal (C); bon gré, mal gré (S); en un mot (C); en bref (C); pour ainsi dire (C); c'est-à-dire (C); histoire de (F); quitte à (C); histoire d'en finir (C); je dirais plutôt (C); je vous en prie (C); à votre service (C).

Total: 30 + 25 + 25 + 15 + 20 + 20 + 15 + 20 = 170 candidates (above the 150 asked; one duplicate removed, so about 169). A few entries are fixed adverbials rather than idioms (franchement, tout à fait) and stay because they are high-frequency. Cut to 150 after a frequency/ usefulness check (Lexique film-subtitle frequency for the head word, plus an LLM rating of "would a B2 learner use this"). Drop low-value entries first (the animal/food block is the likeliest to be trimmed). Cards: expression → meaning cloze, situation → expression production, register check (which version for a formal email).

### 3.6 Registers and triplets
Triplets (familier / courant / soutenu), about 120 planned; examples:
- voiture: bagnole / voiture / véhicule (automobile in formal)
- argent: fric, thune / argent / fonds, ressources
- manger: bouffer / manger / se restaurer, consommer
- enfant: gamin, môme / enfant / bambin (child), progéniture
- travail: boulot / travail / emploi, tâche
- très: super, vachement / très, fort / extrêmement, particulièrement
- partir: se barrer / partir / s'en aller (courant), quitter les lieux (soutenu)
- beaucoup: plein de / beaucoup de / une multitude de, nombre de
- fatigué: crevé, claqué / fatigué / épuisé, harassé
- avoir peur: avoir la trouille / avoir peur / redouter, appréhender
- Delivery: register-switch rewrite card (rewrite one sentence three ways), and a "which register fits this scene" choice card.
- Verlan basics (recognition only, listening heavy): meuf, keuf, relou, ouf, féca, zarbi, chelou, tipar, laisse béton. About 15 items, no production target, no writing.
- Written French vs spoken French trap list: ne-drop, on, y a, t'as, chais pas, ça fait que; see 5.2.

### 3.7 Connector inventory (about 90 items)
Cause (12), consequence (10), opposition/concession (18), addition (8), organisation (12), exemplification/reformulation (8), condition (8), purpose (6), stance (8), time/sequence (10): see CN01–CN16 for forms and errors. The app should store each connector with: logical relation, register (parlé / neutre / écrit soutenu), mood it triggers (indicatif/subjonctif/infinitif), position (début de phrase, milieu, mobile), and a minimal-contrast sentence. Connector Rewrite is a core task (section 8).

### 3.8 New-item intake under the Grow profile
(W4 defines Grow/Maintain/Pause. This is the French-specific intake, my proposal; tune after two weeks of data.)

| Setting | Value |
|---|---|
| Target new lexical items per day (weekday) | 14: 8 content words from V2–V3 (non-cognate first), 3 collocations/chunks, 2 idiom or register items, 1 connector |
| Cognate-light extras | up to 8 per day, single quick card (meaning auto-known; check gender, spelling, stress/pronunciation) |
| Weekend | 20 new items on the deep-session day; 0 on the rest day |
| Weekly total | about 100 full items + about 50 light cognate cards |
| 16-week total | about 1,600 full items + about 800 cognate-light items (covers roughly V2–V3 and part of V4 if the diagnostic confirms the baseline) |
| New grammar points | 1 per two days for the first 6 weeks (about 3 per week), then 4 per week from week 7; each introduced via a micro explanation plus 6–10 items across R/W/S |
| Four-skill rollout per item | R and L cards on day 1; W (typed production) on day 3 when R/L stability exceeds about 2 days; S (spoken production, audio prompt) on day 5 |
| Throttle | pause new items if due reviews exceed 150, or 7-day retention for the item type falls under 0.85; resume at 100 due |
| Desired retention | 0.90 for grow items, per W1/W4 |
| Leech rule | after 6 lapses on a skill state, rewrite the card (new context, mnemonic, or move to chunk) and flag the error tag |

Reasoning: about 1,600 full items plus the cognate cards over 16 weeks is consistent with an estimated 1,800–2,500 lemma gap between a B1+ baseline (about 2,500–3,000 active) and the B2 reading target (about 4,500–5,000). It is also a high intake for a time-poor learner; scale by the Grow factor in the weekly budget if the due load becomes the bottleneck.


---

## 4. Pronunciation syllabus

### 4.1 Which L1 helps where (this learner has three L1s, so the best-fit "donor" differs by sound; my analysis, UNVERIFIED beyond standard phonetics knowledge)
| Phenomenon | ZH | DE | EN | Net for this learner |
|---|---|---|---|---|
| /y/ (tu) | has ü | has ü | no | Easy: borrow from ZH/DE; train the contrast with /u/ and /i/ |
| /ø/ /œ/ (peu, peur) | no | has ö (ø, œ) | no | Borrow from DE; map to French spelling eu/œu |
| Uvular /ʁ/ | no | yes (many accents) | no | Borrow DE (back r); avoid the English approximant |
| Nasal vowels /ɑ̃ ɔ̃ ɛ̃/ | only -n/-ng finals, no nasal vowels | none | none | Hard in all three: the key HVPT target; a common error is adding a final [n] or [ŋ] |
| Unaspirated /p t k/ | unaspirated "b d g" series ≈ French /p t k/, aspirated "p t k" series differs | aspirated | aspirated | French /p t k/ are unaspirated: easy via Mandarin b/d/g, but then /b d g/ (voiced) are the problem for ZH; train both |
| Voiced /b d g v z ʒ/ | no voicing contrast in initial position | final devoicing | partial | ZH and DE: final devoicing must be suppressed (e.g. "grande" vs "grand", "rouge") |
| Schwa / e muet | no | schwa exists but in different positions | schwa exists | Deletion rules (je ne sais pas → chais pas) are new in all |
| Vowel length / diphthongisation | no | long/short pairs | diphthongs | French vowels are monophthong and short; English-style gliding on /e/ /o/ is the typical EN error |
| Stress | tone language | word stress | word stress | French has final-syllable lengthening at the end of a rhythm group, no lexical stress; all three L1s mislead |
| Liaison / enchaînement | syllable-timed, but sounds shaped by tones | glottal stop before vowel-initial words (blocks linking) | partial | German glottal onset blocks liaison: train linking explicitly |
| Intonation | tone interference with pitch | similar patterns | similar | Rising final contour for continuation, falling for completion, rising-falling emphasis (accent d'insistance) |

### 4.2 Syllabus in six blocks (HVPT is the core method; W1 section 7 covers evidence)
1. Block P1 (weeks 1–4): nasal vowels, /y/-/u/-/i/, /ø/-/œ/, /e/-/ɛ/, /o/-/ɔ/. Perception first (HVPT with many voices), then repetition, then shadowing.
2. Block P2 (weeks 3–8): /ʁ/ versus /l/ and in clusters (tr, pr, kr, vr), semi-vowels /ɥ/ /w/ /j/ (huit, oui, lui), consonant voicing (unaspirated /p t k/, voiced /b d g/).
3. Block P3 (weeks 5–10): liaison and enchaînement (obligatoire, interdite, facultative), h muet vs h aspiré, final consonants (sept, but, plus, tous).
4. Block P4 (weeks 7–12): e muet and schwa deletion in spoken style, regressive assimilation (médecin as [medsɛ̃]), spoken reductions (j'sais pas, tu as → t'as).
5. Block P5 (weeks 9–16): rhythm groups, final accent, intonation patterns (declarative, yes/no question, wh-question, listing, emphasis, incredulity, concession).
6. Block P6 (ongoing): whole-sentence shadowing and read-aloud at 0.9x/1.0x/1.1x; self-recording compared to a reference.

Liaison taxonomy for the app (own scheme):
- Obligatoire: determiner + noun (les amis, un ami), pronoun + verb (ils ont, nous avons, on y va), adjective + noun (petit ami), after short prepositions (dans un, chez eux), fixed expressions (de plus en plus, tout à coup).
- Interdite: before h aspiré (les héros, en haut), after the conjunction et (et / elle), after a singular noun before its verb (un enfant / est là), before oui, huit and onze (les / onze).
- Facultative (register-dependent): after pas, plus, trop, très (in formal speech), after plural noun (les gens / ont), after verb forms (il est / ici).
- Tagging: every audio item with a liaison point stores the liaison type so a liaison-marking task can be autograded (see 8).

### 4.3 HVPT minimal-pair set: 32 contrasts
Each contrast needs at least 8 talkers (TTS voices plus real speakers from Common Voice FR / Lingua Libre, see W3), 20 word pairs when available, and identification (AX / 2AFC) feedback; add production recording after 3 successful sessions. Words below are my own, chosen to be common. Reference IPA in square brackets, simplified.

| # | Contrast | Example pairs | Main L1 risk |
|---|---|---|---|
| 1 | /u/ – /y/ | roue/rue, tout/tu, sous/su, bout/bu | EN (ZH and DE have /y/, so use them as anchors) |
| 2 | /i/ – /y/ | vie/vu, lit/lu, si/su | EN |
| 3 | /y/ – /ø/ | dû/deux, vu/veut, pu/peu, nu/nœud | EN |
| 4 | /ø/ – /œ/ | peu/peur, jeûne/jeune, veut/veulent | EN, ZH; DE partial |
| 5 | /ø/ – /o/ | deux/dos, peu/peau, veut/vos | EN, ZH |
| 6 | /œ/ – /ɔ/ | cœur/cor, peur/port, leur/l'or | EN, ZH |
| 7 | /e/ – /ɛ/ | les/lait, mes/mets, chantez/chantais, aimé/aimait | all (and partly merged in Southern French) |
| 8 | /o/ – /ɔ/ | saute/sotte, paume/pomme, côte/cotte | EN, ZH |
| 9 | /ɑ̃/ – /ɔ̃/ | vent/vont, blanc/blond, sans/son, temps/ton | all |
| 10 | /ɑ̃/ – /ɛ̃/ | vent/vin, lent/lin, cent/sain, banc/bain | all |
| 11 | /ɔ̃/ – /ɛ̃/ | bon/bain, long/lin, son/sein, pont/pain | all |
| 12 | nasal vowel vs oral vowel + [n] | bon/bonne, plein/pleine, brun/brune, an/Anne | ZH (final -n/-ng habit), EN, DE |
| 13 | /ɛ̃/ – /œ̃/ (merged for many Paris speakers) | brin/brun, in/un | recognition only |
| 14 | /ɲ/ – /n/ | agneau/anneau, ligne/Line | EN, DE |
| 15 | /ʁ/ – /l/ | rue/lu, riz/lit, raie/lait, rire/lire | ZH, EN |
| 16 | /ʁ/ – vowel onset | roue/ou, rond/on, rat/a | EN (approximant r), ZH |
| 17 | /ʁ/ in clusters | trois/toit, bras/bas, crois/quoi, frais/fait | ZH, EN |
| 18 | /p/ – /b/ (unaspirated vs voiced) | pain/bain, pas/bas, pont/bon | EN (aspiration), ZH (voicing) |
| 19 | /t/ – /d/ | tout/doux, temps/dans, tour/dur | EN, ZH |
| 20 | /k/ – /g/ | cou/goût, car/gare, quand/gant | EN, ZH |
| 21 | /ʃ/ – /s/ | chou/sous, chat/sa, chant/sans | ZH (retroflex habits), EN |
| 22 | /ʒ/ – /ʃ/ | joue/chou, gens/chant, bouge/bouche | EN, DE (final devoicing), ZH |
| 23 | /ʒ/ – /z/ | gèle/zèle, jouer/zoo (near-minimal) | ZH |
| 24 | /v/ – /f/ | vin/fin, vous/fou, vaut/faut | ZH, DE (w/v mix) |
| 25 | /ɥ/ – /w/ | lui/Louis, huit/oui (near-minimal) | all |
| 26 | /a/ – /ɑ/ (merged in many accents) | patte/pâte, tache/tâche | recognition only |
| 27 | Final consonant sounded vs silent | plus (more)/plus (not any more), tous (pron.)/tous (adj.) | EN, DE |
| 28 | Liaison vs h aspiré | les haricots/les amis, un hibou/un homme | all |
| 29 | Schwa kept vs dropped (style) | je ne sais pas/chais pas, une petite fille [ynəptitfij] vs [ynptitfij] | all |
| 30 | Liaison marks a grammatical difference | il a/ils ont, elle a/elles ont, il est/ils sont | all (esp. listening) |
| 31 | Endings audible in some accents only | mangerai/mangerais, parlé/parlais | all; recognition |
| 32 | Intonation only (statement/question) | C'est facile. / C'est facile ? | all |

Notes: rows 23 and 25 contain near-minimal pairs only. Every pair must be validated at build time against a pronunciation lexicon (Lexique has phonology, W3) and dropped if not a true minimal pair in standard French; row 23 in particular has few usable pairs and may be folded into row 22. Rows 13, 26, 27, 31 are recognition-only. Other rows are production targets after perception passes 85% over three sessions.

### 4.4 Rhythm, stress and intonation drills
- Rhythm-group marking: mark the group boundaries in a sentence, final syllable lengthened; task "tap the beat" in audio-only (see 8).
- Shadowing ladder: 0.8x → 1.0x → 1.1x (W1 section 7); texts from Common Voice, LibriVox, and the app's own TTS.
- Intonation cards: declarative fall, yes/no question rise, wh-question fall, continuation rise (the "continuation rise" is the typical missing contour for DE/EN natives reading aloud), emphasis (accent d'insistance on the first consonant: C'est FORMIDABLE).
- Pronunciation of numbers, dates, names, acronyms (a daily micro task).

---

## 5. Listening syllabus

### 5.1 Genres and level ladder
| Genre | Typical features | First level | Hands-free? |
|---|---|---|---|
| Slow news (RFI journal facile) | clear, slow, news lexicon | B1 | yes |
| Street interviews (Easy French style) | fast colloquial, noise, fillers | B1+ | yes with transcript afterwards |
| Podcasts for learners (InnerFrench, Français Authentique) | clear, teacher-like | B1+ | yes |
| Narrative podcasts (Transfert, Les Pieds sur terre) | one speaker, storytelling, past tenses | B2 | yes |
| Radio news (France Info, 10–30 min bulletins) | dense nominal style, numbers, names | B2 | yes |
| Radio interviews (France Inter, France Culture) | overlapping speech, rhetorical structure | B2+ | yes |
| Lectures and documentaries (France Culture, Arte) | long monologue, abstract vocabulary | B2+/C1 | yes |
| Series and films | colloquial, slang, overlapping, background music | B2/C1 | sometimes |
| Debates and political speech | rhetorical figures, implicit meaning | C1 | no (screen helpful) |
| Regional accents (Québécois, Belgian, Swiss, Southern French, Maghreb French) | vowels, intonation, lexicon | C1 | yes |

Source constraints (W3): podcasts and radio are linked or streamed by RSS, not rehosted; original LLM-written scripts with TTS can fill gaps and must be labelled as synthetic.

### 5.2 Features to train explicitly (colloquial decoding)
| Feature | Spoken form → standard | Notes |
|---|---|---|
| Je ne sais pas | chais pas, j'sais pas | ne-drop + schwa deletion + assimilation |
| Il y a | y a, ya | very frequent |
| Tu as / tu es | t'as, t'es | |
| Je suis | chuis, j'suis | |
| Ne-drop | j'veux pas, c'est pas, y a pas | |
| Il / elle reductions | i, a (elle a), il faut → y faut | tracked to speaker |
| Elision of unstressed vowels | p't-être, j'peux, j't'aime | |
| Fillers | du coup, genre, bah/ben, enfin, quoi, tu vois, voilà, bon | high frequency in listening comprehension; low frequency in writing |
| Discourse markers with turn management | attends, écoute, tu vois, en fait, du coup | |
| Questions by intonation | Tu viens ? | intonation only |
| Numbers (soixante-dix, quatre-vingt-dix) | | Belgian/Swiss septante, nonante |
| Interference sources | background music, overlap, laughter | |
| Verlan and slang | ouf, relou, chelou | recognition |
| Anglicisms and borrowings | le parking, le weekend, le job | French vs EN phonology |

Training formats: "reduced-form spotter" (hear the form, pick the standard form), progressive dictation, shadowing with transcript, gap-fill transcription of a native clip (partial dictation), and slow-to-fast replay (0.8x → 1.0x → 1.2x).

### 5.3 Dictation progression (the dictée tradition, adapted)
1. Word-level: hear a word, type with accent and gender; focus on homophones (OR02).
2. Phrase-level: 5–8 word phrases, mark liaison.
3. Sentence-level: 10–15 words at clear pace; auto-grade by character-level diff, ignoring only accent-free typing in a lenient mode.
4. Dictée préparée: read the text beforehand with grammar notes (the French school tradition: dictée préparée → dictée dialoguée).
5. Dictée dialoguée (self-correction): learner justifies each agreement decision aloud; app asks "why is it -ent?".
6. Native-speed partial dictation: gaps in a 60–90 s natural clip.
7. Full dictation of 30–50 words at normal speed, from a native clip; compared to transcript; error tags (OR01, OR02, PP01, SJ…).
8. Reduced-speech dictation: the answer must be the standard spelling of a reduced form (chais pas → je ne sais pas).
Scoring: per-word diff, error type taxonomy from section 7.6.

### 5.4 DELF B2 listening task types (see section 0 caveats)
- Two recordings, about 8 min in total per the secondary sources, questionnaires at B2 level (multiple choice, short answers; sometimes true/false with justification).
- Document 1: interview or talk, up to about 5 min, played twice (see conflict note in section 0).
- Document 2: radio item or news bulletin, up to about 3 min, played once per most sources.
- Total test time about 30 min including question time. Scoring 25 points; the 5/25 floor applies per part.
- Skills tested: global gist, specific detail, speaker attitude/opinion, numbers and names, implication.
- Mock rules for the app: timer (reading questions 30–60 s before play), one or two plays, an answer sheet, auto-scoring for MC items, LLM scoring for short answers.
- Audio-only version: a hands-free "audio quiz" where questions are read aloud and answered by voice (see 8; limited to car/walk modes; formal mocks stay on screen).


---

## 6. Speaking syllabus

### 6.1 Functions and exponents (own phrasing; one cluster of drills per function)
| Function | Level | Exponents to automate | Grammar link |
|---|---|---|---|
| Express and justify an opinion | B1+ | Je pense que / Selon moi / À mon avis; la raison, c'est que | SJ06, CN01 |
| Argue and structure | B2 | D'abord…, ensuite…, enfin; Un premier argument serait…; Cela s'explique par… | CN11 |
| Nuance and hedge | B2 | Dans une certaine mesure; il me semble que; ça dépend de; plutôt | RG12, SJ11 |
| Concede | B2 | Certes…, mais; Je suis d'accord sur ce point, cependant…; Bien que… | CN06 |
| Disagree politely | B2 | Je vois les choses autrement; Je ne partage pas tout à fait cet avis | CN05 |
| Hypothesise | B2 | Si on supprimait…, il y aurait…; À supposer que… | CD04–CD08 |
| Speculate about the past | B2 | Il aurait pu…; Sans cela, on n'en serait pas là | CD05–CD06 |
| Negotiate and propose compromise | B2 | Et si on faisait… ; Je propose que… ; On pourrait s'entendre sur… | SJ03, CD10 |
| Express feelings | B1+ | Ça me fait plaisir que…; Je suis déçu que…; Ça m'agace | SJ04 |
| Ask for clarification / repair | B1+ | Pardon, vous voulez dire que… ? Autrement dit… ? | RG03 |
| Summarise and report | B2 | Selon l'article…; L'auteur affirme que…; Ce qu'il en ressort, c'est… | DR05, DR08 |
| Describe trends and compare | B2 | Une hausse de…; contrairement à; de moins en moins | AJ04 |
| Handle interruption / regain the floor | B2 | Si je peux terminer…; Permettez-moi d'ajouter… | RG09 |
| Close and conclude | B2 | Pour conclure…; En somme… | CN16 |
| Formal interaction (phone, appointment) | B2 | Je vous appelle au sujet de…; Pourriez-vous me confirmer… | CD02 |

### 6.2 DELF B2 oral (production orale), per verified secondary sources (see section 0)
- Preparation 30 min with two trigger documents drawn, choose one.
- Part 1 (about 5–7 min): present the document's issue and defend a point of view; must not be a mere summary (digiSchool, July 2026).
- Part 2 (about 10–13 min in the school version): debate with the examiner who challenges the position.
- Total about 20 min exam; scored out of 25; pass needs 50/100 overall and at least 5/25 in each part.
- Criteria families (digiSchool; FEI is the authority and may be changing grids in 2026): (a) task and interaction: complete the task, develop and link ideas, react to the unexpected; (b) language: lexical range and control, grammatical accuracy, pronunciation and intonation. Exact point splits could not be verified (the examiner booklet only gives the 25-point total).
- App implication: build a "document → 30 min prep → 6 min monologue → 10 min debate" mock with an LLM examiner (see 8, T37/T38). Provide a prep sheet template: problem → thesis → 2–3 arguments with example → counter-argument → conclusion. Record audio, transcribe, and have the LLM grade with the families above while flagging uncertainty; add a human-style self-rating step.

### 6.3 Fluency drills
- 4/3/2 (Nation): same 4-min monologue given to three partners in 4, 3, 2 min; in the app: same topic recorded three times with shrinking time limits; compare rate and pause ratio.
- Read-aloud and shadowing (W1 section 7).
- "Speak 60 s" micro tasks on a prompt with a required structure (e.g. use two connectors and one subjonctif).
- Sentence-builder drills: given structure SJ07, produce 5 sentences orally within 60 s.
- Delayed repetition: repeat the key phrase of what you just heard after 3 s (audio-only mode).
- Pace targets: normal French conversation is quick; stage targets in 1.2 are design numbers (UNVERIFIED).
- Chunk reservoir: 80 conversational chunks (c'est-à-dire, je dirais plutôt, ça dépend, en fait…) in spoken-production cards.

### 6.4 Self-assessment rubric (0–4 per row, logged after each long speaking task; the LLM gives a second opinion and the app shows the gap)
| Dimension | 0 | 2 (B1+) | 4 (B2+) |
|---|---|---|---|
| Task fulfilment | off topic or just summary | covers point with thin support | clear thesis, arguments and example, counter-argument |
| Fluency | frequent long pauses | hesitations at clause boundaries | smooth, repairs hidden |
| Interaction | answers minimally | reacts but loses thread | picks up objections, concedes, redirects |
| Grammar range | present tense only | PC/imparfait and simple subordination | subjonctif, conditionnel, relatives with dont |
| Grammar accuracy | errors block meaning | frequent agreement/pronoun slips | rare slips, self-corrects |
| Vocabulary range and precision | repeats basic words | topic words with some circumlocution | precise collocations and idioms |
| Pronunciation | obscures meaning | nasals/u-y/r mostly intelligible | near-native rhythm and intonation |
| Register | one register | switches inconsistently | register matches situation |

---

## 7. Writing syllabus

### 7.1 Genres, levels and templates
| Genre | Level | Template (own) | Key grammar/vocab |
|---|---|---|---|
| Informal email or message | B1 | greeting, news, request, closing | RG08 |
| Formal letter / email (demande, candidature) | B1+/B2 | Madame, Monsieur, objet; paragraph 1 purpose; paragraph 2 details; paragraph 3 request/closing formula | RG07, CD02 |
| Lettre de réclamation | B2 | context (order/date), problem, consequences, request (remboursement, échange), deadline, formal closing | CD02, NM03, SJ03 |
| Essai argumentatif (DELF B2 core) | B2 | introduction (hook, issue, thesis announcement); thèse/arguments 1 and 2 with examples; antithèse and concession; conclusion (answer + opening) | CN01–CN16 |
| Lettre ouverte / contribution à un forum | B2 | address, claim, arguments, call to action | MR02, CN11 |
| Article de journal / blog | B2 | headline, chapeau, body with sub-points, closing | PT12, NM03 |
| Compte rendu / résumé de texte | B2+ | situate source, restate thesis and structure, no personal opinion, own words | DR05, DR08 |
| Compte rendu de réunion / rapport | B2+ | context, points discussed, decisions, actions | PS07, NM03 |
| Synthèse de documents (C1/DALF-type) | C1 | identify common problem; plan by theme not by document; compare and cross-reference sources; no opinion | CN10, DR08, NM03 |
| Texte argumentatif académique | C1 | thesis, dialectical structure (thèse–antithèse–synthèse), formal register | SJ13, CN15 |

### 7.2 Essay template (ready for LLM generation and learner use)
1. Introduction: amorce → problématique (one sentence) → annonce de plan (about 40–60 words).
2. Développement: paragraph 1 (argument + example + link), paragraph 2 (argument + example + link), optional paragraph 3 (counter-argument and refutation), 60–70 words each.
3. Conclusion: bilan, own position, ouverture (about 30–40 words).
4. Connector minimums for a 250-word text: at least 8 different, including 2 oppositions, 1 concession, 1 cause, 1 consequence, 1 example, 1 conclusion.

### 7.3 DELF B2 production écrite (secondary sources, see section 0)
- About 60 min; a text of at least about 250 words, defending a viewpoint (argumentative: essay, formal letter, article, contribution to a debate); 25 points; part score at least 5/25; overall 50/100.
- Criteria families (digiSchool lists them; FEI's current grid may differ): respect of the task, ability to inform and argue, coherence and cohesion, lexical range and control, spelling, grammatical morphosyntax. The exact weighting is unverified.
- Mock rules: 60 min timer, minimum 250 words, scoring by LanguageTool (spelling, grammar, style flags) plus LLM rubric on the families above, with a plain-language explanation of every deduction.

### 7.4 Writing development path
Week 1–4: 120-word paragraphs, error tagging; weeks 5–8: 180–200-word essays; weeks 9–12: full 250-word under time; weeks 13–16: mock under exam conditions and a compte rendu. After B2: C1 synthèse task from two or three documents.

### 7.5 Feedback loop
LanguageTool surfaces surface errors (agreement, spelling, punctuation) with deterministic rules; an LLM pass handles register, cohesion and idiomaticity and returns a limited set of tagged corrections (max 8 per text to avoid overload, per W1 principle 5). Each tagged correction becomes an error-bank card (T46).

### 7.6 Error taxonomy the app should tag
| Code | Category | Examples | Notes |
|---|---|---|---|
| AGR-GEN | Gender (noun/adjective) | un mer → une mer | high rate for DE natives where gender differs (W6) |
| AGR-NUM | Number agreement (noun, adjective, verb) | les enfants joue | |
| AGR-PP | Participle agreement | les lettres que j'ai écrit | PP01–PP06 |
| VRB-TENSE | Tense choice | PC vs imparfait, PQP | PT cluster |
| VRB-MOOD | Mood (subjonctif/indicatif/conditionnel) | bien qu'il est | SJ, CD |
| VRB-FORM | Conjugation and stem error | il a prit | |
| VRB-AUX | Auxiliary choice | j'ai tombé | |
| PRO | Pronoun choice/order/position | je le lui dis / je lui le dis | PR cluster |
| PRE | Preposition | penser sur, parler à propos | PV cluster |
| ART | Article/determiner | je mange pain | AR cluster |
| REL | Relative pronoun | le livre que je parle | RL cluster |
| NEG | Negation | je n'ai pas rien vu | NG cluster |
| WRD-ORD | Word order | adjective position, V-final subordinate | SX01 |
| LEX-FF | Lexical false friend (EN or DE; subtag) | actuellement, éventuellement | FF-EN, FF-DE |
| LEX-COL | Collocation | faire une décision | |
| LEX-REG | Register | familiar word in formal text, ne-drop in writing | RG cluster |
| LEX-CAL | Calque from EN/DE/ZH | anglicism (EN), germanism (DE), sinism (ZH) | subtags EN, DE, ZH |
| SPL-ACC | Accents and diacritics | etre → être | OR03 |
| SPL-HOM | Homophone | a/à, ou/où | OR02 |
| SPL-OTH | Other spelling (doubling, silent letters) | apeller | OR04 |
| PUN | Punctuation/typography | guillemets, space before ? | OR07 |
| COH | Cohesion (missing or wrong connector, repetition) | | CN cluster |
| STR | Structure (essay plan, paragraphing) | | 7.2 |
| MEA | Meaning-blocking (unclear) | | severity flag, any category |
Each tag carries severity (1 trivial, 2 noticeable, 3 meaning-blocking), skill (W or S), and the grammar id it maps to, so heat-map cells update and the next sessions target the right cluster.

---

## 8. Task-type catalogue (48 types)

Auto-gradable: yes = deterministic check; partial = deterministic plus LLM or ASR with confidence shown; no = self-assessed or metric only. Session fit: micro = 2–5 min, deep = 30–60 min, both. Modality: screen, audio-only (car/walk/gym/chores, no screen), paper (printable worksheet for desk time).

| id | task | skill | modality | session | auto-gradable | notes |
|---|---|---|---|---|---|---|
| T01 | Gender-with-article card (hear/see noun, choose le/la/un/une; type article+noun) | R/W/L | screen, audio-only variant | micro | yes | suffix-rule hints after errors; DE-gender-clash set |
| T02 | Conjugation production (typed, given tense/person) | W | screen | micro | yes | irregular verbs list; Lexique forms |
| T03 | Conjugation by ear (hear pronoun + infinitive, say the form) | S/L | audio-only | micro | partial (ASR, tolerant) | hands-free SRS |
| T04 | Pronoun-order transform (replace nouns with pronouns, typed) | W | screen | micro | yes | PR01–PR12 |
| T05 | Subjonctif trigger cloze (choose/produce form) | R/W | screen | micro | yes | SJ03–SJ08 |
| T06 | Mood choice: indicatif vs subjonctif vs infinitif | R | screen | micro | yes | includes avoidance SJ09 |
| T07 | Faux-ami trap card (reject the L1-calque option) | R/W | screen | micro | yes | tag EN/DE |
| T08 | Collocation cloze (verb or adjective given noun) | R/W | screen | micro | yes | 3.4 |
| T09 | Idiom: situation → expression, expression → meaning | R/S | screen/audio-only | micro | yes (MC) / partial (typed) | 3.5 |
| T10 | Connector cloze (pick the relation-appropriate connector) | R | screen | micro | yes | CN cluster |
| T11 | Connector rewrite (merge two sentences with a required relation) | W | screen/paper | deep | partial (LLM + rules) | also checks mood |
| T12 | Register switch (rewrite familiar → formal, or reverse) | W/S | screen/audio | both | partial (LLM) | RG06 |
| T13 | Nominalisation transform (clause → nominal group) | W | screen | micro | partial (rules + LLM) | NM03 |
| T14 | Active ↔ passive / pronominal-passive rewrite | W | screen | micro | partial | PS cluster |
| T15 | Reported-speech transform (direct → indirect with tense shifts) | W | screen | micro | yes | DR cluster, tolerant to variants |
| T16 | Participle agreement correction | R/W | screen | micro | yes | PP cluster |
| T17 | Find and fix the error (sentence-level, tagged) | R/W | screen | micro | yes | built from the learner's error bank |
| T18 | Relative-pronoun merge (join two sentences with dont/lequel/où) | W | screen | micro | yes (accepts options) | RL cluster |
| T19 | Si-clause completion (tense pairing) | R/W | screen | micro | yes | CD cluster |
| T20 | Translation EN/DE/ZH → FR (short) with LLM check | W | screen | both | partial | use sparingly; calque detection |
| T21 | Dictée (sentence, then paragraph) | L/W | screen, audio-only for listening part | both | yes (diff) | 5.3 |
| T22 | Partial dictation of a native clip | L/W | screen | both | yes | W3 sources linked, user-device only |
| T23 | Reduced-form spotter (chais pas → je ne sais pas) | L | audio-only/screen | micro | yes | 5.2 |
| T24 | Minimal-pair HVPT (2AFC, multi-talker) | L | audio-only/screen | micro | yes | 4.3 |
| T25 | Liaison marking (tap the liaison points in a sentence heard) | L/R | screen | micro | yes | 4.2 taxonomy |
| T26 | Rhythm group and intonation choice (statement vs question; group boundaries) | L | audio-only/screen | micro | yes | 4.4 |
| T27 | Shadowing (script then no script, three speeds) | S/L | audio-only | both | no (self-compare) | contour overlay optional |
| T28 | Read-aloud with ASR check on key words | S | screen | micro | partial (ASR confidence; caution) | W1: do not over-trust ASR |
| T29 | DELF-style listening MC (two documents, 1–2 plays) | L | screen | deep | yes (MC) | 5.4 |
| T30 | Gist and detail short-answer after audio | L/W | screen/audio-only | both | partial (LLM) | include implied meaning |
| T31 | Audio quiz: question read aloud, answer by voice | L/S | audio-only | micro | partial | hands-free |
| T32 | DELF-style reading MC (two texts, time-boxed) | R | screen/paper | deep | yes | mock |
| T33 | Speed read with comprehension check (wpm tracker) | R | screen | micro/deep | yes | reading speed targets 1.2 |
| T34 | Extensive reading with tap-to-capture (adds items to SRS) | R | screen | deep | no (capture only) | 95% coverage rule |
| T35 | Sentence production prompt (speak one sentence with required structure) | S | audio-only/screen | micro | partial (ASR + LLM) | structure tags |
| T36 | 60-second spoken answer to a prompt, LLM rubric | S | audio-only/screen | micro/deep | partial (LLM on transcript) | 6.4 rubric |
| T37 | Argumentative monologue from a document (DELF format, 30 min prep) | S | screen + mic | deep | partial (LLM) | 6.2 |
| T38 | Debate with LLM examiner (challenges, concede/maintain) | S | screen/audio-only | deep | partial (LLM) | turn-by-turn feedback after |
| T39 | 4/3/2 fluency repetition | S | audio-only/screen | deep | no (rate metrics only) | W1 section 5 |
| T40 | Formal email / letter writing (task brief, LanguageTool + LLM) | W | screen/paper | deep | partial | RG07 |
| T41 | Essai argumentatif, 250 words, 60 min | W | screen/paper | deep | partial | 7.3 |
| T42 | Lettre de réclamation | W | screen/paper | deep | partial | 7.1 |
| T43 | Compte rendu / text summary (own words) | W/R | screen/paper | deep | partial | DR08 |
| T44 | Synthèse of 2–3 documents (C1) | W/R | screen/paper | deep | partial (LLM, sources checked) | only B2+ and after |
| T45 | Paraphrase / reformulation (say it another way, same register) | W/S | screen/audio | micro | partial | connectors, synonyms |
| T46 | Error-bank repair (re-do the sentence you got wrong last time) | W/S | screen/audio | micro | yes/partial | one card per tagged error |
| T47 | Numbers, dates, names (audio → type) | L/W | audio-only/screen | micro | yes | French numbers 70–99 and 'septante' variants |
| T48 | Mediation: summarise a French text in EN/DE/ZH or the reverse | R/W/S | screen | deep | partial (LLM) | CEFR mediation; optional |

Card-level mapping rule: each grammar or lexical item keeps four FSRS states (R, L, S, W). Task completion updates only the states it exercises (for example T05 updates R and W; T24 updates L only; T37 updates S and W for the structures used). Audio-only tasks are limited to those that need no visual stimulus: T03, T09, T23, T24, T26, T27, T31, T35, T36, T45, T47 and the listening part of T21 and T38.
---

## 9. Sixteen-week sample plan (early B1 → DELF B2 mock)

Assumptions (all mine; adjust with the real calendar): about 6.5 hours per week of French in the Grow profile, split between micro sessions (about 10–15 per week, 3–5 min each, counted inside SRS, Pron and some S/L) and 3–4 deep sessions (30–60 min), plus audio-only time inside the listening column (commute, walks, chores). Minutes per week by skill: R reading, L listening (including audio-only episodes), S speaking, W writing, SRS = vocabulary and grammar review plus new items (T01–T19), Pron = pronunciation drills (T24–T28, T47). Sessions are guaranteed completable even if only micro sessions are done; deep sessions are the target. If the user's real budget is lower, scale all columns and keep the order of cluster introduction.

Honesty note on feasibility: about 100 hours over 16 weeks is a compressed schedule for early B1 → B2 in all four skills. Published guidance for guided learning hours between CEFR levels is in the low hundreds (figure not verified in this run, so I do not cite a number). The learner's advantages (high metalinguistic skill, strong EN/DE cognate lexicon, existing B1 base) shorten the path, but the plan should be read as: weeks 1–16 aim at B2 reading and writing, and B2-borderline listening and speaking at the mock; the mock is a calibration, not a prediction. If the mock reveals a 5/25 risk in listening or speaking, extend with another 4-week block weighted to those skills.

| week | focus (grammar ids, pronunciation, tasks) | R | L | S | W | SRS | Pron | total min | checkpoint |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Diagnostic, baseline recordings; PT01–PT08 (past-tense repair); AR01–AR03; AJ01; P1 nasals and /y/-/u/ | 60 | 90 | 60 | 40 | 70 | 40 | 360 | Placement test (40 min inside budget), B1 baseline checkpoint set |
| 2 | PR01–PR07 (pronouns, double order, imperative); PP01–PP02; OR01–OR02 homophones; CN01 | 60 | 90 | 60 | 45 | 70 | 35 | 360 |  |
| 3 | SJ01–SJ04, SJ09 (subjonctif core and infinitive avoidance); RG01, RG10 (reduced speech in listening) | 60 | 90 | 65 | 45 | 65 | 35 | 360 |  |
| 4 | CD01–CD05 (si-clauses, conditionnel); PT06 PQP; PT13 | 60 | 90 | 65 | 50 | 60 | 35 | 360 | Checkpoint B1+ (listening street interview, 2 min monologue) |
| 5 | SJ05–SJ08, SJ10; DR01–DR03 (reported speech); P2 /ʁ/ and voicing | 70 | 95 | 70 | 55 | 65 | 35 | 390 |  |
| 6 | RL01–RL05 (relatives, ce dont); NM01–NM03; formal letter (RG07, T40) | 70 | 95 | 70 | 60 | 65 | 30 | 390 |  |
| 7 | CN02–CN06 (cause/consequence/opposition/concession); PS02–PS03; first full argumentative essay (T41, 200 words) | 70 | 95 | 70 | 65 | 60 | 30 | 390 |  |
| 8 | DR06, PT07 (narrative tense mix); FU03; P3 liaison and h aspiré | 70 | 100 | 75 | 60 | 60 | 30 | 395 | Mid-plan checkpoint (monologue + dictation) |
| 9 | NG01–NG04; GR04–GR06; MR01–MR02; speaking from a document (T37 first run) | 70 | 100 | 80 | 60 | 60 | 30 | 400 |  |
| 10 | PR08–PR12; PP02–PP03; PV03–PV04; 250-word essay under time (T41) | 70 | 100 | 80 | 70 | 55 | 30 | 405 |  |
| 11 | NM01–NM03, CN11–CN14; radio news listening (France Info); summary writing (T43) | 75 | 105 | 80 | 65 | 55 | 30 | 410 |  |
| 12 | CD05–CD10; SJ11–SJ12; P4 schwa/e muet; B2-entry checkpoint | 75 | 105 | 80 | 70 | 55 | 30 | 415 | B2-entry checkpoint: 3 min unprepared monologue, 250-word essay, 5-min interview listening |
| 13 | Listening mock (T29); register (RG06–RG08); error-bank-driven grammar | 70 | 115 | 85 | 70 | 55 | 25 | 420 | Mock listening and reading, timed |
| 14 | Oral exam practice (T37, T38 twice); targeted weak clusters from heat map; P5 intonation | 70 | 105 | 100 | 70 | 50 | 25 | 420 | Mock oral, LLM-examiner |
| 15 | Full-length timed sections; writing under 60 min twice; weakest SJ/PR/RL clusters | 75 | 105 | 90 | 80 | 50 | 20 | 420 | Two mock writing tasks |
| 16 | Mock DELF B2: reading 60, listening 30, writing 60, oral 30 prep + 20; review; set post-B2 plan (C1) | 60 | 80 | 70 | 60 | 50 | 20 | 340 | Full mock (about 4 h incl. oral); results into heat map |
| total | | 1085 | 1560 | 1200 | 965 | 945 | 480 | 6235 (about 104 h) | |

Weekly rhythm (guideline): Mon–Fri two to three micro sessions (SRS, a pron pair set, one 60 s speaking prompt); Tue and Thu one 30-min deep session (grammar cluster with production, or reading); Sat one 45–60 min deep session (writing or oral mock); Sun a 30 min listening block or audio-only episodes plus a weekly review of the error bank. Rest day allowed under the non-punitive consistency goals in W4.

Cluster coverage by end of week 16: all 68 A points; about 60 B points tied to DELF writing and speaking; connectors (CN) fully; the C points and the rest of the B points are queued for the post-mock block, which also introduces the B2+ and C1 content (synthèse, soutenu register, passé simple production recognition, imparfait du subjonctif recognition).

Post-mock decisions: (a) if overall at or above 70% and every part at or above 60%, switch to B2+ and add T44 and C1 listening; (b) if any part is under 50%, repeat the plan's blocks for that skill; (c) re-run the diagnostic (10-minute mini version) before choosing.


---

## 10. Diagnostic: 40-minute placement test blueprint

Purpose: seed the per-skill FSRS states and the heat map, choose the intake band, and give a starting baseline for the checkpoints. W6 section D2 sketched a version; this one adds item counts, adaptivity and scoring. The test is a seeding instrument, not a certification; confidence intervals are wide and later usage data should overwrite it.

### 10.1 Structure
| Section | Time | Items | Skills/cells fed | Format |
|---|---|---|---|---|
| A. Vocabulary size | 4 min | 60 yes/no (45 real words, 9 each from V1–V5, plus 15 pseudo-words) | R-vocab by band, cognate vs non-cognate split | yes/no with pseudowords |
| B. Grammar | 9 min | 24 items across clusters: 8 MC cloze, 8 typed transforms (pronoun, relative, reported speech), 4 error-correct, 4 mood choice | W/R by cluster | adaptive in 3 levels |
| C. Listening | 9 min | 8 tasks: 2 slow clips (B1), 3 natural-speed (B1+/B2, includes reductions), 1 radio news item (B2, one play), 2 short dictations (reduced-speech phrase, 12-word sentence) | L by genre, feature | audio, 1–2 plays |
| D. Reading | 6 min | 1 text of about 450 words at B2 plus 5 questions; speed measured | R-comp, wpm | MC and inference |
| E. Writing | 7 min | 1 argumentative paragraph (about 100–120 words) plus 2 register conversions | W cohesion, accuracy, register | LanguageTool + LLM rubric |
| F. Speaking | 5 min | 1 read-aloud (3 sentences with nasals, u/y, liaison, e muet) plus 90 s opinion on a prompt | S pron, fluency, grammar | recorded; ASR + LLM; flagged as low confidence |
| Total | 40 min | about 110 items | | |

Note on timing: 4 + 9 + 9 + 6 + 7 + 5 = 40. Instructions are in English, with a German option; no Chinese needed for French (W6 C1).

### 10.2 Adaptive rules
- Item difficulty tags: B1 (-1.0), B1+ (-0.4), B2 (0.2), B2+ (0.8), C1 (1.4) on a logit scale as placeholders; refit from the learner's own data later (W1 section 11).
- A (vocabulary): present 2 items per band alternately; stage 1 = 30 items from V1–V3; if hit rate (minus false alarms from pseudowords) in V3 is at or above 70%, stage 2 draws from V3–V5, else from V1–V3. Score = hits − false alarms corrected per band (a simple correction; any standard guessing correction suffices).
- B (grammar): three levels (B1+, B2, B2+). Start at B1+. Rule: after each block of 4 items, move up if 3 or 4 correct, stay if 2, move down if 0–1. Early stop after 3 consecutive wrong at the same level. Each cluster is probed at least once at its natural level; clusters scoring below 50% at B1+ are not probed at B2 (saves time).
- C (listening): start with a B1+ clip; the next difficulty is chosen by the previous result (correct → next higher genre/speed; wrong → lower); the two dictations always run at the end, independent of adaptivity (they probe the reduction and orthography ceiling).
- D (reading): choose the text from two B2 candidates unless section B suggests B1 (then a B1+ text); wpm is recorded for the first read only.
- E (writing): single prompt; if the first 40 words show many gross errors, the remaining time offers a B1-level prompt instead (avoid the floor effect).
- F (speaking): a prompt ladder (B1: describe, B1+: justify, B2: argue); the 90 s response is rated 0–4 on the six non-register rows of the 6.4 rubric by LLM and the learner; show both.
- Fatigue and fairness: put E and F last and allow section pauses; do not let section failure reduce the time for others.

### 10.3 Scoring to the heat map
- Heat map = grammar/vocabulary clusters (21 grammar clusters + 6 vocabulary bands + 7 domains) × four skills (R, L, S, W).
- Each cell holds p(known) between 0 and 1: prior = level-based (B1 items 0.7, B1+ 0.5, B2 0.25, B2+ 0.1, C1 0.05), updated by a Beta (or Rasch) update with each item answer weighted by how directly the task measures the cell (typed production counts 1.0 for W, 0.3 for R; listening MC counts 1.0 for L).
- Colour thresholds: red under 0.40 (not yet known), amber 0.40–0.70 (shaky), green above 0.70 (probably known).
- Skill level estimate θ per skill from items of that skill, mapped to the ladder in section 1.2 (B1, B1+, B2, B2+, C1) with a stated uncertainty (for example "B1+ ± half a level").
- Predicted DELF B2 sub-scores: map θ to a rough 25-point score per part, showing a range, with the 5/25 floor highlighted; flag that the mapping is a heuristic.
- Gap ranking = clusters sorted by (priority A/B/C weight) × (1 − p(known)) × (DELF relevance weight), used to decide the first 3 weeks of the plan.

### 10.4 FSRS seeding (per item, per skill state)
- Green cell: items enter as "learned" with initial stability about 7 days (so a first review in about a week, not a flood), difficulty slightly below average.
- Amber cell: items enter as "learning", first review in 1 day, normal difficulty.
- Red cell: items enter the new queue under the Grow intake (3.8).
- For lexical items: use the A-section estimate to mark entire bands as known/unknown; verify on the first review and let FSRS correct.
- The diagnostic is repeated as a 10-minute mini version every 4–6 weeks (W6 D3; W1 section 11), with 25 items from the weakest clusters plus a new dictation and a 60-second speaking sample.

### 10.5 Output screen
Heat map, skill ladder (with uncertainty), weeks to goal at the current Grow profile, top 10 gaps with a "start here" session, and a clear caveat line stating this is an estimate.

---

## 11. Open items and caveats
1. FEI blocked all my fetches (ERR-BOT-403), so DELF B2 details rest on digiSchool, the NRW copy of the official examiner booklet and Wikipedia. The listening replay rule is in conflict between sources (section 0). Re-check the official sample papers and the new 2026 grids on FEI in a normal browser before building mock scoring.
2. The coe.int HTML pages failed; CEFR global scale wording comes from the CoE-hosted PDF https://rm.coe.int/168045bc7b. Companion Volume descriptors (mediation, plus levels) were not opened.
3. Numeric checkpoints (wpm, error density, pause ratios, hours) are my design targets, labelled estimates; no published norms were verified.
4. Grammar and idiom lists, faux-ami extras and minimal pairs come from my own knowledge, not from a checked inventory. Run LanguageTool, a pronunciation lexicon (Lexique phonology) and a second LLM pass before any item reaches the learner (W3 section 4 review queue).
5. The grammar list is 206 points, above the 120–160 asked; the A/B/C tag defines the working core (161 points A+B; 68 A).
6. Priorities A/B/C reflect the Duolingo-made profile assumed in W6 B3, not measured data; the diagnostic should override them.
7. Licences: nothing here copies Référentiels or Kwiziq text; DELF samples are link-only (W3).

> Update (W16): all IDs in section 2 now carry difficulty, prereqs and spiralOf in /home/claude/research/W16_french_foundation.md Appendix A; foundation points FF001–FF104 precede them; vocabulary bands are renamed there (section 3.1); placement uses frontier probing (W16 section 6) instead of fixed seeding.
