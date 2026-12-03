# W16 – French foundation (Pre-A1/A1/A2), the continuous scale, and the prerequisite graph

Companion to /home/claude/research/W10_french_curriculum.md (B1 to C1) and conforming to section 7 of /home/claude/research/W11_curriculum_benchmark.md (language-agnostic schema). Research and planning only, no app code. Learner: native ZH/DE/EN, French early B1; this file exists so French has one continuous spine from Pre-A1 to C1 that other languages (Spanish next) can copy.

Revision note: the coordinator changed the model twice while this was written. The final model is NOT level-locked: there are no units to unlock and no test-out gates. Everything has a `difficulty` (0–100), `prereqs` (IDs) and `spiralOf` (ID of the earlier, shallower pass of the same topic); CEFR labels are milestones on the scale; the next items come from the graph frontier at about 85% expected success; placement is "frontier probing" (section 6).

## 0. Verification status and conventions

| Item | Status |
|---|---|
| CEFR global scale A1/A2 (understanding, speaking) | VERIFIED by fetch of the CoE-hosted PDF https://rm.coe.int/168045bc7b (HTML table page https://www.coe.int/en/web/common-european-framework-reference-languages/table-1-cefr-3.3-common-reference-levels-global-scale failed to load). The fetched table gave no writing descriptors for A1/A2, so writing can-dos below are my own, labelled UNVERIFIED. |
| CEFR Companion Volume (mediation, online interaction, phonology scale) | NOT opened. Mediation and online-interaction can-dos are my paraphrase of the CV categories listed in W11 section 4 (itself background knowledge), UNVERIFIED. |
| Guided hours | Only the B1 cumulative 350–400 h from W11 (Cambridge) is verified. A1 and A2 hour figures here are UNVERIFIED estimates. |
| Grammar points, examples, spelling rules, inflection tables, pronunciation rules | My own knowledge of standard French, UNVERIFIED against a source in this run. The inflection tables should be checked against a conjugation lexicon (Wiktextract, Lexique forms, W3) with golden tests (section 3.7). |
| Theme sequence | Typical beginner-textbook themes (Édito/Alter Ego-like genre), paraphrased from general familiarity; NOT checked against any specific textbook table of contents. Nothing copied. |
| Numeric difficulty values, thresholds (0.85, τ, offsets) | Design placeholders to be calibrated on learner data. |

ID scheme: FF001–FF104 = foundation grammar (this file); FP01–FP18 = foundation pronunciation targets; TH01–TH20 = themes; W10 IDs (PT01…MD06, 206 points) keep their names. All IDs are language-prefixed in the schema (`fr.gram.FF017`). The 21 W10 clusters keep their two-letter codes; this file adds two foundation-only clusters, VB (verb morphology) and NU (numbers, time, dates), which feed PT, FU, SJ, CD and MD/AR07/PT08.

## 1. The continuous scale and the level ladder

### 1.1 Scale (a)
`difficulty` d runs 0–100 and is a per-item prior (expected reading-level difficulty for a learner with a trilingual, high-literacy profile); the learner's position θ moves on the same scale, per skill and per cluster. Milestones (labels only, never gates):

| Milestone | Pre-A1 | A1 | A2 | A2+ | B1 | B1+ | B2 | B2+ | C1 |
|---|---|---|---|---|---|---|---|---|---|
| d | 0–8 | 8–24 | 24–40 | 38–45 | 45–55 | 55–62 | 62–75 | 75–85 | 85–97 |

Anchors: the first FF items sit at 6–10, A1 items at up to 24, A2 up to 39, the W10 B1 items from 45, B2 from about 62, C1 from about 85. W10's IDs get their d in Appendix A (computed from their level label plus priority, then forced to exceed every prerequisite).

Mapping to the schema CEFR type: Pre-A1, A1, A2, A2+, B1, B1+, B2, B2+, C1; an item's `cefr` field is the milestone nearest its d.

### 1.2 Skill positions (d)
The schema's eight skills replace W10's four: listening; reading; spoken_interaction; spoken_production; written_interaction; written_production; mediation; online_interaction. Mapping from W10: reading → reading; listening → listening; speaking → spoken_interaction + spoken_production; writing → written_production + written_interaction; plus mediation and online_interaction (new). The learner holds a position θ_skill (8 numbers), and a position per cluster and skill θ_{cluster,skill} (21 + 2 clusters × 8). Skill positions are independent: a high reading position never unlocks listening or writing items by itself.

### 1.3 A1 and A2 ladder with checkpoints
Descriptors are paraphrased from the CEFR global scale (https://rm.coe.int/168045bc7b): A1 recognises and uses familiar everyday expressions and very basic phrases for concrete needs, introduces self and others, asks and answers simple personal questions, and interacts simply if the other person is slow, clear and cooperative; A2 understands short sentences and frequent expressions on immediately relevant topics (personal and family information, shopping, local geography, work), handles simple routine exchanges of information, and describes background, surroundings and immediate needs in simple terms. The `requires` column lists FF items the can-do depends on (these are prereqs of the can-do).

Id pattern: `fr.cando.<skill>.<milestone>.<n>`; skills abbreviated LIS, REA, SPI, SPP, WRI, WRP, MED, ONL (WRI = written_interaction). Checkpoints are app-run performance tasks.

| id | skill | milestone | d | can-do (own wording) | checkpoint | requires |
|---|---|---|---|---|---|---|
| fr.cando.LIS.A1.1 | listening | A1 | 10 | Recognise greetings, numbers, prices and spelled names at slow, clear speed | 10 audio items, 8 right; numbers up to 100 dictated | FF010, FF061 |
| fr.cando.LIS.A1.2 | listening | A1 | 18 | Follow a short, slow instruction or question about personal details | 6 short clips (about 3 s), 5 right; 80 wpm speech (UNVERIFIED rate) | FF090, FF002 |
| fr.cando.LIS.A2.1 | listening | A2 | 28 | Get the gist of short announcements and simple dialogues (shop, station, café) | 5 clips of 30–45 s, gist plus 2 details each, 70% | FF011, FF079 |
| fr.cando.LIS.A2.2 | listening | A2 | 36 | Follow a clearly spoken short story in the past with a replay | 60-s clip, 4 questions, 65%, 1 replay | FF015, FF019 |
| fr.cando.REA.A1.1 | reading | A1 | 10 | Read signs, menus and short labels | 10 items, 8 right | FF066, FF009 |
| fr.cando.REA.A1.2 | reading | A1 | 20 | Understand a short personal message (about 40 words) | 4 questions, 3 right | FF003, FF052 |
| fr.cando.REA.A2.1 | reading | A2 | 30 | Understand a short text about daily life and find specific information (timetable, advert) | 150 words, 5 questions, 70%; about 80 wpm (UNVERIFIED) | FF079, FF012 |
| fr.cando.REA.A2.2 | reading | A2 | 38 | Follow a short narrative or email in the past | 200 words, 70%, at most 6 look-ups | FF020 |
| fr.cando.SPI.A1.1 | spoken_interaction | A1 | 12 | Greet, introduce yourself, ask and answer where someone lives and works | 2-min scripted exchange with an LLM partner, 6 turns | FF062, FF002, FF090 |
| fr.cando.SPI.A1.2 | spoken_interaction | A1 | 22 | Order, ask a price, ask for repetition | 4-turn café/shop role-play | FF072, FF099, FF010 |
| fr.cando.SPI.A2.1 | spoken_interaction | A2 | 30 | Handle a short routine exchange (directions, booking, phone basics) | 6-turn role-play, 3 repair attempts allowed | FF079, FF026, FF006 |
| fr.cando.SPI.A2.2 | spoken_interaction | A2 | 38 | Invite, accept, refuse and make plans | 6-turn role-play with one unexpected turn | FF021, FF026 |
| fr.cando.SPP.A1.1 | spoken_production | A1 | 12 | Say who you are, where you live, your family in simple sentences | 60 s monologue, 6 sentences | FF070, FF003, FF041 |
| fr.cando.SPP.A1.2 | spoken_production | A1 | 22 | Describe a daily routine or surroundings with simple linked sentences | 60 s, uses et/mais/parce que | FF029, FF045 |
| fr.cando.SPP.A2.1 | spoken_production | A2 | 33 | Tell what you did at the weekend | 90 s, PC with at least 4 verbs, 2 time markers | FF015, FF017, FF014 |
| fr.cando.SPP.A2.2 | spoken_production | A2 | 38 | Describe your childhood or a past habit and give a short opinion | 90 s, imparfait and one reason | FF019, FF045 |
| fr.cando.WRI.A1.1 | written_interaction | A1 | 14 | Fill a form and write a short message with greetings | 30 words, form fields correct | FF094, FF061 |
| fr.cando.WRI.A2.1 | written_interaction | A2 | 33 | Write a short email to invite, thank or ask for information | 60–80 words, formal/informal consistent | FF065, FF026 |
| fr.cando.WRP.A1.1 | written_production | A1 | 18 | Write 5 sentences about yourself | 5 sentences, agreement and accents mostly right (error rate under 20 per 100 words, UNVERIFIED target) | FF003, FF082, FF094 |
| fr.cando.WRP.A2.1 | written_production | A2 | 36 | Write a short paragraph of linked sentences in the past | 100 words, PC and imparfait, 4 connectors | FF020, FF047 |
| fr.cando.MED.A1.1 | mediation | A1 | 14 | Relay a name, number or one-line fact between French and another language | 5 items, 4 right | FF010 |
| fr.cando.MED.A2.1 | mediation | A2 | 32 | Relay the gist of a short notice or message to a person who does not read French | 60-word text, 3 key facts conveyed in EN/DE/ZH | FF079, FF011 |
| fr.cando.ONL.A1.1 | online_interaction | A1 | 14 | Post a short greeting or reaction in a chat | 3 messages | FF061 |
| fr.cando.ONL.A2.1 | online_interaction | A2 | 32 | Exchange short messages to arrange a meeting | 6-message chat with the LLM partner, tu/vous consistent | FF063, FF021 |

B1–C1 can-dos are generated from W10 section 1.2 with the same id pattern and the extra skill rows for mediation and online interaction (UNVERIFIED; CV not opened).


---

## 2. Foundation grammar syllabus (104 points, FF001–FF104)

Same columns as W10 section 2 plus the graph fields. `difficulty` 0–100; `cefr milestone` = the nearest milestone label (a label, not a gate); `prereqs` = IDs that should be known (K ≥ 0.6) before the item appears; `spiralOf` = the earlier, shallower pass of the same topic. Items with `spiralOf = -` are first passes. Each foundation point has deeper passes in W10 (Appendix A lists their `spiralOf` links back here and section 7 shows the chains). Priority tags A/B/C from W10 are not repeated here: for a B1 learner all FF points are probed, not taught (section 6). Examples and errors are my own, UNVERIFIED. FF ids are generated in the order of the cluster list VB, NU, PT, FU, SJ, CD, PR, RL, PS, PP, NM, CN, DR, MR, NG, GR, RG, AR, PV, AJ, SX, OR, MD.

| id | key | cluster | cefr milestone | difficulty | point | example pattern | common error (L1) | prereqs | spiralOf |
|---|---|---|---|---|---|---|---|---|---|
| FF001 | vb.pron | VB | A1 | 9 | Subject pronouns je tu il elle on nous vous ils elles; tu vs vous | Tu es / Vous êtes | vous to friends or tu to strangers (DE du/Sie helps, EN does not) | - | - |
| FF002 | vb.etre_avoir | VB | A1 | 11 | être and avoir, present | Je suis / j'ai | age with être: *je suis 20 ans* (EN, DE) | FF001 | - |
| FF003 | vb.er | VB | A1 | 13 | Regular -er verbs, present (e, es, e, ons, ez, ent) | Je parle, ils parlent | pronouncing silent -ent (EN, DE) | FF002 | - |
| FF004 | vb.irreg1 | VB | A1 | 17 | Core irregulars: aller, faire, venir, prendre, vouloir, pouvoir | Je vais, il fait, ils viennent | regularising: *il va*→*il alle* is rare; typical *vous faisez* | FF003 | - |
| FF005 | vb.ir_re | VB | A1 | 19 | Regular -ir (finir, -iss-) and -re (vendre, attendre) present | Il finit / nous finissons / il vend | dropping -iss- in plural (both) | FF003 | - |
| FF006 | vb.imp | VB | A2 | 26 | Imperative: tu/nous/vous forms; -er drops -s; être/avoir irregular | Parle ! Ne parle pas. Sois gentil. | *parles !* (EN, DE keep -s) | FF003, FF004 | - |
| FF007 | vb.irreg2 | VB | A2 | 30 | More irregulars: dire, voir, savoir, devoir, mettre, partir/sortir/dormir, lire, écrire, boire, connaître, croire | Je dis / vous dites / nous voyons | vous *disez*, *vous faites* forms (both) | FF004, FF005 | FF004 |
| FF008 | vb.spell | VB | A2 | 33 | Spelling-change -er verbs: -cer/-ger, -yer, appeler/jeter, acheter/lever, préférer | Nous mangeons; je paie/paye; j'appelle; j'achète | *j'apelle*, *nous mangons* (both) | FF003 | FF003 |
| FF009 | nu.0_20 | NU | A1 | 6 | Numbers 0–20 | un, deux … vingt | none; pronunciation of cinq/six/huit/dix is the issue | - | - |
| FF010 | nu.to100 | NU | A1 | 12 | Numbers 21–100 incl. 70/80/90 | soixante-dix, quatre-vingt-douze | *septante* outside CH/BE; vigesimal logic (EN, DE; ZH decimal is easier) | FF009 | - |
| FF011 | nu.time_date | NU | A1 | 15 | Days, months, dates, clock time (24 h and 12 h) | Il est huit heures et quart; le 3 mars | dates written *3. März*-style; days lowercase (both) | FF009 | - |
| FF012 | nu.big | NU | A2 | 29 | Numbers above 100, ordinals, prices, percentages, fractions | mille deux cents; le deuxième; 15 % | *deux cent* + s rule; billion vs milliard (EN) | FF010 | - |
| FF013 | pt.passe_recent | PT | A2 | 27 | Passé récent venir de + inf | Je viens de manger. | *je viens zu essen* (DE) none | FF004, FF058 | - |
| FF014 | pt.time_markers | PT | A2 | 29 | Past time markers hier, la semaine dernière, il y a trois jours | Hier, j'ai travaillé. | *il y a* vs *pour* (EN 'for') | FF011 | - |
| FF015 | pt.pc_avoir | PT | A2 | 28 | Passé composé with avoir (regular participles -é, -i, -u) | J'ai mangé, il a fini, ils ont vendu | using present (both) | FF002, FF003 | - |
| FF016 | pt.pc_irreg | PT | A2 | 31 | Irregular participles: fait, pris, mis, eu, été, vu, dit, écrit, lu, bu, voulu, pu | J'ai fait, il a pris | *j'ai prendu* (both) | FF015, FF007 | FF015 |
| FF017 | pt.pc_etre | PT | A2 | 32 | Passé composé with être (aller, venir, arriver, partir, rester, tomber…) and reflexives | Elle est allée; je me suis levé | avoir for movement (EN) | FF015, FF004 | FF015 |
| FF018 | pt.pc_neg_adv | PT | A2 | 33 | Negation and adverb placement in PC | Je n'ai pas vu; j'ai déjà fini | *je n'ai vu pas* (EN) | FF015, FF054 | FF015 |
| FF019 | pt.imp | PT | A2 | 34 | Imparfait: formation (nous-stem + -ais…) and description/habit | Quand j'étais petit, je jouais. | PC for habit (DE Perfekt) | FF004, FF002 | - |
| FF020 | pt.pc_vs_imp | PT | A2 | 38 | First contrast PC vs imparfait | Il pleuvait quand je suis sorti. | one tense for all (both) | FF015, FF019 | FF019 |
| FF021 | fu.proche | FU | A1 | 20 | Futur proche aller + inf | Je vais partir. | none | FF004 | - |
| FF022 | fu.markers | FU | A2 | 24 | Future time markers demain, la semaine prochaine, dans deux jours | Dans deux jours, je pars. | *in two days* as *en* (EN, DE) | FF011, FF021 | FF021 |
| FF023 | fu.simple | FU | A2 | 35 | Futur simple: regular and être/avoir/aller/faire | Je ferai, il sera | present for future (both) | FF007 | FF021 |
| FF024 | sj.il_faut_inf | SJ | A2 | 26 | il faut + infinitive, il vaut mieux + infinitive | Il faut partir. | *il faut zu* (DE) | FF099 | - |
| FF025 | sj.il_faut_que_recog | SJ | A2 | 38 | Recognition only: il faut que + subjunctive in fixed chunks | Il faut que j'y aille. | reading subjunctive as odd present (both) | FF024, FF007 | FF024 |
| FF026 | cd.polite | CD | A2 | 25 | Politeness je voudrais / j'aimerais / pourriez-vous (chunks) | Je voudrais un café. | *je veux* too blunt (both) | FF099 | - |
| FF027 | cd.si_present | CD | A2 | 37 | si + présent → futur proche/impératif | Si tu veux, on y va. | *si tu viendras* (both) | FF021, FF003 | FF021 |
| FF028 | pr.tonic | PR | A1 | 18 | Stressed pronouns moi/toi/lui… | C'est moi; avec toi | *c'est je* (both) | FF001 | - |
| FF029 | pr.reflexive | PR | A1 | 24 | Reflexive verbs in the present (se lever, s'appeler) | Je m'appelle; il se lève | missing pronoun (EN) | FF003, FF001 | - |
| FF030 | pr.cod | PR | A2 | 29 | Direct object pronouns le/la/les, me/te | Je le vois | EN postposition; DE case instinct (both) | FF004, FF066 | - |
| FF031 | pr.coi | PR | A2 | 32 | Indirect object pronouns lui/leur, me/te/nous/vous | Je lui parle | *je parle à il* (both) | FF030 | FF030 |
| FF032 | pr.y_en | PR | A2 | 34 | y and en (place, quantity) | J'y vais; j'en veux | omitting en: *j'ai trois* (EN) | FF030, FF079 | FF030 |
| FF033 | pr.imp | PR | A2 | 35 | Imperative with pronouns (donne-le-moi, vas-y) | Donne-le-moi ! | *me le donne !* (both) | FF006, FF030 | FF006 |
| FF034 | pr.neg_pc | PR | A2 | 36 | Pronouns with negation and PC | Je ne l'ai pas vu. | *j'ai le vu* (EN) | FF030, FF015, FF054 | FF030 |
| FF035 | rl.ou | RL | A2 | 27 | Relative où (place/time) | La ville où j'habite | *la ville quand* (both) | FF066, FF079 | - |
| FF036 | rl.qui_que | RL | A2 | 32 | Relative qui/que by function | L'homme qui parle / que je vois | qui vs que by person (EN 'who') | FF003, FF066, FF091 | FF035 |
| FF037 | ps.on | PS | A2 | 27 | on = people/we/one (impersonal) | On parle français ici. | *man* mapped to *on* is right (DE ok), EN 'they/people' | FF001 | - |
| FF038 | ps.etre_ptc | PS | A2 | 36 | être + participle as a state (la porte est fermée) | Le magasin est ouvert. | agreement missing (EN) | FF002, FF082, FF015 | - |
| FF039 | pp.etre_agree | PP | A2 | 34 | Agreement of participle with être subject | Elles sont parties. | no agreement (both) | FF017, FF082 | FF082 |
| FF040 | pp.avoir_inv | PP | A2 | 36 | Default: no agreement with avoir (j'ai mangé); preview of preceding-COD agreement | Elle a mangé; la pomme qu'elle a mangée | over- or no agreement (both) | FF015 | FF015 |
| FF041 | nm.nat_prof | NM | A1 | 20 | Nationalities and professions (-ien/-ienne, -eur/-euse, -er/-ère) | Il est italien, elle est italienne | capitalised nationality adjectives (EN, DE) | FF067 | - |
| FF042 | nm.adv_ment | NM | A2 | 32 | -ment adverbs from adjectives | lent → lentement | *rapidly*-style *rapide-ment* (EN) | FF083 | FF083 |
| FF043 | nm.prefix | NM | A2 | 39 | Prefix re-/dé-/in- and word families | faire/refaire/défaire | false cognate prefix meanings (EN) | FF003 | - |
| FF044 | cn.et_ou_mais | CN | A1 | 9 | et, ou, mais | Je veux du thé mais il n'y en a pas. | none | - | - |
| FF045 | cn.parce_que | CN | A1 | 14 | parce que / pourquoi | Je reste parce que je suis fatigué. | *weil*+V-final (DE) | FF044 | FF044 |
| FF046 | cn.alors_donc | CN | A1 | 18 | alors, donc, puis, ensuite | Il pleut, donc je reste. | none | FF044 | FF044 |
| FF047 | cn.sequence | CN | A2 | 22 | d'abord, ensuite, après, avant, enfin | D'abord, je mange. | none | FF011 | - |
| FF048 | cn.pour_inf | CN | A2 | 27 | pour + infinitive (purpose) | Je viens pour aider. | *pour zu* (DE) | FF058 | - |
| FF049 | cn.quand_si | CN | A2 | 30 | quand / si / pendant que + présent | Quand il pleut, je reste. | future after quand (both) | FF003 | FF047 |
| FF050 | dr.dire_que | DR | A2 | 30 | dire que / penser que + present (no tense shift yet) | Il dit qu'il vient. | Konjunktiv I habit (DE) | FF091 | - |
| FF051 | dr.demander_si | DR | A2 | 36 | demander si; indirect question without inversion | Il demande si tu viens. | *il demande est-ce que* (EN, DE) | FF050, FF090 | FF050 |
| FF052 | mr.presentatif | MR | A1 | 10 | c'est / ce sont / voici / voilà; il est vs c'est (basic) | C'est un ami. Voilà mon frère. | *il est un ami* (EN) | FF002 | - |
| FF053 | mr.moi_je | MR | A2 | 26 | Moi, je … ; dislocation in speech | Moi, j'aime ça. | none | FF028 | FF028 |
| FF054 | ng.pas | NG | A1 | 12 | ne … pas, with ne-drop awareness | Je ne sais pas / chais pas | omitting ne in writing (both) | FF002 | - |
| FF055 | ng.pas_de | NG | A1 | 16 | pas de/d' after negation | Je n'ai pas de frère. | *pas un frère* (both) | FF054, FF072 | FF054 |
| FF056 | ng.plus_jamais | NG | A2 | 27 | ne … plus / jamais / rien / personne | Je ne vois personne. | word order with PC (both) | FF054 | FF054 |
| FF057 | ng.si | NG | A2 | 33 | oui / non / si | Tu ne viens pas ? Si. | answering oui/ja (both) | FF054 | FF054 |
| FF058 | gr.inf | GR | A1 | 18 | Infinitive after aimer, vouloir, pouvoir, aller | J'aime danser. | gerund in EN: *j'aime dansant* (EN) | FF003 | - |
| FF059 | gr.avant_de | GR | A2 | 33 | avant de / sans / pour + infinitive | Avant de partir, … | *avant je pars* (EN, DE) | FF058, FF076 | FF058 |
| FF060 | gr.periphrase | GR | A2 | 35 | être en train de, commencer à, finir de | Il est en train de manger. | *commencer manger* (EN) | FF058 | FF058 |
| FF061 | rg.greetings | RG | A1 | 8 | Greetings, thanks, apologies, farewells | Bonjour, merci, au revoir | none | - | - |
| FF062 | rg.tu_vous | RG | A1 | 9 | tu/vous choice in speech | Tu viens ? / Vous venez ? | wrong vous (both) | FF001 | FF061 |
| FF063 | rg.on_ca | RG | A2 | 26 | Informal markers: on, ça, salut, ben | On y va ? Ça va ? | none | FF037 | FF037 |
| FF064 | rg.spoken_recog | RG | A2 | 30 | Recognising spoken reductions: c'est, j'sais pas, y a, t'as | chais pas | hearing nothing (both) | FF090 | - |
| FF065 | rg.polite_mail | RG | A2 | 33 | Formulae for short messages and emails (Cher/Chère, Cordialement) | Bien cordialement, | Dear→Cher; Sehr geehrte | FF026, FF062 | FF061 |
| FF066 | ar.def_indef | AR | A1 | 8 | le/la/l'/les and un/une/des | le livre, une maison | article omission (EN: 'I like music') | - | - |
| FF067 | ar.gender | AR | A1 | 14 | Gender of nouns: learn with article; common suffix cues | la nation, le jardin, la table | gender differs from DE: le soleil/die Sonne | FF066 | - |
| FF068 | ar.plural | AR | A1 | 16 | Noun plurals: +s, unchanged -s/-x/-z, -eau/-eu +x, -al → -aux, irregulars | un cheval → des chevaux | *journals* (EN) | FF066 | - |
| FF069 | ar.contr | AR | A1 | 17 | Contractions à+le=au, à+les=aux, de+le=du, de+les=des | Je vais au marché | *à le* (EN, DE) | FF066, FF076 | FF066 |
| FF070 | ar.poss | AR | A1 | 18 | Possessives mon/ma/mes … (mon before vowel) | mon amie, ses amis | son/sa follows the noun, not the owner (EN his/her, DE sein/ihr) | FF066 | - |
| FF071 | ar.dem | AR | A1 | 19 | Demonstratives ce/cet/cette/ces | cet homme, cette femme | ce before vowel (both) | FF066 | - |
| FF072 | ar.part | AR | A1 | 20 | Partitive du/de la/de l'/des | Je mange du pain | omission: *je mange pain* (EN) | FF066, FF069 | FF066 |
| FF073 | ar.de_neg | AR | A2 | 28 | de after negation and quantity (pas de, beaucoup de) | Je n'ai pas de frère; beaucoup de gens | *beaucoup des* (EN, DE) | FF072, FF055 | FF055 |
| FF074 | ar.generic | AR | A2 | 30 | Articles for generalisation, languages, countries, days | J'aime le café; le lundi | omission (EN) | FF066, FF072 | FF072 |
| FF075 | ar.quant | AR | A2 | 31 | Quantifiers tout/chaque/plusieurs/quelques/un peu de/assez de | tous les jours; plusieurs amis | tout/tous mix (both) | FF073 | FF073 |
| FF076 | pv.prep_basic | PV | A1 | 12 | à, de, en, dans, sur, sous, chez, avec, pour, par | dans la rue; chez moi | *in* mapped to dans/en (EN) | - | - |
| FF077 | pv.cities | PV | A1 | 18 | à + city; en/au/aux + country | à Paris, en France, au Canada | gender of country (both) | FF076 | FF076 |
| FF078 | pv.transport | PV | A1 | 22 | Transport: en train, à pied, à vélo | en bus, à pied | *par train* (EN, DE) | FF076 | FF076 |
| FF079 | pv.place | PV | A2 | 24 | près de, à côté de, en face de, jusqu'à, à droite | À côté de la gare | *next of* (EN) | FF076 | FF076 |
| FF080 | pv.time | PV | A2 | 30 | à, en, dans, pendant, depuis, il y a (time) | depuis deux ans | *depuis* + PC (both) | FF076, FF011 | FF076 |
| FF081 | pv.verb_prep | PV | A2 | 34 | Verb + preposition: penser à, parler de, jouer à/de, habiter à | Je pense à toi. | *penser sur* (DE) | FF076, FF003 | FF076 |
| FF082 | aj.agree | AJ | A1 | 15 | Adjective agreement (feminine -e, plural -s) | un grand garçon, une grande fille | no agreement (EN) | FF067 | - |
| FF083 | aj.irreg_f | AJ | A1 | 21 | Irregular feminines: -eux/-euse, -er/-ère, -if/-ive, -el/-elle, beau/belle | heureux/heureuse; blanc/blanche | *un belle* (both) | FF082 | FF082 |
| FF084 | aj.pos | AJ | A1 | 22 | Adjective position: most after the noun; BAGS before | une voiture rouge; un petit chat | EN pre-noun order (EN) | FF082 | - |
| FF085 | aj.adv | AJ | A2 | 28 | Adverbs of degree and manner (très, trop, assez, bien, mal, vite) | Il parle très vite | *bon* for *bien* (EN, DE gut) | FF082 | - |
| FF086 | aj.comp | AJ | A2 | 30 | Comparatives plus/moins/aussi … que | plus grand que | *plus bon* (both) | FF082 | - |
| FF087 | aj.super | AJ | A2 | 34 | Superlatives; meilleur vs mieux | le plus grand; il chante mieux | meilleur/mieux (both) | FF086 | FF086 |
| FF088 | sx.svo | SX | A1 | 7 | Basic word order SVO | Je mange une pomme. | none | - | - |
| FF089 | sx.il_y_a | SX | A1 | 13 | il y a, voici/voilà | Il y a un café ici. | *es gibt* mapped as *il donne* (DE) | FF002 | - |
| FF090 | sx.q | SX | A1 | 14 | Questions: intonation, est-ce que, question words | Où habites-tu ? Est-ce que tu viens ? | verb-final or EN do-support (both) | FF002, FF088 | - |
| FF091 | sx.que_clause | SX | A2 | 33 | Subordinate clause with que, normal order | Je pense que c'est bien. | verb-final (DE) | FF003, FF088 | FF088 |
| FF092 | sx.inv_chunk | SX | A2 | 35 | Inversion in fixed question chunks (Parlez-vous…? Quel âge as-tu ?) | Avez-vous une réservation ? | no hyphen (both) | FF090 | FF090 |
| FF093 | or.alphabet | OR | A1 | 6 | Alphabet, spelling aloud, capitalisation | A comme Anne | none | - | - |
| FF094 | or.accents | OR | A1 | 11 | Accents and cédille: é è ê à ù ç ï ë | élève, français | missing accents (EN) | FF093 | FF093 |
| FF095 | or.sound_spelling | OR | A1 | 13 | Core sound–spelling correspondences (see FP) | ou, oi, au, eau, ch, gn | reading as English/German (both) | FF093, FP01 | - |
| FF096 | or.elision | OR | A1 | 19 | Elision and apostrophe l', j', d', qu', n' | l'ami, qu'est-ce que | *le ami* (both) | FF066 | - |
| FF097 | or.punct | OR | A2 | 28 | Punctuation: spaces before : ; ? !, guillemets, lowercase days/months | Il a dit : « oui ». | English punctuation (both) | FF093 | - |
| FF098 | or.homophones | OR | A2 | 30 | Core homophones a/à, et/est, ou/où, son/sont, on/ont | Il a un chat / Il va à Paris | *a/à* swaps (both) | FF094, FF002 | FF094 |
| FF099 | md.vouloir_pouvoir | MD | A1 | 16 | vouloir / pouvoir + infinitive | Je veux manger; tu peux venir ? | none | FF004 | - |
| FF100 | md.aimer | MD | A1 | 15 | aimer / adorer / détester + noun or inf | J'adore le thé. | *j'aime je* (EN) | FF003, FF058 | - |
| FF101 | md.avoir_expr | MD | A1 | 17 | avoir faim/soif/chaud/froid/peur/… ans | J'ai froid. | *je suis froid* (EN, DE) | FF002 | - |
| FF102 | md.weather | MD | A1 | 22 | Weather and impersonal il (il pleut, il fait beau) | Il fait chaud. | none | FF089 | - |
| FF103 | md.devoir_savoir | MD | A2 | 28 | devoir / savoir + infinitive | Je dois partir; je sais nager. | *je kann* (savoir vs pouvoir) (DE, EN) | FF007, FF099 | FF099 |
| FF104 | md.besoin_envie | MD | A2 | 31 | avoir besoin de / avoir envie de | J'ai besoin de dormir. | *besoin to* (EN) | FF103 | FF103 |

---

## 3. Vocabulary foundation and the French inflection engine

### 3.1 Vocabulary bands on the continuous scale
Source and ranking: Lexique 3.83 frequency (film subtitles + books, CC BY-SA 4.0) and FLELex levels, as in W3/W10. Band sizes below are UNVERIFIED estimates; FLE inventories commonly give a few hundred words for A1 and about a thousand cumulative for A2, but I did not check this.

Renumbering to merge with W10 section 3.1 (W10's V0 = ranks 1–1000 and V1 = 1,001–2,500 are replaced):

| Band | Lemma rank | d range | Milestone | Content |
|---|---|---|---|---|
| V-3 | 1–150 | 0–8 | Pre-A1 | function words, pronouns, être/avoir/aller/faire, numbers 0–20, greetings |
| V-2 | 151–600 | 8–22 | A1 | everyday nouns and verbs of the first themes (TH01–TH07) |
| V-1 | 601–1,500 | 22–38 | A2 | everyday life, past/future, health, travel (TH08–TH20) |
| V0 | 1,501–2,500 | 38–46 | B1 | replaces the upper part of W10 V1 |
| V1 | 2,501–3,500 | 46–54 | B1+ | W10 V2 |
| V2 | 3,501–5,000 | 54–64 | B2 | W10 V3 |
| V3 | 5,001–7,000 | 64–74 | B2+ | W10 V4 |
| V4 | 7,001–10,000 | 74–86 | C1 | W10 V5 |
Note the shift: W10 V2 (2,501–3,500), V3, V4, V5 become V1, V2, V3, V4 here. Keep W10's table as the reference for treatment; use the new names in the schema (`fr.vocab.V-2` etc.).

Difficulty of a lexical item: piecewise-linear in log rank with anchors (rank → d): 50 → 2; 150 → 8; 600 → 22; 1,500 → 38; 2,500 → 46; 3,500 → 54; 5,000 → 64; 7,000 → 74; 10,000 → 86; 20,000 → 96. Adjustments: EN-transparent cognate −6 (reading/listening only, not spelling), DE-cognate −3, abstract/formal register +3, polysemous high-frequency verb +3, silent-letter/spelling difficulty +4 for writing only. Per-skill offsets: speaking +4, writing +8 (orthography), listening +2.

Core A1–A2 domains (each a lexical field with cards: noun with gender, 4–6 collocates, one sentence): greetings and politeness; identity (name, age, nationality, job); family and friends; numbers, prices, time, dates; food and drink; shopping and clothes; the house and objects; city, places and directions; transport and travel; school and work; leisure and sport; body and health; weather and seasons; telephone, email and messages; feelings and opinions; basic connectors and question words. Targets (UNVERIFIED): V-2 about 450 lemmas, V-1 about 900 lemmas. Cognate-light cards (EN/DE-transparent words, W10 3.8) start in V-1.

### 3.2 Inflection engine: scope and data model
Purpose: generate every French form the app needs (cards, TTS text, answer checking, error diagnosis) from a lemma lexicon plus rule tables, with exceptions in data. Build once; every spelling and agreement check in the app should call it.

Data per verb lemma: `{lemma, group, aux, pron: bool, stems:{pres_s, pres_p, pres_3p, imp, fut, subj_s, subj_p, pp}, flags:[spell_change, defective, impersonal], transitive: bool}`.
Data per noun: `{lemma, gender m|f|mf, plural, h_aspire: bool, liaison_latent: null|consonant, ipa}`. Per adjective: `{masc, fem, masc_plural, fem_plural, masc_liaison_form (bel/nouvel/vieil/fol/mol), position: pre|post|both, invariable: bool}`.

### 3.3 Verb groups and endings
Groups (traditional): G1 = -er (except aller); G2 = -ir with -issant; G3 = everything else (aller, other -ir, -oir, -re). Engine rule: assign group from the infinitive plus an exceptions list; irregulars carry explicit stems.

Present endings by pattern:
| Pattern | je | tu | il/elle/on | nous | vous | ils/elles | Examples |
|---|---|---|---|---|---|---|---|
| G1 -er | -e | -es | -e | -ons | -ez | -ent | parler: parle, parles, parle, parlons, parlez, parlent |
| G2 -ir | -is | -is | -it | -issons | -issez | -issent | finir: finis, finis, finit, finissons, finissez, finissent |
| G3 -re (regular -dre) | -ds | -ds | -d | -dons | -dez | -dent | vendre: vends, vends, vend, vendons, vendez, vendent |
| G3 -ir "sortir-type" (no -iss-) | -s | -s | -t | -ons | -ez | -ent | partir: pars, pars, part, partons, partez, partent; dormir, sortir, servir, sentir (stem loses last consonant in singular) |
| G3 -ir "ouvrir-type" | -e | -es | -e | -ons | -ez | -ent | ouvrir: ouvre…, offrir, souffrir, couvrir, cueillir |
| G3 -oir | -s/-x | -s/-x | -t | -ons | -ez | -ent (stem change) | pouvoir: peux, peux, peut, pouvons, pouvez, peuvent; vouloir: veux, veux, veut, voulons, voulez, veulent; devoir: dois, dois, doit, devons, devez, doivent; savoir: sais, sais, sait, savons, savez, savent; voir: vois, vois, voit, voyons, voyez, voient; falloir: il faut; valoir: vaux, vaux, vaut… |
| Fully irregular | | | | | | | être: suis, es, est, sommes, êtes, sont; avoir: ai, as, a, avons, avez, ont; aller: vais, vas, va, allons, allez, vont; faire: fais, fais, fait, faisons, faites, font; dire: dis, dis, dit, disons, dites, disent; venir/tenir: viens, viens, vient, venons, venez, viennent; prendre: prends, prends, prend, prenons, prenez, prennent; mettre: mets, mets, met, mettons, mettez, mettent; écrire: écris… écrivons; lire: lis… lisons; boire: bois… buvons… boivent; croire: crois… croyons… croient; connaître: connais, connais, connaît, connaissons…; vivre: vis, vis, vit, vivons… |

First-person -s rule: tu form equals je form except for -er verbs where both are -e/-es, and pouvoir/vouloir/valoir (-x). 3rd plural stem: use for subjonctif (W10 SJ01).

Spelling-change rules for G1 (apply before adding the ending; trigger = the ending starts with a mute-e ending: -e, -es, -ent, and the future/conditional):
| Rule | Verbs | Behaviour |
|---|---|---|
| c → ç before a, o | commencer, placer, lancer | nous commençons, il commençait |
| g → ge before a, o | manger, voyager, ranger | nous mangeons, je mangeais |
| y → i before mute e | payer (optional y), essayer (optional), employer, nettoyer, envoyer | j'emploie, ils emploient; futur j'emploierai |
| consonant doubling | appeler, jeter, projeter, rappeler | j'appelle, nous appelons; futur j'appellerai |
| e → è | acheter, lever, mener, peser, geler, peler, modeler | j'achète, nous achetons; futur j'achèterai |
| é → è (present only) | préférer, espérer, répéter, célébrer, posséder | je préfère, nous préférons; futur je préférerai (standard), conditional likewise |
| -ier verbs | étudier, crier | nous étudiions (double i in imparfait/subjunctive) |
| -ayer/-oyer/-uyer | | as y → i |
| Verbs in -eler/-eter in the e → è group | geler, acheter, haleter, peler, modeler, marteler | exceptions to doubling |

### 3.4 Other tense stems and endings
- Imparfait: stem = present nous-form minus -ons; endings -ais, -ais, -ait, -ions, -iez, -aient; exception: être → ét-. Spelling rules as 3.3 (nous mangions, je mangeais; nous commencions, je commençais; -ier doubles i).
- Futur simple and conditionnel présent: stem = infinitive (drop final -e of -re verbs: vendre → vendr-); futur endings -ai, -as, -a, -ons, -ez, -ont; conditionnel endings = imparfait endings. Irregular stems: être ser-, avoir aur-, aller ir-, faire fer-, voir verr-, envoyer enverr-, pouvoir pourr-, vouloir voudr-, devoir devr-, savoir saur-, venir/tenir viendr-/tiendr-, falloir faudr-, valoir vaudr-, courir courr-, mourir mourr-, recevoir recevr-, cueillir cueiller-, pleuvoir pleuvr-. G1 spelling-change verbs apply the rules above (achèter-, appeller-, emploier-); payer allows paier-/payer-.
- Subjonctif présent: stem = ils-present stem + -e, -es, -e, -ions, -iez, -ent; irregular stems: être (sois, sois, soit, soyons, soyez, soient), avoir (aie, aies, ait, ayons, ayez, aient), aller (aille…, allions, alliez), faire (fasse…), pouvoir (puisse…), savoir (sache…), vouloir (veuille…, voulions), valoir (vaille), falloir (faille), pleuvoir (pleuve); nous/vous forms equal the imparfait for regular verbs (que nous parlions).
- Impératif: tu/nous/vous forms of the present; -er and ouvrir-type verbs drop the -s of tu (parle, ouvre; before y/en the -s returns: parles-en, vas-y); être: sois, soyons, soyez; avoir: aie, ayons, ayez; savoir: sache, sachons, sachez; vouloir: veuille (rare).
- Gérondif/participe présent: nous-stem + -ant (parlant); irregular: être étant, avoir ayant, savoir sachant; gérondif = en + participe présent.
- Passé composé = aux (present) + participle. Participle formation: G1 -é (parlé); G2 -i (fini); G3 -ir -i (dormi, parti, sorti, servi) but venu, tenu, ouvert, offert, couvert, souffert, mort, couru, cueilli; -dre -u (vendu, attendu, perdu, répondu, entendu, rendu); -oir: voulu, pu, su, dû (dû/due/dus/dues), reçu, valu, fallu; irregular: été, eu, fait, dit, écrit, lu, vu, bu, cru, vécu, suivi, connu, pris, mis, né, plu (plaire), conduit, craint, peint, ri, appris, compris, produit.

### 3.5 Auxiliary selection (passé composé and all compound tenses)
Decision order:
1. Every pronominal (reflexive, reciprocal, intrinsically pronominal) verb → être.
2. The "list" verbs, intransitive use → être: aller, venir, revenir, devenir, arriver, partir, entrer, rentrer, sortir, monter, descendre, passer, retourner, tomber, rester, naître, mourir, (décéder).
3. If monter, descendre, sortir, rentrer, retourner or passer take a direct object → avoir (J'ai sorti la voiture; elle a monté les valises); descendre a rue/escalier uses avoir; passer + time or someone uses avoir.
4. All other verbs, all transitive verbs, être and avoir themselves → avoir (j'ai été, j'ai eu).
5. Some verbs differ by sense or variety: courir, vivre, paraître, disparaître, demeurer, rester variants; the lexicon carries an explicit `aux` per sense.
Engine: `aux = "être" if pron or (lemma in LIST_ETRE and not has_COD) else "avoir"`; the lexicon stores `aux_by_sense` for exceptions.

### 3.6 Past participle agreement (links PP01–PP06, FF with PP)
Decision tree, in this order:
1. Auxiliary être (non-pronominal) → agree with the subject in gender and number (elle est partie; ils sont arrivés).
2. Pronominal verb → if the reflexive pronoun is the direct object, agree with it (elle s'est lavée); if it is an indirect object, or a direct object follows the verb, no agreement (elle s'est lavé les mains; ils se sont parlé; elles se sont téléphoné); intrinsically pronominal verbs agree with the subject (elle s'est évanouie), except se rendre compte, se plaire, se complaire, s'en vouloir etc. (invariable; lexicon flag).
3. Auxiliary avoir → agree with a direct object that precedes the verb: the clitics le/la/l'/les/me/te/nous/vous (as COD), the relative que (agrees with its antecedent), an interrogative or exclamative phrase (quelle robe as-tu achetée ?), but never with en (invariable) and never with a following COD.
4. Impersonal verbs and verbs with measure complements (coûter, valoir, peser, courir, vivre) → invariable (les euros que ça a coûté).
5. Faire + infinitive → participle invariable (la robe qu'elle s'est fait faire); laisser + infinitive is treated as in rule 6 (agree only when the preceding COD is the object of the participle's own verb); both points are UNVERIFIED nuances.
6. Participle followed by an infinitive: agree if the preceding COD is the object of the participle's verb and the logical subject of the infinitive (la femme que j'ai vue partir), not if it is the object of the infinitive (les chansons que j'ai entendu chanter).
Display output must include the agreement suffix as a separate token so error diagnosis can highlight it (-e, -s, -es). UNVERIFIED nuances: rules 2 and 5 contain exceptions; test the engine on a corpus.

### 3.7 Gender and number: nouns, adjectives, determiners
Nouns: plural +s; unchanged if ending -s, -x, -z; -eau, -au, -eu → +x (exceptions landau, sarrau, bleu, pneu, émeu, lieu (poisson), +s); -al → -aux (exceptions bal, carnaval, chacal, festival, récital, régal, cérémonial +s); -ail → -ails, with the seven exceptions bail, corail, émail, soupirail, travail, vantail, vitrail → -aux; -ou → +s except bijou, caillou, chou, genou, hibou, joujou, pou → +x; irregular: œil → yeux, ciel → cieux, monsieur → messieurs, madame → mesdames, mademoiselle → mesdemoiselles, os [os] → os [o], œuf [œf] → œufs [ø], bœuf → bœufs [bø]. Gender of nouns is stored per lemma; for derived nouns use the suffix table (-tion, -sion, -té, -ure, -ance, -ence, -eur (abstract) → mostly f; -ment, -age, -isme, -eau, -ier → mostly m), with the exceptions list.

Adjective feminine (apply in order; first match wins): 
| Masculine ending | Feminine | Examples |
|---|---|---|
| -e | same | rouge, jeune |
| -é | -ée | fatigué → fatiguée |
| -er | -ère | premier → première |
| -et | -ète (few: complet, incomplet, concret, discret, inquiet, secret, replet) / -ette (most: net, muet, violet) | complète; nette |
| -el, -eil | -elle, -eille | cruel → cruelle |
| -en, -on | -enne, -onne | ancien → ancienne; bon → bonne |
| -in, -un (some) | -ine, -une | voisin → voisine; brun → brune |
| -an | -ane (few) / -anne | paysan → paysanne; persan → persane |
| -eux | -euse | heureux → heureuse (exceptions doux douce, faux fausse, roux rousse) |
| -eur (from verb) | -euse | trompeur → trompeuse |
| -teur | -trice | créateur → créatrice |
| -eur (comparatives) | -eure | meilleur → meilleure, supérieur → supérieure |
| -f | -ve | neuf → neuve, actif → active |
| -x | -se | jaloux → jalouse |
| -s | -se | gris → grise; bas → basse; gros → grosse (doubling) |
| -c | -che / -que | blanc → blanche, sec → sèche; public → publique, grec → grecque, turc → turque |
| -gu | -guë (reform spelling -gue) | aigu → aiguë |
| irregular | | beau → belle, nouveau → nouvelle, fou → folle, mou → molle, vieux → vieille, long → longue, favori → favorite, frais → fraîche, gentil → gentille, tout → toute, malin → maligne |
Before a masculine noun starting with a vowel or mute h: beau → bel, nouveau → nouvel, vieux → vieil, fou → fol, mou → mol (bel homme, vieil ami).
Adjective plural: +s; unchanged if -s/-x; -eau → -eaux; -al → -aux (exceptions banal, fatal, final, natal, naval, glacial, bancal, tonal, +s); bleu → bleus. Colour adjectives derived from nouns are invariable (orange, marron; but rose and mauve vary); compound colours invariable (vert foncé).
Position: BAGS (beauty, age, goodness, size) typically before: beau, joli, jeune, vieux, nouveau, bon, mauvais, grand, petit, gros, long, haut; others after; meaning change pairs (ancien, propre, cher, grand, pauvre) in the lexicon flag `position: both` with two senses.
Determiners: definite le/la/l'/les (l' before vowel or mute h); contractions à+le=au, à+les=aux, de+le=du, de+les=des (not with la/l'); indefinite un/une/des; partitive du/de la/de l'/des (→ de/d' after negation and quantity); possessives mon/ma/mes, ton/ta/tes, son/sa/ses, notre/nos, votre/vos, leur/leurs (ma/ta/sa → mon/ton/son before a vowel or mute h: mon amie); demonstratives ce/cet/cette/ces (cet before vowel or mute h masculine); interrogative quel/quelle/quels/quelles; tout/toute/tous/toutes; number agreement: vingt and cent take -s only when multiplied and not followed by another number (quatre-vingts, quatre-vingt-deux; deux cents, deux cent trois); mille invariable; million/milliard take -s.

### 3.8 Elision, contraction, liaison and display (for TTS and rendering)
Elision (written apostrophe; spoken as a resyllabified vowel-initial group): the words le, la, je, me, te, se, ce, ne, de, que, si (only before il/ils: s'il), jusque, lorsque, puisque, quoique (and presque in presqu'île, quelque in quelqu'un) lose the vowel before a word starting with a vowel or mute h. Not before h aspiré (le haricot, la honte, le héros, le hibou, le huit, le onze, le oui, la hache, le hasard, le handicap, le hockey) or before a few vowel-initial exceptions (le onze, le oui, le yaourt, le uhlan).
Display rules: use the typographic apostrophe ’ consistently (UNVERIFIED preference); hyphenation: inversion (a-t-il, va-t-elle: t euphonique between vowel-ending verb and il/elle/on), imperative with pronouns (donne-le-moi), compound numbers below 100 (vingt-deux, quatre-vingt-dix-sept; with et: vingt et un, trente et un; reform allows hyphens everywhere, UNVERIFIED); spaces before ; : ! ? and inside « ».
Contractions: au, aux, du, des as in 3.7; du/des never contract before a vowel with l'.
h: the lexicon flag `h_aspire` blocks elision and liaison (les haricots [le aʁiko]; les héros [le eʁo] vs les hommes [lez ɔm]).

Liaison engine. Each word carries `liaison_latent` (the consonant that appears before a vowel): s/x/z → /z/; d → /t/; t → /t/; n → /n/ (with denasalisation of un, bon, mon, ton, son, aucun, rien in some cases: un ami [œ̃nami], bon ami [bɔnami], mon ami [mɔnami]); r → /ʁ/ (premier, dernier, léger; facultative); g → /k/ (long hiver, old/formal); p → /p/ (trop, beaucoup, coup). Cases:
| Class | Rule | Examples | Action |
|---|---|---|---|
| Obligatoire | determiner + noun/adjective; pronoun clitic + verb or other clitic; adjective + noun; monosyllabic preposition + word (dans, en, chez, sans, sous); fixed phrases (tout à coup, de plus en plus, c'est-à-dire, petit à petit, États-Unis) | les amis, un ami, vous avez, ils ont, petit ami, dans un mois, en avion [ɑ̃navjɔ̃] | always insert |
| Interdite | before h aspiré; after et; after a singular noun + verb/adjective (un enfant / est); before oui, onze, huit (les onze, les huit mostly no liaison, UNVERIFIED variation); after non-latent final; between verb and following nominal complement mostly | les héros; et / alors; un enfant / adorable | never insert |
| Facultative | after plural nouns before adjective/verb (les gens ont), after pas, plus, très (formal), after est/sont/était/ont + word; auxiliaries | c'est un homme / important | register parameter: `liaison_level` = none (casual), standard, formal; default standard |
Pipeline: (1) lexicon lookup → latent consonant and h flag per word; (2) syntactic class from tag (spaCy fr or Stanza, W3) to decide class; (3) apply policy; (4) output IPA with ‿ marker for display/phonetic card; (5) for TTS: feed plain text to engines that apply liaison themselves (neural French voices usually do, UNVERIFIED per engine) and use SSML phoneme or alias overrides only to force/suppress at flagged points; log the decision as a `PronunciationTarget` of kind "liaison" so liaison-marking tasks can auto-grade (W10 4.2).
Final-consonant rule for CaReFuL words (c, r, f, l usually pronounced: sac, mer, neuf, sel) with common exceptions (parc, porc, tabac, estomac silent c; -er infinitives silent; clef, nerf, œufs silent f in plural; fils, plus, tous, sens variants): store explicit IPA in the lexicon (Lexique phonology), do not rely on a rule.

### 3.9 Golden tests for the engine (minimum set)
Verb forms: parler (present, imparfait, futur, conditionnel, subj, pp), finir, vendre, partir, ouvrir, aller, être, avoir, faire, pouvoir, vouloir, savoir, venir, prendre, dire, mettre, écrire, boire, manger (nous mangeons/mangeais), commencer (nous commençons/commençais), appeler (j'appelle/j'appellerai), acheter (j'achète/j'achèterai), préférer (je préfère/je préférerai), payer (je paie|paye), envoyer (enverrai), étudier (nous étudiions). Auxiliary and agreement: elle est partie; elles se sont parlé; elle s'est lavée / lavé les mains; la lettre que j'ai écrite; des pommes, j'en ai mangé; les euros que ça a coûté; la femme que j'ai vue partir; les chansons que j'ai entendu chanter. Noun/adjective: un cheval/des chevaux, un journal/des journaux, un bal/des bals, un bijou/des bijoux, un œil/des yeux, un bel homme, un vieil ami, une fille heureuse, un acteur/une actrice, une femme sèche, une amie fatiguée. Elision: l'ami, l'heure, le héros, le huit, qu'il, s'il, jusqu'à, a-t-il. Liaison: les amis [lezami], un ami [œ̃nami], petit ami [pətitami], les haricots [leariko], dans un mois, vous avez [vuzave].


---

## 4. Pronunciation foundations and A1–A2 skills in brief

### 4.1 Sound inventory (standard French, UNVERIFIED against a phonetics source; check with a pronunciation lexicon)
- Oral vowels (12): /i e ɛ a ɑ ɔ o u y ø œ ə/; /ɑ/ merges with /a/ for many speakers (patte/pâte); /ə/ (e muet) is often dropped.
- Nasal vowels (3 in most speakers, 4 historically): /ɑ̃ ɔ̃ ɛ̃/ (+ /œ̃/, merged with /ɛ̃/ for many).
- Semivowels (3): /j w ɥ/.
- Consonants (17 + /ŋ/ in loans): /p b t d k g f v s z ʃ ʒ m n ɲ l ʁ/.
- Syllables are mostly open (CV); no lexical stress; the last syllable of a rhythm group is lengthened (accent final).
- Learner mapping: /y/ and /ø/ are easy from ZH (ü) and DE (ü, ö) but new for EN; /ʁ/ is easy from DE (back r) and new for ZH and EN; nasal vowels, /ɥ/, unaspirated /p t k/ and liaison are new for all three (W10 4.1).

### 4.2 Spelling-to-sound rules (reading is much more regular than spelling; the reverse mapping is not)
| Spelling | Sound | Notes |
|---|---|---|
| a, à, â | /a/ (or /ɑ/) | |
| e (word-final, or before a single consonant + vowel) | /ə/ or silent | je, le; petite = [pətit] or [ptit] |
| é, er/ez final (verbs), et | /e/ | parlé, parler, parlez |
| è, ê, ai, ei, e before two consonants | /ɛ/ | mère, lait, belle |
| i, î, ï, y | /i/ | y between consonants /i/; y before vowel /j/ |
| o, ô, au, eau | /o/ (au/eau always) | o can be /ɔ/ before a pronounced consonant: pomme |
| ou, où, oû | /u/ | |
| u, û | /y/ | |
| eu, œu | /ø/ (open syllable end) or /œ/ (before pronounced consonant) | peu, peur |
| oi, oî | /wa/ | |
| ui | /ɥi/ | |
| an, am, en, em (+ consonant, or final) | /ɑ̃/ | |
| on, om | /ɔ̃/ | |
| in, im, ain, ein, un, um | /ɛ̃/ (un often /œ̃/) | |
| ien | /jɛ̃/ | |
| nasal + n/m or vowel | not nasal | bonne, animal, vienne |
| c before e, i, y; ç | /s/ | ci, ça, cela |
| c elsewhere | /k/ | |
| g before e, i, y | /ʒ/ | |
| g elsewhere; gu before e/i | /g/ | |
| gn | /ɲ/ | |
| ch | /ʃ/ | |
| qu | /k/ | |
| ph | /f/ | |
| h | silent (mute) or blocks liaison (aspirated) | |
| s between vowels | /z/ | rose |
| ss; initial s | /s/ | |
| -tion | /sjɔ̃/ | |
| ill | /ij/ (fille), /il/ (ville, mille, tranquille) | exceptions in lexicon |
| x | /ks/ or /gz/ (examen) or silent in plural/liaison | |
| final consonants | mostly silent except c, r, f, l (CaReFuL) | many exceptions (see 3.8) |
| final -ent in verbs, -es, -s plural | silent | |
Engine use: grapheme-to-phoneme should be lexicon-first (Lexique phonology); the rule table is for unknown words, pseudowords and teaching.

### 4.3 Foundation pronunciation targets (schema: PronunciationTarget)
Prereqs and difficulties are on the same scale; spiral links point to W10 section 4.
| id | kind | target | difficulty | prereqs | next spiral pass (W10 section 4) |
|---|---|---|---|---|---|
| FP01 | phoneme | oral vowels a i é è o ou | 6 | - | P1 |
| FP02 | phoneme | /y/ vs /u/ vs /i/ | 18 | FP01 | P1 pairs 1–2 |
| FP03 | phoneme | /ø/ and /œ/ | 28 | FP01 | P1 pairs 3–6 |
| FP04 | phoneme | three nasal vowels ɑ̃ ɔ̃ ɛ̃ | 20 | FP01 | P1 pairs 9–11 |
| FP05 | phoneme | nasal vowel vs vowel+n (bon/bonne) | 24 | FP04 | P1 pair 12 |
| FP06 | phoneme | uvular /ʁ/ | 22 | - | P2 pairs 15–17 |
| FP07 | phoneme | unaspirated /p t k/, voiced /b d g/, /v z ʒ/ | 16 | - | P2 pairs 18–20, 22–24 |
| FP08 | phoneme | /ʃ ʒ ɲ/ and semivowels /j w ɥ/ | 26 | FP07 | P2 pairs 14, 21–25 |
| FP09 | prosody | open syllables, rhythm group, final lengthening | 22 | - | P5 rhythm groups |
| FP10 | phoneme | written -e silent at word end, je/le/de | 20 | FP01 | P4 schwa deletion (pair 29) |
| FP11 | liaison | enchaînement consonantique and elision in speech | 23 | FP09 | P4 reductions |
| FP12 | liaison | liaison obligatoire basics (les amis, vous avez, petit ami) | 27 | FP11 | P3 liaison (pairs 28, 30) |
| FP13 | phoneme | final consonants (CaReFuL) and silent endings | 19 | FP01 | P3 final consonants (pair 27) |
| FP14 | prosody | statement fall, yes/no rise, wh fall | 17 | - | P5 intonation (pair 32) |
| FP15 | phoneme | /e/ vs /ɛ/, /o/ vs /ɔ/ | 30 | FP01 | P1 pairs 7–8 |
| FP16 | phoneme | -tion, ill, gn, oi, ai/ei clusters sound | 23 | FP01 | P1/P2 |
| FP17 | phoneme | silent endings -ent, -es, -er/-ez, plural -s | 20 | FP13 | P3 |
| FP18 | liaison | numbers: cinq/six/huit/dix before vowel and consonant | 28 | FP12, FP13, FF010 | P3, task T47 |

### 4.4 A1–A2 skills in brief
- Listening: start with slow, clear, single-speaker audio built from original LLM scripts plus TTS (W3), then natural-speed short dialogues. Contents: numbers and prices, times, spelled names, short instructions. Tasks: T23 (reduced-form spotter starts when FF064 is probed), T24 minimal pairs from FP01–FP05, T47 numbers/dates, T21 dictation at word and phrase level. Speed: begin at 0.8x and move to 1.0x as the frontier moves.
- Speaking: scripted exchanges first (shadowing T27), then guided role-plays (T35, T36, T38 with the LLM partner in easy mode). A1: 6 sentences in 60 s; A2: 90 s narration. Accuracy focus: nasals, /y/-/u/, /ʁ/ (FP02, FP04, FP06) and rhythm group (FP09).
- Writing: forms, 30–60 word messages, 100-word paragraph in the past; error tags from W10 7.6 (AGR-GEN, AGR-NUM, SPL-ACC, SPL-HOM, VRB-FORM, VRB-AUX, ART, PRE first). Dictation ladder from W10 5.3 starts at step 1.
- Reading: signs, menus, short messages, then 150–250 word graded texts; tap-to-capture from the first session (T34).
- Mediation and online interaction: one-line relays and short chats from A1 (can-dos above).
- Use of L1s: for French A1–A2 the support language is English or German by choice (W6 C1); ZH only for sound analogies (ü, nasal finals) if the user wants.

---

## 5. Theme graph (replaces a unit sequence)

Themes are neighbourhoods on the scale, not units. A theme becomes available for a skill when its prereq themes are touched (any FF in them at p ≥ 0.6) and the learner's position is within the theme's window; learners can enter any available theme. Each theme gives the vocabulary domain, grammar emphasis (soft: items in the frontier that the theme exercises are preferred) and a task bundle. Titles are my own wording in the style of beginner-course themes (not checked against any textbook).

| id | theme | window d | prereq themes | grammar emphasis (FF) | vocab domain | est. h |
|---|---|---|---|---|---|---|
| TH01 | Greeting and introducing yourself | 0–20 | – | FF061, FF002, FF001, FF052, FF009 | identity, nationalities | 8 |
| TH02 | Numbers, time and dates | 6–24 | TH01 | FF010, FF011 | numbers, days, months | 6 |
| TH03 | Family and friends | 10–26 | TH01 | FF070, FF082, FF041, FF003 | family, description | 9 |
| TH04 | At the café and the market | 12–30 | TH02 | FF072, FF099, FF026, FF055 | food, drink, shops | 10 |
| TH05 | Getting around the city | 14–32 | TH02 | FF076, FF079, FF090, FF006, FF089 | places, transport, directions | 10 |
| TH06 | Home and daily routine | 14–32 | TH03 | FF084, FF029, FF004 | house, routine | 9 |
| TH07 | Free time and tastes | 14–30 | TH03 | FF100, FF058, FF021 | hobbies, sport | 9 |
| TH08 | Work and studies | 16–34 | TH03 | FF005, FF086, FF041 | jobs, school | 9 |
| TH09 | Shopping, clothes and prices | 18–34 | TH04 | FF012, FF071, FF030 | clothes, money | 9 |
| TH10 | Weather and seasons | 16–30 | TH05 | FF102, FF022 | weather, seasons | 6 |
| TH11 | Health and body | 20–36 | TH06 | FF101, FF024, FF103 | body, health | 8 |
| TH12 | Talking about the weekend | 26–40 | TH07 | FF015, FF017, FF014 | activities | 10 |
| TH13 | Memories and childhood | 30–44 | TH12 | FF019, FF020 | past habits, school life | 10 |
| TH14 | Travel and holidays | 24–40 | TH05 | FF077, FF023, FF017 | travel, accommodation | 10 |
| TH15 | Plans and invitations | 24–38 | TH07 | FF021, FF026, FF047 | events, appointments | 8 |
| TH16 | Phone, messages and emails | 24–40 | TH15 | FF065, FF063, FF098 | communication | 8 |
| TH17 | Rules, advice and instructions | 26–42 | TH11 | FF024, FF025, FF033 | rules, recipes | 8 |
| TH18 | Simple opinions and reasons | 28–44 | TH15 | FF045, FF050, FF087 | opinions, media | 9 |
| TH19 | Reporting and comparing | 32–46 | TH18 | FF051, FF086, FF032, FF031 | news items | 9 |
| TH20 | Bridge to B1: stories and plans | 36–48 | TH13, TH17, TH19 | spirals into PT, SJ, CD, PR, RL clusters | mixed | 8 |

Total about 175 h (sum of the est. h column). That is a design estimate for a complete beginner; this learner's actual time on TH01–TH20 should be small (see section 6). W10's DELF domains (3.2) are themes TH21 onward on the same graph with windows at 45+.

Schema `Unit` fields map: id, lang, cefr (nearest milestone), theme, canDoIds (from 1.3), grammarIds (emphasis column), vocabBandIds, pronIds (FP), taskIds (T-ids), est_hours.

---

## 6. Frontier probing (replaces test-out gates)

### 6.1 Position and eligibility
- Positions: θ_{skill} (8) and θ_{cluster,skill}; all on the 0–100 scale; initial values from the W10 placement test (W10 section 10) or, if unavailable, prior B1 = 46.
- Prerequisite satisfied: every prereq p of item i has an estimated knownness K(p) ≥ 0.60 in the relevant skill (soft). Items with all prereqs satisfied are `available` whatever their level label. Items with one prereq in 0.40–0.60 are `stretch` and get a scaffold (hint, worked example) and no more than 1 in 10 slots.
- Concept versus skill: the grammar item is one node; its four or eight skill states are separate. A production task (W, SP) requires K_R(p) ≥ 0.6 and K_own(p) ≥ 0.4 for its prereqs; a recognition task needs only K_R.

### 6.2 Expected success and the 85% target
p(i, s) = g + (1 − g − l) · σ((θ_{c(i),s} − d_i − δ_{c,s}) / τ), with guess rate g by format (MCQ 0.25, 2AFC 0.5, typed 0.02, spoken 0.02), slip l = 0.03, scale τ = 7 (placeholder), and δ_{c,s} the cluster-skill offset (default: listening +2, spoken +4, written +8 for orthography-heavy clusters OR, AGR-like items PP, AR, AJ; PP written +12). Frontier set F = available items not yet at target mastery with p in [0.80, 0.90]. Sample from F with weight exp(−((p − 0.85)/0.04)²) × recency (due-ness) × cluster rotation (avoid more than 3 items in a row from one cluster) × session constraints (audio-only: only audio-capable tasks; micro vs deep). If F is empty, widen to [0.70, 0.95] and then fall back to review.
Update after each response: θ_{c,s} ← θ_{c,s} + k (outcome − p); k = 4 for the first 10 responses in a cell, then 2, floor 1.5; the global θ_s is the weighted mean of its cells. FSRS (W1) continues to schedule reviews per item-skill state; the frontier decides introductions and level of challenge.

### 6.3 Spiral rule (c)
- Each pass carries `spiralOf` (Appendix A, section 7 threads). A deeper pass becomes available when its prereqs hold (always including the earlier pass at K ≥ 0.6) and θ_c ≥ d_i − 6.
- Every deeper pass starts with a one-item "bridge" from the earlier pass (a retrieval of the earlier point in the new context) so the spiral is visible to the learner.
- Backward trigger: when an error tag points at an earlier pass (for example AGR-PP with an FF-level cause), that pass becomes due again and its K drops, re-opening the dependents softly.
- The CEFR badge shows the milestone nearest d, with "approximate" wording (W11 7.3).

### 6.4 Probing procedure (cold start; replaces gates)
1. Seed from W10 section 10 diagnostic: its cluster × skill heat map supplies θ_{c,s} (the d where p(known) ≈ 0.5, using the difficulty tags in Appendix A) and initial K values. If the learner skips the diagnostic, probe lazily as in step 2.
2. Chain walk per cluster and skill: pick the cluster's spiral thread (section 7); present the item whose estimated p is nearest 0.5; step up on 2 correct, down on 1 error; 3–4 items per cluster-skill; production formats by default for FF items (typed or spoken), because recognition overstates knowledge for Duolingo-style learners (W6 B3).
3. Inference: a success at item i with d_i raises K of its ancestors in the graph to 0.85 (marked `inferred`, FSRS stability about 10 days, difficulty low) and a failure lowers K of descendants to at most 0.3. Ancestors at distance greater than 3 keep 0.75.
4. Verification by spot checks (the safety net replacing gates): one in eight frontier slots is a spot check of an `inferred` ancestor, chosen by the lowest estimated p; two failures flip it to `unknown`, reopen its subtree (descendants become unavailable until it is relearned) and trigger a short remedial micro-session. Spot checks of foundation items are scheduled preferably as part of normal tasks that use them (for example a B1 sentence that requires gender and agreement checks FF items implicitly).
5. Cross-skill separation: success in reading never infers listening or writing K; foundation items are probed separately per skill with a small set (pronunciation, spelling and dictation always get audio/typing probes).
6. Choice and autonomy (W4): "Show me easier", "Start here" and "I know this" buttons change θ and K with a low-confidence flag; the learner never faces a locked item.
7. Re-probe: a 10-minute mini-probe every 4–6 weeks (W10 10.4) and continuous Bayesian updates; plateau detector (W1) can raise targets above 0.85 to 0.80 for stretch weeks.

### 6.5 What this means for this learner (early B1; hypothesis, to be confirmed by probing)
Expected result: foundation FF items in clusters AR, AJ, VB, NU, PV, NG, CN, MD should be inferred known for reading but probed for production, spelling and listening; likely weak cells (hypotheses from W6/W10) are agreement in writing (AR, AJ, PP), pronunciation foundations FP02–FP06 and FP12, homophones (FF098), and spoken reductions. Because inference is probabilistic and spot-checked, a Duolingo-made gap in a foundation item reappears as a failed spot check and routes the learner back to that item's neighbourhood without a placement ceiling.

---

## 7. Continuity: A1 to C1 per cluster

### 7.1 Spiral threads (selected; ids and difficulty in brackets)
| thread | chain (id, difficulty) | shape |
|---|---|---|
| Subjonctif / mood | FF024 (26) → FF025 (38) → SJ01 (54) → SJ03 (56) → SJ04 (56) → SJ05 (64) → SJ06 (65) → SJ07 (57) → SJ09 (58) → SJ10 (68) → SJ11 (68) → SJ12 (69) → SJ13 (79) → SJ15 (70) → SJ16 (90) | A2 chunk → B1 triggers and forms → B2 opinion/concession and past → C1 sequence and literary |
| Past tenses | FF015 (28) → FF017 (32) → FF019 (34) → FF020 (38) → PT04 (55) → PT06 (56) → PT07 (64) → PT10 (67) → PT11 (79) | A2 forms → B1 contrast → B2 narrative mix → B2+/C1 recognition of literary tenses |
| Pronouns | FF030 (29) → FF031 (32) → PR01 (44) → FF032 (34) → PR03 (54) → PR05 (56) → PR06 (56) → PR08 (69) → PR11 (68) → PR15 (69) → PR17 (72) → PR18 (90) | A2 single pronouns → B1 y/en and double order → B2 causatives, anaphora → C1 dislocation |
| Conditional and si | FF026 (25) → FF027 (37) → CD03 (55) → CD04 (56) → CD05 (64) → CD06 (67) → CD09 (76) → FU04 (76) | A2 politeness chunks → B1 si-types → B2 past counterfactual → B2+ concession and journalistic conditional |
| Relatives | FF035 (27) → FF036 (34) → RL01 (44) → RL02 (55) → RL03 (64) → RL04 (78) → RL05 (66) → RL09 (80) | A2 qui/que/où → B1 dont → B2 lequel, ce dont → B2+ chains |
| Connectors | FF044 (9) → FF045 (14) → CN01 (54) → CN02 (64) → CN05 (66) → CN06 (67) → CN11 (71) → CN14 (77) → CN15 (87) → CN16 (88) | A1 et/mais/parce que → B1 cause and contrast → B2 concession and organisers → C1 balance |
| Participle agreement | FF039 (34) → PT02 (54) → FF040 (36) → PP01 (54) → PP02 (55) → PP03 (66) → PP06 (79) | A2 être agreement → B1 avoir+preceding COD → B2 pronominal/en → C1 infinitive-dependent |
| Reported speech | FF050 (34) → DR01 (54) → FF051 (36) → DR03 (64) → DR06 (66) → DR08 (72) → DR07 (79) | A2 dire que → B1 backshift → B2 questions and concordance → B2+ free indirect |
| Passive / voice | FF037 (27) → FF038 (36) → PS01 (56) → PS02 (64) → PS03 (65) → PS04 (68) → PS07 (80) | A2 on and state → B1 passive → B2 se faire/faire+inf → B2+ formal reports |
| Negation | FF054 (12) → FF056 (27) → NG01 (46) → NG03 (64) → NG05 (71) | A1 ne…pas → A2 plus/jamais → B1 order → B2 ne…que, explétif |
| Emphasis | FF052 (12) → MR01 (54) → MR02 (67) → MR03 (67) → MR07 (90) | A1 c'est → B1 c'est…qui/que → B2 pseudo-cleft → C1 fronting |
| Register | FF061 (8) → FF062 (10) → FF063 (28) → RG06 (66) → RG07 (66) → RG13 (87) | A1 greetings, tu/vous → A2 informal markers → B2 pairs, letters → C1 register switching |
| Nominalisation | FF041 (20) → NM01 (64) → NM02 (67) → NM03 (66) → NM08 (87) | A1 professions → B2 suffix families → B2 nominal style → C1 abstract collocates |
| Infinitive / gérondif | FF058 (18) → FF059 (33) → GR05 (55) → GR04 (66) → GR01 (56) → GR02 (66) → GR08 (79) → GR09 (90) | A1 aimer+inf → A2 avant de → B1/B2 gérondif and participles → C1 absolute constructions |
| Articles | FF066 (8) → FF072 (20) → FF073 (28) → AR02 (54) → AR03 (55) → AR05 (64) | A1 le/un → A1 partitive → A2 de after negation → B1+ generalisation → B2 c'est/il est |
| Orthography | FF093 (6) → FF094 (11) → FF098 (30) → OR02 (55) → OR04 (66) → OR07 (79) | A1 alphabet → A2 homophones → B1+ verb-ending homophones → B2 doubling, typography |

### 7.2 Continuity table: every cluster from A1 to C1 (W16 FF ids and W10 ids placed by computed difficulty milestone)
Cells list items by milestone of their computed d (Appendix A), so a W10 item can sit one band away from its listed level because of its prerequisites. VB and NU have no W10 continuation of their own; their forms feed PT/FU/CD/SJ (VB) and MD, AR07, PT08 (NU).
| cluster | A1 (FF) | A2 (FF) | B1 | B1+ | B2 | B2+ | C1 | difficulty span |
|---|---|---|---|---|---|---|---|---|
| VB verb morphology (foundation only; feeds PT, FU, SJ, CD) | FF001, FF002, FF003, FF004, FF005 | FF006, FF007, FF008 | - | - | - | - | - | 9–33 |
| NU numbers, time, dates (foundation only; feeds MD, AR07, PT08) | FF009, FF010, FF011 | FF012 | - | - | - | - | - | 6–29 |
| PT past tenses and time | - | FF013, FF014, FF015, FF016, FF017, FF018, FF019, FF020 | PT01, PT03, PT09 | PT02, PT04, PT05, PT06, PT08, PT13 | PT07, PT10, PT12, PT14 | PT11 | - | 27–79 |
| FU future | FF021 | FF022, FF023 | FU01 | - | FU02, FU03 | FU04 | - | 20–76 |
| SJ subjonctif and mood | - | FF024, FF025 | - | SJ01, SJ02, SJ03, SJ04, SJ07, SJ08, SJ09 | SJ05, SJ06, SJ10, SJ11, SJ12, SJ15 | SJ13, SJ14 | SJ16 | 26–90 |
| CD conditional and si | - | FF026, FF027 | CD01 | CD02, CD03, CD04 | CD05, CD06, CD07, CD08, CD10 | CD09 | - | 25–76 |
| PR pronouns | FF028, FF029 | FF030, FF031, FF032, FF033, FF034 | PR01, PR02 | PR03, PR04, PR05, PR06, PR07, PR09 | PR08, PR10, PR11, PR12, PR14, PR15, PR17 | PR13, PR16 | PR18 | 18–90 |
| RL relatives | - | FF035, FF036 | RL01 | RL02 | RL03, RL05, RL06, RL07, RL10 | RL04, RL08, RL09 | - | 27–80 |
| PS passive and voice | - | FF037, FF038 | - | PS01 | PS02, PS03, PS04, PS05, PS08 | PS06, PS07 | - | 27–80 |
| PP participle agreement | - | FF039, FF040 | - | PP01, PP02 | PP03, PP04, PP05 | PP06 | - | 34–79 |
| NM nominalisation and word formation | FF041 | FF042, FF043 | - | - | NM01, NM02, NM03, NM04, NM07 | NM05, NM06 | NM08 | 20–87 |
| CN connectors | FF044, FF045, FF046 | FF047, FF048, FF049 | - | CN01 | CN02, CN03, CN04, CN05, CN06, CN07, CN08, CN09, CN10, CN11, CN12 | CN13, CN14 | CN15, CN16 | 9–88 |
| DR reported speech | - | FF050, FF051 | - | DR01, DR02 | DR03, DR04, DR05, DR06, DR08 | DR07, DR09 | - | 34–80 |
| MR emphasis | FF052 | FF053 | - | MR01 | MR02, MR03, MR04, MR06 | MR05 | MR07 | 12–90 |
| NG negation | FF054, FF055 | FF056, FF057 | NG01 | NG02 | NG03, NG04, NG05, NG06, NG07, NG08, NG09 | - | - | 12–71 |
| GR gérondif, participle, infinitive | FF058 | FF059, FF060 | - | GR01, GR05 | GR02, GR03, GR04, GR06, GR07 | GR08 | GR09 | 18–90 |
| RG register and spoken | FF061, FF062 | FF063, FF064, FF065 | - | RG01, RG02, RG03 | RG04, RG05, RG06, RG07, RG08, RG09 | RG10, RG11, RG12 | RG13, RG14 | 8–91 |
| AR articles and determiners | FF066, FF067, FF068, FF069, FF070, FF071, FF072 | FF073, FF074, FF075 | AR01 | AR02, AR03, AR04 | AR05, AR06, AR07, AR08 | AR09, AR10 | - | 8–73 |
| PV prepositions and government | FF076, FF077, FF078 | FF079, FF080, FF081 | PV01 | PV02 | PV03, PV04, PV05, PV06 | PV07, PV08, PV09, PV10 | - | 12–79 |
| AJ adjectives, adverbs, comparison | FF082, FF083, FF084 | FF085, FF086, FF087 | AJ01 | AJ02, AJ03 | AJ04, AJ05, AJ07 | AJ06, AJ08 | - | 15–79 |
| SX syntax and impersonals | FF088, FF089, FF090 | FF091, FF092 | - | SX01 | SX02, SX03, SX04, SX07 | SX05 | SX06 | 7–90 |
| OR orthography | FF093, FF094, FF095, FF096 | FF097, FF098 | - | OR01, OR02, OR03 | OR04, OR05, OR06 | OR07 | - | 6–79 |
| MD modals and lexical grammar | FF099, FF100, FF101, FF102 | FF103, FF104 | MD01 | MD02 | MD03, MD04, MD05, MD06 | - | - | 17–71 |

---

## 8. Schema conformance (W11 section 7) and sample records

Types used: LangCode "fr"; CEFR codes Pre-A1/A1/A2/A2+/B1/B1+/B2/B2+/C1; Skill list of eight; CanDo, GrammarPoint, VocabBand, PronunciationTarget, Unit, LearnerState exactly as in W11 7.1. Extensions I need, proposed for the shared schema (so Spanish and the others can use them): `difficulty: number` (0–100), `prereqs: string[]`, `spiralOf?: string` on CanDo, GrammarPoint, VocabBand, ScriptUnit, PronunciationTarget and Unit; `position: Record<Skill, number>` on a new `LearnerPosition` type; `clusterId: string` on GrammarPoint; `inferred: boolean` and `K: number` on LearnerState. Everything else stays as W11 specifies; `examLevel` for French carries `DELF_DALF` labels only from B1 up.

```json
{ "id": "fr.gram.FF025", "lang": "fr", "cefr": "A2", "difficulty": 38, "clusterId": "SJ",
  "prereqs": ["fr.gram.FF024", "fr.gram.FF007"], "spiralOf": "fr.gram.FF024",
  "form": "il faut que + subjunctive in fixed chunks (recognition only)",
  "function": ["necessity"], "register": "neutral",
  "contrastWith": ["fr.gram.FF024"],
  "examples": [{"fr": "Il faut que j'y aille."}], "sources": ["own"] }
```
```json
{ "id": "fr.gram.SJ01", "lang": "fr", "cefr": "B1+", "difficulty": 54, "clusterId": "SJ",
  "prereqs": ["fr.gram.FF025"], "spiralOf": "fr.gram.FF025",
  "form": "subjonctif présent, regular formation", "function": ["necessity","volition"],
  "examLevel": {"DELF_DALF": "B2"}, "sources": ["own"] }
```
```json
{ "id": "fr.cando.SPP.A2.1", "lang": "fr", "framework": "CEFR", "level": "A2", "cefrPivot": "A2",
  "skill": "spoken_production", "category": "describing experiences", "difficulty": 33,
  "requires": {"grammar": ["fr.gram.FF015","fr.gram.FF017","fr.gram.FF014"], "vocabBands": ["fr.vocab.V-1"], "pron": ["fr.pron.FP09"]},
  "taskTypes": ["T36","T35"] }
```
```json
{ "id": "fr.vocab.V-2", "lang": "fr", "cefr": "A1", "difficulty": 15, "approxSize": 450, "itemIds": [], "spiralOf": "fr.vocab.V-3" }
```
```json
{ "id": "fr.pron.FP04", "lang": "fr", "kind": "phoneme", "label": "nasal vowels", "difficulty": 20,
  "prereqs": ["fr.pron.FP01"], "minimalPairs": [["vent","vont"],["vent","vin"],["bon","bain"]],
  "cefrPhonologyLevel": "A1", "spiralOf": null }
```
```json
{ "id": "fr.unit.TH12", "lang": "fr", "cefr": "A2", "theme": "Talking about the weekend", "difficulty": 33,
  "canDoIds": ["fr.cando.SPP.A2.1"], "grammarIds": ["fr.gram.FF015","fr.gram.FF017","fr.gram.FF014"],
  "vocabBandIds": ["fr.vocab.V-1"], "pronIds": ["fr.pron.FP09"], "taskIds": ["T21","T35","T36"], "est_hours": 10 }
```
```json
{ "itemId": "fr.gram.FF015", "type": "grammar", "status": "learning", "K": 0.82, "inferred": true,
  "stability": 10, "due": "2026-12-09", "evidence": [], "selfRating": 2 }
```
(FF ids in these samples match section 2; the difficulty values for FF025 and SJ01 should equal the table values after any recalibration.)

---

## Appendix A. Difficulty, prerequisites and spiral links for all 206 W10 items

Covers every ID in /home/claude/research/W10_french_curriculum.md section 2. Difficulty = milestone base (B1 46, B1+ 56, B2 66, B2+ 76, C1 87) + priority offset (A −2, B 0, C +3) + 0.8 per earlier item at the same level in the cluster (cap +4), then raised until every item is at least 1 above each prerequisite and its spiralOf (so edges always point from easier to harder). `milestone` shows the label of the computed d; "listed" is W10's level. The graph is a proposal: edges are my judgement of what must be known first, not a published dependency list. W10 items keep their A/B/C priority; priority now only weights the frontier (A items are preferred when two candidates have similar p).

| id | difficulty | milestone | prereqs | spiralOf |
|---|---|---|---|---|
| PT01 | 46 | B1 (listed B1) | FF017 | FF017 |
| PT02 | 54 | B1+ (listed B1+) | PT01, FF039 | PT01 |
| PT03 | 45 | B1 (listed B1) | FF019 | FF019 |
| PT04 | 55 | B1+ (listed B1+) | PT03, FF020 | FF020 |
| PT05 | 58 | B1+ (listed B1+) | PT04 | PT04 |
| PT06 | 56 | B1+ (listed B1+) | PT01, PT03 | PT04 |
| PT07 | 64 | B2 (listed B2) | PT04, PT06 | PT06 |
| PT08 | 57 | B1+ (listed B1+) | FF080, PT03 | FF080 |
| PT09 | 51 | B1 (listed B1) | FF013, FF021 | FF013 |
| PT10 | 67 | B2 (listed B2) | PT07 | PT07 |
| PT11 | 79 | B2+ (listed B2+) | PT10, PT06 | PT10 |
| PT12 | 71 | B2 (listed B2) | PT07 | - |
| PT13 | 58 | B1+ (listed B1+) | FF049, FF023 | FF049 |
| PT14 | 68 | B2 (listed B2) | FF060, PT04 | FF060 |
| FU01 | 46 | B1 (listed B1) | FF023 | FF023 |
| FU02 | 66 | B2 (listed B2) | FU01, PT01 | FU01 |
| FU03 | 65 | B2 (listed B2) | FU01, PT13 | FF049 |
| FU04 | 76 | B2+ (listed B2+) | FU02, CD01 | FU02 |
| SJ01 | 54 | B1+ (listed B1+) | FF025 | FF025 |
| SJ02 | 55 | B1+ (listed B1+) | SJ01 | SJ01 |
| SJ03 | 56 | B1+ (listed B1+) | SJ01, SJ02 | FF025 |
| SJ04 | 56 | B1+ (listed B1+) | SJ03 | SJ03 |
| SJ05 | 64 | B2 (listed B2) | SJ03 | SJ04 |
| SJ06 | 65 | B2 (listed B2) | SJ05 | SJ05 |
| SJ07 | 57 | B1+ (listed B1+) | SJ03, FF048 | SJ03 |
| SJ08 | 60 | B1+ (listed B1+) | SJ07, CN01 | SJ07 |
| SJ09 | 58 | B1+ (listed B1+) | SJ07, FF059 | FF059 |
| SJ10 | 68 | B2 (listed B2) | SJ02, PT01 | SJ02 |
| SJ11 | 68 | B2 (listed B2) | SJ06 | SJ05 |
| SJ12 | 69 | B2 (listed B2) | SJ06, RL01 | SJ06 |
| SJ13 | 79 | B2+ (listed B2+) | SJ07, SJ11 | SJ07 |
| SJ14 | 80 | B2+ (listed B2+) | SJ03 | SJ03 |
| SJ15 | 70 | B2 (listed B2) | SJ09, NM03 | SJ09 |
| SJ16 | 90 | C1 (listed C1) | SJ10, PT10 | SJ10 |
| CD01 | 47 | B1 (listed B1) | FF026, FU01 | FF026 |
| CD02 | 56 | B1+ (listed B1+) | CD01 | CD01 |
| CD03 | 55 | B1+ (listed B1+) | FF027, FU01 | FF027 |
| CD04 | 56 | B1+ (listed B1+) | CD01, PT03 | CD03 |
| CD05 | 64 | B2 (listed B2) | CD04, PT06 | CD04 |
| CD06 | 67 | B2 (listed B2) | CD05 | CD05 |
| CD07 | 68 | B2 (listed B2) | CD04 | CD04 |
| CD08 | 71 | B2 (listed B2) | CD04, CD05 | CD04 |
| CD09 | 76 | B2+ (listed B2+) | CD04, CN06 | CD04 |
| CD10 | 69 | B2 (listed B2) | CD01, SJ03 | CD02 |
| PR01 | 44 | B1 (listed B1) | FF030, FF031 | FF030 |
| PR02 | 47 | B1 (listed B1) | PR01, FF058 | PR01 |
| PR03 | 54 | B1+ (listed B1+) | FF032 | FF032 |
| PR04 | 55 | B1+ (listed B1+) | PR03 | PR03 |
| PR05 | 56 | B1+ (listed B1+) | PR01, PR03, PR04 | PR01 |
| PR06 | 56 | B1+ (listed B1+) | PR05 | FF033 |
| PR07 | 59 | B1+ (listed B1+) | PR05, FF033 | PR06 |
| PR08 | 69 | B2 (listed B2) | PR05, PS04 | PR05 |
| PR09 | 60 | B1+ (listed B1+) | FF028, MR01 | FF028 |
| PR10 | 65 | B2 (listed B2) | PR03, PV02 | PR03 |
| PR11 | 68 | B2 (listed B2) | PR02, PR05 | PR02 |
| PR12 | 68 | B2 (listed B2) | PR01 | PR01 |
| PR13 | 76 | B2+ (listed B2+) | PR01 | - |
| PR14 | 63 | B2 (listed B1+) | FF029 | FF029 |
| PR15 | 69 | B2 (listed B2) | FF071, PR09 | FF071 |
| PR16 | 73 | B2+ (listed B2) | PR09, FF070 | PR09 |
| PR17 | 72 | B2 (listed B2) | PR15, CN11 | PR15 |
| PR18 | 90 | C1 (listed C1) | MR03, PR05 | FF053 |
| RL01 | 44 | B1 (listed B1) | FF036, FF035 | FF036 |
| RL02 | 55 | B1+ (listed B1+) | RL01, PV02 | RL01 |
| RL03 | 64 | B2 (listed B2) | RL02 | RL02 |
| RL04 | 78 | B2+ (listed B2) | RL02, PV10 | RL02 |
| RL05 | 66 | B2 (listed B2) | RL01 | RL01 |
| RL06 | 68 | B2 (listed B2) | RL01 | FF035 |
| RL07 | 70 | B2 (listed B2) | RL01, SJ12 | RL01 |
| RL08 | 79 | B2+ (listed B2+) | RL04, GR02 | RL01 |
| RL09 | 80 | B2+ (listed B2+) | RL05, RL04 | RL05 |
| RL10 | 70 | B2 (listed B2) | RL01, PR09 | RL01 |
| PS01 | 56 | B1+ (listed B1+) | FF038, PT01 | FF038 |
| PS02 | 64 | B2 (listed B2) | PS01, FF037 | FF037 |
| PS03 | 65 | B2 (listed B2) | PS02, FF029 | PS02 |
| PS04 | 68 | B2 (listed B2) | PS03, PR02 | FF058 |
| PS05 | 71 | B2 (listed B2) | PS03 | PS03 |
| PS06 | 76 | B2+ (listed B2+) | SX02 | - |
| PS07 | 80 | B2+ (listed B2+) | PS01, NM03 | PS01 |
| PS08 | 69 | B2 (listed B2) | FF029, PV02 | FF029 |
| PP01 | 54 | B1+ (listed B1+) | FF040, PR01 | FF040 |
| PP02 | 55 | B1+ (listed B1+) | PP01, FF029 | PP01 |
| PP03 | 66 | B2 (listed B2) | PP01, PR04 | PP01 |
| PP04 | 70 | B2 (listed B2) | PP01 | PP01 |
| PP05 | 71 | B2 (listed B2) | PP04 | PP04 |
| PP06 | 79 | B2+ (listed B2+) | PP01, PS04 | PP01 |
| NM01 | 64 | B2 (listed B2) | FF041, FF067 | FF041 |
| NM02 | 67 | B2 (listed B2) | NM01, AJ01 | NM01 |
| NM03 | 66 | B2 (listed B2) | NM01, CN02 | NM01 |
| NM04 | 71 | B2 (listed B2) | FF043 | FF043 |
| NM05 | 76 | B2+ (listed B2+) | FF042 | FF042 |
| NM06 | 80 | B2+ (listed B2+) | NM03 | - |
| NM07 | 67 | B2 (listed B2) | FF069 | FF069 |
| NM08 | 87 | C1 (listed C1) | NM03 | NM03 |
| CN01 | 54 | B1+ (listed B1+) | FF045 | FF045 |
| CN02 | 64 | B2 (listed B2) | CN01 | CN01 |
| CN03 | 65 | B2 (listed B2) | CN02 | FF046 |
| CN04 | 68 | B2 (listed B2) | CN03, SJ07 | CN03 |
| CN05 | 66 | B2 (listed B2) | CN01 | FF044 |
| CN06 | 67 | B2 (listed B2) | CN05, SJ07 | CN05 |
| CN07 | 70 | B2 (listed B2) | CN04, SJ07 | FF048 |
| CN08 | 70 | B2 (listed B2) | CN05 | FF047 |
| CN09 | 70 | B2 (listed B2) | CD04, SJ07 | FF049 |
| CN10 | 70 | B2 (listed B2) | CN05, AJ04 | CN05 |
| CN11 | 71 | B2 (listed B2) | CN08 | FF047 |
| CN12 | 72 | B2 (listed B2) | CN11 | CN08 |
| CN13 | 76 | B2+ (listed B2+) | CN11, PT07 | CN11 |
| CN14 | 77 | B2+ (listed B2+) | CN06, SJ11 | - |
| CN15 | 87 | C1 (listed C1) | CN06, CN14 | CN06 |
| CN16 | 88 | C1 (listed C1) | CN11, CN15 | CN11 |
| DR01 | 54 | B1+ (listed B1+) | FF050, PT03, CD01 | FF050 |
| DR02 | 57 | B1+ (listed B1+) | DR01 | DR01 |
| DR03 | 64 | B2 (listed B2) | DR01, FF051 | FF051 |
| DR04 | 67 | B2 (listed B2) | DR01, GR06 | DR01 |
| DR05 | 68 | B2 (listed B2) | DR01 | DR01 |
| DR06 | 66 | B2 (listed B2) | DR01, PT06 | DR01 |
| DR07 | 79 | B2+ (listed B2+) | DR06, PT10 | DR06 |
| DR08 | 72 | B2 (listed B2) | DR05, CN11 | DR05 |
| DR09 | 80 | B2+ (listed B2+) | DR08 | DR08 |
| MR01 | 54 | B1+ (listed B1+) | FF052, FF036 | FF052 |
| MR02 | 67 | B2 (listed B2) | MR01, RL05 | MR01 |
| MR03 | 67 | B2 (listed B2) | FF053, PR01 | FF053 |
| MR04 | 71 | B2 (listed B2) | MR01, RL02 | MR01 |
| MR05 | 76 | B2+ (listed B2+) | MR01 | MR01 |
| MR06 | 71 | B2 (listed B2) | MR02 | - |
| MR07 | 90 | C1 (listed C1) | MR02, CN05 | MR03 |
| NG01 | 46 | B1 (listed B1) | FF056, FF018 | FF056 |
| NG02 | 54 | B1+ (listed B1+) | FF055, FF073 | FF055 |
| NG03 | 64 | B2 (listed B2) | NG01 | NG01 |
| NG04 | 67 | B2 (listed B2) | NG01, NG03 | NG01 |
| NG05 | 71 | B2 (listed B2) | NG03, SJ07 | NG03 |
| NG06 | 68 | B2 (listed B2) | NG01, GR05 | NG01 |
| NG07 | 69 | B2 (listed B2) | NG01 | NG01 |
| NG08 | 70 | B2 (listed B2) | NG03, GR05 | NG03 |
| NG09 | 70 | B2 (listed B2) | FF057 | FF057 |
| GR01 | 56 | B1+ (listed B1+) | FF019 | FF060 |
| GR02 | 66 | B2 (listed B2) | GR01 | GR01 |
| GR03 | 67 | B2 (listed B2) | GR01 | GR01 |
| GR04 | 66 | B2 (listed B2) | PT01, FF059 | FF059 |
| GR05 | 55 | B1+ (listed B1+) | FF059 | FF059 |
| GR06 | 66 | B2 (listed B2) | FF058, FF081 | FF058 |
| GR07 | 69 | B2 (listed B2) | GR06, PR01 | GR06 |
| GR08 | 79 | B2+ (listed B2+) | GR04, GR02 | GR04 |
| GR09 | 90 | C1 (listed C1) | GR08, CN02 | GR08 |
| RG01 | 54 | B1+ (listed B1+) | FF064, FF054 | FF064 |
| RG02 | 57 | B1+ (listed B1+) | FF037 | FF063 |
| RG03 | 58 | B1+ (listed B1+) | FF090, FF092 | FF090 |
| RG04 | 66 | B2 (listed B2) | RG03 | RG03 |
| RG05 | 70 | B2 (listed B2) | RG03 | RG03 |
| RG06 | 66 | B2 (listed B2) | RG02, FF064 | FF063 |
| RG07 | 66 | B2 (listed B2) | FF065, CD02 | FF065 |
| RG08 | 69 | B2 (listed B2) | RG07 | FF062 |
| RG09 | 70 | B2 (listed B2) | RG01 | RG01 |
| RG10 | 74 | B2+ (listed B2+) | RG01, RG09 | RG01 |
| RG11 | 80 | B2+ (listed B2+) | RG06 | RG06 |
| RG12 | 78 | B2+ (listed B2+) | RG06, SJ11 | RG06 |
| RG13 | 87 | C1 (listed C1) | RG06, RG07 | RG06 |
| RG14 | 91 | C1 (listed C1) | RG13 | - |
| AR01 | 44 | B1 (listed B1) | FF072 | FF072 |
| AR02 | 54 | B1+ (listed B1+) | FF073 | FF073 |
| AR03 | 55 | B1+ (listed B1+) | FF074 | FF074 |
| AR04 | 58 | B1+ (listed B1+) | AR03 | FF074 |
| AR05 | 64 | B2 (listed B2) | FF052, FF041 | FF052 |
| AR06 | 67 | B2 (listed B2) | FF075 | FF075 |
| AR07 | 68 | B2 (listed B2) | FF012, AR02 | FF012 |
| AR08 | 68 | B2 (listed B2) | FF070 | FF070 |
| AR09 | 72 | B2+ (listed B2) | AR06 | AR06 |
| AR10 | 73 | B2+ (listed B2) | FF071 | FF071 |
| PV01 | 46 | B1 (listed B1) | FF077 | FF077 |
| PV02 | 54 | B1+ (listed B1+) | FF081 | FF081 |
| PV03 | 67 | B2 (listed B2) | PV02, GR06 | PV02 |
| PV04 | 65 | B2 (listed B2) | FF080 | FF080 |
| PV05 | 68 | B2 (listed B2) | PV02 | PV02 |
| PV06 | 68 | B2 (listed B2) | PV04, CN02 | PV04 |
| PV07 | 72 | B2+ (listed B2) | PV06 | PV06 |
| PV08 | 79 | B2+ (listed B2+) | PV06 | PV06 |
| PV09 | 73 | B2+ (listed B2) | PV02 | PV02 |
| PV10 | 77 | B2+ (listed B2+) | FF069 | FF069 |
| AJ01 | 44 | B1 (listed B1) | FF083 | FF082 |
| AJ02 | 56 | B1+ (listed B1+) | FF084 | FF084 |
| AJ03 | 57 | B1+ (listed B1+) | FF087 | FF086 |
| AJ04 | 66 | B2 (listed B2) | AJ03 | AJ03 |
| AJ05 | 67 | B2 (listed B2) | FF085 | FF085 |
| AJ06 | 79 | B2+ (listed B2+) | AJ01 | AJ01 |
| AJ07 | 71 | B2 (listed B2) | FF082 | AJ04 |
| AJ08 | 77 | B2+ (listed B2+) | FF082, GR05 | FF058 |
| SX01 | 54 | B1+ (listed B1+) | FF091 | FF091 |
| SX02 | 66 | B2 (listed B2) | FF089, FF102 | FF089 |
| SX03 | 68 | B2 (listed B2) | SX01, CN06 | SX01 |
| SX04 | 71 | B2 (listed B2) | SX01 | SX01 |
| SX05 | 79 | B2+ (listed B2+) | SX03, RL01 | SX03 |
| SX06 | 90 | C1 (listed C1) | SX05 | SX05 |
| SX07 | 68 | B2 (listed B2) | AJ01, PP01 | AJ01 |
| OR01 | 54 | B1+ (listed B1+) | FF098, PT01 | FF098 |
| OR02 | 55 | B1+ (listed B1+) | FF098 | FF098 |
| OR03 | 58 | B1+ (listed B1+) | FF094 | FF094 |
| OR04 | 66 | B2 (listed B2) | OR03, FF008 | FF095 |
| OR05 | 67 | B2 (listed B2) | FF068 | FF068 |
| OR06 | 71 | B2 (listed B2) | FF096 | FF096 |
| OR07 | 79 | B2+ (listed B2+) | FF097 | FF097 |
| MD01 | 46 | B1 (listed B1) | FF103 | FF099 |
| MD02 | 56 | B1+ (listed B1+) | FF024, FF104 | FF024 |
| MD03 | 66 | B2 (listed B2) | SJ06 | MD01 |
| MD04 | 70 | B2 (listed B2) | PR02, PV02 | MD02 |
| MD05 | 71 | B2 (listed B2) | FF012 | FF012 |
| MD06 | 71 | B2 (listed B2) | PT08, FU03 | FF014 |

---

## 9. Open items and unverified list
1. FEI-style details are not part of this file; see W10 section 0 for DELF B2 verification status.
2. Unverified: CEFR Companion Volume content; A1/A2 writing descriptors; all A1/A2 hour figures; band sizes for V-3 to V-1; wpm and error-rate targets; every inflection and spelling rule exception (run the golden tests against a lexicon); liaison edge cases (huit/onze); TTS engine liaison behaviour; theme sequence versus any named textbook.
3. Calibration: d values, τ = 7, the 0.85 target, offsets, spot-check ratio 1 in 8, and K thresholds (0.6, 0.4) are placeholders; plan a logging-only phase to fit them (item response data from the learner; W1 section 11).
4. Spanish and other languages: copy the pattern (cluster codes may differ; keep `difficulty`, `prereqs`, `spiralOf`, positions per skill, frontier rule). The inflection engine is French-specific; the interface (lexicon + rule tables + golden tests) is reusable.
5. W10 changes implied by this file: rename W10 vocabulary bands V0–V5 to V0–V4 as in 3.1; replace W10 section 10 "heat map seeding" with the frontier probing in 6.4 (the diagnostic stays as the first probe); W10's 16-week plan should be read as a path through the frontier, not as a fixed unit order.
