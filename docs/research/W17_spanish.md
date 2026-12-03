# W17 – Spanish language pack research (A2/B1 start → B2 → C1), continuous-scale curriculum

Target user (REVISED twice by the coordinator): the END GOAL is an app for everyone. The Spanish pack must therefore work for ANY learner profile: any L1, support (explanation/gloss) languages chosen at onboarding (German and English ship first; others can be added), and any start level from A0 to C1. The immediate use is a TEST pack to prove that the app expands to a new language and to let colleagues try it; they give feedback verbally to the owner (the app collects, stores and sends NO feedback). It must NOT mix with the owner's Japanese/French data. Pilot colleagues are assumed to be native German (Austria/Germany) and/or English speakers at A0–B1+, but nothing in the pack depends on that. Variety: Spain/Castilian (vosotros, distinción); Latin American Spanish for listening recognition. The pack covers A1–C1 completely with the same systematic spine (difficulty, prereqs, spiralOf). French→Spanish transfer is not a design driver; an optional, default-off FR↔ES module is kept in section 2.7. Research and planning only; no app code. Grammar items, examples, minimal pairs, idioms and the story concept are my own wording. Nothing is copied from the PCIC, DELE guides or textbooks. Everything is paraphrased; no quote exceeds a few words.

Licensing rule: nothing licensed non-commercial (NC) is bundled (no FLELex-type NC lists, no NC Kelly-type lists); NC or unclear-terms resources are runtime-download or link-only (section 5).

Isolation rule: the Spanish pack runs in its own profile namespace (separate IndexedDB store, separate FSRS state, separate story and error bank, separate mascot/colour world). Nothing from the Spanish pack is scheduled with, or leaks into, JA/FR sessions, and no FR↔ES contrast cards appear unless the user turns the optional module on.

Conventions: [V] = read on a fetched page this session. [S] = secondary page or search snippet only. [unverified] = background knowledge or not reachable. Where W10 used level-locked units, this file follows the coordinator's later requirement: a continuous difficulty scale, a prerequisite graph, spiral chains, per-skill positions and a soft frontier (section A). CEFR/DELE labels are milestones on that scale, never gates.

---
## 0. Sources and verification status

| Item | Status | URL |
|---|---|---|
| PCIC structure (Instituto Cervantes, "Plan curricular. Niveles de referencia") | [V] index page read: 7 preliminary pages plus 13 numbered inventories (listed in 1.1). Page metadata: copyright 2011, modified 2015-09-08. Per-level content of each inventory was NOT read (subpages not fetched). | https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/ |
| DELE official site | BLOCKED for my fetch (robots_disallowed). Format numbers below come from a UCM (university exam centre) copy of the 2020 structure sheet [V as secondary]; passing rules are [unverified] | https://dele.cervantes.es/ ; https://ucm.es/data/cont/media/www/pag-93416/DELEEstructura2020.pdf ; guides: https://examenes.cervantes.es/sites/default/files/DELE_A2_v2020_Guia_de_examen.pdf (found by search, not opened) |
| SIELE | [V] siele.org: digital adaptive exam, 4 areas, no pass/fail (always get a level), results within 3 weeks, created by Instituto Cervantes, UNAM, Salamanca, Buenos Aires, managed by Telefonica. Durations and 0–1000 scale from a UCM page [V as secondary]. 5-year validity, section ranges: [unverified] | https://siele.org/ ; https://www.ucm.es/ccee-en/siele |
| FSI Category I hours | [V as secondary] fsi-language-courses.org: Category I languages (Spanish named with French, Romanian, Dutch) need about 24–30 weeks or 600–750 class hours to S-3/R-3 (roughly B2/C1 per that page). The state.gov archive page returned only viewer code. | https://fsi-language-courses.org/blog/fsi-language-difficulty |
| Dreaming Spanish | [V] now at dreaming.com; four content levels named Superbeginner, Beginner, Intermediate, Advanced; progress measured in input hours tracked automatically. Hour thresholds per level NOT on the pages I could read (app is JS-only) → [unverified] | https://www.dreaming.com/method ; https://www.dreaming.com/spanish |
| Piper es_ES voices | [V] folders: carlfm, davefx, mls_10246, mls_9972, sharvard; repo tag MIT; model cards state only dataset licences (details in 5.2) | https://huggingface.co/rhasspy/piper-voices/tree/main/es/es_ES |
| Kokoro Spanish | [V] voices ef_dora (F), em_alex (M), em_santa (M); Apache-2.0; espeak-ng fallback; dialect not stated | https://huggingface.co/hexgrad/Kokoro-82M/blob/main/VOICES.md |
| spaCy es_core_news_md 3.8.0 | [V] GPL-3.0, 40 MB; data: UD Spanish AnCora v2.8, WikiNER, spaCy lookups, fastText vectors (OSCAR/Wikipedia) | https://github.com/explosion/spacy-models/releases/tag/es_core_news_md-3.8.0 |
| Tatoeba | [V] 447,143 Spanish sentences (10th by size); licences CC BY 2.0 FR general, CC0 file (from W3) | https://tatoeba.org/en/stats/sentences_by_language |
| Buchmeier Spanish subtitle frequency list | [V] page says usable under cc-by-sa, GFDL or LGPL | https://www.uv.es/mperea/subtitles.htm |
| LibriVox | [V] recordings public domain in the USA; check your own country | https://librivox.org |
| es.wikisource.org, RTVE Play, CORPES/CREA terms, SUBTLEX-ESP licence | NOT reachable (not found / blocked / search found nothing). All statements marked [unverified] | – |
| YouTube channel facts (9 requested channels) | not fetched; only names given by the user. Marked [unverified]; apply W8 rules (embed only, no caching) | see W8 |

Open conflicts or doubts to settle in a normal browser before building: (1) DELE passing rule and the current exam grouping (see 1.2); (2) SIELE section score ranges and validity; (3) PCIC level assignment of each item (I use my own difficulty numbers, not PCIC's); (4) RTVE Play geoblocking from Germany/Austria.

---
## 1. Frameworks

### 1.1 PCIC (Plan curricular del Instituto Cervantes) – the canonical Spanish reference
[V] Structure of the 2011 publication (13 inventories, each with level-by-level content A1–C2 in the full text [unverified here]):

| # | PCIC inventory | What it holds (my paraphrase; contents of each not read) | How this app uses it |
|---|---|---|---|
| 1 | Objetivos generales | Learner as social agent, intercultural speaker, autonomous learner | Mapped to can-do spine |
| 2 | Gramática | Grammar by word class and sentence structure with level assignment | Check list for ES grammar IDs (section 3); topic coverage cross-check only |
| 3 | Pronunciación | Phonemes, allophones, stress, rhythm, intonation | Section 3.5 |
| 4 | Ortografía | Letters, accents, punctuation, abbreviations | Accent engine (4.5) |
| 5 | Funciones | Speech acts (inform, request, apologise, argue...) | Speaking syllabus 3.7 |
| 6 | Tácticas y estrategias pragmáticas | Turn-taking, reformulation, politeness, irony, cohesion strategies | Mediation and discourse tasks |
| 7 | Géneros discursivos y productos textuales | Text types for each level | Writing and reading genres 3.8–3.9 |
| 8 | Nociones generales | Abstract notions (time, space, quantity, quality) | Vocabulary bands 3.4 |
| 9 | Nociones específicas | Topic vocabulary by domain (home, health, work...) | Domains 3.4 |
| 10 | Referentes culturales | Knowledge of the Hispanic world | Story world, media canon (6) |
| 11 | Saberes y comportamientos socioculturales | Conventions, customs, taboo, politeness | Register tasks, fiesta content |
| 12 | Habilidades y actitudes interculturales | Mediation between cultures | CEFR mediation tasks |
| 13 | Procedimientos de aprendizaje | Learning strategies | Learner-support layer |

Also [V]: the project has a preliminary chapter "Norma lingüística y variedades del español". The PCIC is built on the CEFR; I treat it as a coverage checklist, not content to copy. Licence: PCIC text is published by the Cervantes (cvc.cervantes.es); treat as link-only (see 5).

### 1.2 DELE (Instituto Cervantes) and SIELE
DELE (Diplomas de Español como Lengua Extranjera), levels A1–C2. Durations from the UCM 2020 structure sheet [S], minutes: 

| Level | Lectura | Auditiva | Escrita (exp. e interacción) | Oral (+prep.) | Total |
|---|---|---|---|---|---|
| A1 | 45 | 20 | 25 | 10 (+10) | 110 |
| A2 | 60 | 40 | 45 | 12 (+12) | 169 |
| B1 | 70 | 40 | 60 | 15 (+15) | 200 |
| B2 | 70 | 40 | 80 | 20 (+20) | 230 |
| C1 | 90 | 50 | 80 | 20 (+20) | 260 |
| C2 | Part 1 (use of language, reading, listening) 105; Part 2 (integrated listening/reading and writing) 150 | | | 20 (+30) | 305 |

The sheet's text was a messy extraction; verify group labels at examenes.cervantes.es. [unverified] background: DELE is graded in two groups (reading+writing; listening+speaking), pass needs about 30 of 50 points per group; the diploma does not expire; tasks have a stable format per level (e.g. B2 writing = two tasks, an essay/article and a letter-type text). [unverified] a computer-based DELE exists. Official sample papers and audio are copyrighted: link-only (W3 pattern).

SIELE [V/S]: one digital multi-level exam, adaptive per candidate, four sections (comprensión de lectura 60 min, comprensión auditiva 55, expresión e interacción escritas 50, orales 15–20; total 180–185), a certificate with a level per section and a 0–1000 global score, levels A1–C1 (no C2). No pass/fail. Owners: Cervantes, UNAM, Salamanca, Buenos Aires. Use in the app: its adaptive logic validates the frontier-probing placement (section 8); do not copy its tasks.

### 1.3 CEFR and ACTFL
CEFR (with the Companion Volume 2020 scales for mediation and online interaction, see W11 7.3) is the pivot. ACTFL is a secondary rubric for speaking and writing: Novice–Intermediate–Advanced–Superior–Distinguished, with an approximate crosswalk [unverified]: Intermediate Mid ≈ A2+/B1, Intermediate High ≈ B1/B1+, Advanced Low–Mid ≈ B2, Advanced High ≈ B2+/C1, Superior ≈ C1/C2. Never convert a score to a level without an "approximate" badge (W11 rule).

### 1.4 Hours benchmarks
| Benchmark | Number | Source / status |
|---|---|---|
| FSI Category I (Spanish) | 24–30 weeks, 600–750 class hours, English speakers, to S-3/R-3 (≈ B2/C1) | [S] fsi-language-courses.org; intensive classroom hours with self-study extra |
| Cambridge guided hours, cumulative from zero (English exams) | B1 350–400, B2 500–600, C1 700–800, about 200 h between adjacent levels | W11 5 [V]; use only as a multiplier |
| Dreaming Spanish | input-hour milestones; community roadmap has seven stages from 0 to 1,500+ h (0–50, 50–150, 150–300, 300–600, 600–1,000, 1,000–1,500, 1,500+) | [unverified] numbers recalled from the public roadmap; the four named content levels are [V] |
| Learner (DE/EN native; my estimate; other L1s differ) | A0 → A2: 120–200 h; A2 → B1: 100–150 h; B1 → B2: 150–250 h; B2 → C1: 250–350 h (rough, guided + self-study; wide individual variance). Latin-derived vocabulary is largely transparent for EN (and partly DE) speakers, which shortens reading/vocabulary more than speaking/pronunciation | [estimate, derived; not a published norm] |

---
## A. Learning model required by the coordinator (applies to all sections)

### A.1 Continuous difficulty scale 0–100
Every grammar item, vocabulary item, text, audio clip and task has a difficulty d in 0–100. Labels are milestones only:

| Milestone | d | DELE label | SIELE | ACTFL (approx.) |
|---|---|---|---|---|
| A1 | 10 | A1 | A1 | Novice High |
| A2 | 25 | A2 | A2 | Intermediate Low |
| A2+ | 33 | – | – | Intermediate Mid |
| B1 | 42 | B1 | B1 | Intermediate High |
| B1+ | 51 | – | – | Advanced Low |
| B2 | 60 | B2 | B2 | Advanced Mid |
| B2+ | 70 | – | – | Advanced High |
| C1 | 80 | C1 | C1 | Superior |
| C2 | 95 | C2 | (none) | Distinguished |

The mapping is approximate (design numbers). d values for items are my judgement and must be re-fitted from the learner's own data (Elo/Rasch update on each response).

### A.2 Per-skill positions
The learner state holds θ per skill, each with a standard error: θ_R (reading), θ_L (listening), θ_S (speaking, split later into production/interaction), θ_W (writing), plus θ_Pron and θ_Med (mediation). There is no assumed starting profile: every learner starts from the placement test (section 8), from A0 (θ ≈ 0) up to C1 (θ ≈ 80). Skill offsets for a grammar item with base d: recognition (reading) +0, listening +4 (speed, reductions), writing +6, speaking +8 (online retrieval). So one item has four effective difficulties; the item graph is shared.

### A.3 Soft frontier at about 85% expected success
Model: P(success on a scaffolded first attempt) = 1 / (1 + exp(−(θ_skill − d_eff) / s)), with s ≈ 8 (design value). The frontier of a skill is the set of items with expected success near 0.85, i.e. d_eff ≈ θ − 14. Selection rule (a soft rule, never a lock):
1. Candidate set F = items whose expected success is between 0.70 and 0.95 and whose prerequisites each have P(known) ≥ 0.70 (or are probed as known), ranked by closeness to 0.85.
2. A "stretch" lane (about 15% of items) draws from 0.55–0.70 so the learner can jump ahead on interest; a "consolidation" lane (about 20%) re-tests items below the frontier that FSRS says are due.
3. Prerequisites are advisory in the UI: the learner may open any item; if its prerequisites look weak, the session adds a 1-minute "bridge" card for the weakest prerequisite instead of blocking.
4. Content choice (stories, audio, reading) uses the same rule: a text is "comfortable" when ≥ 95% of its tokens and structures sit below the frontier and "just right" when 1–2 new items per 100 words sit on it.
No unit is ever locked by completing a level; the level badge shows θ with its uncertainty and the nearest milestone.

### A.4 Prerequisite graph and spiral
Each grammar item has: id, difficulty (d), prereqs (IDs), spiralOf (the earlier pass of the same topic, or "–"), skillOffsets. The spiral rule: a topic cluster reappears at increasing depth; a later pass lists the earlier pass in spiralOf and also in prereqs, so the earlier pass's FSRS stability feeds the later pass's readiness. Spiral chains in section 3.2.2 (subjuntivo, ser/estar, past tenses, pronouns, por/para, conditionals, relatives, connectors, periphrases, register).

Schema extension (to W11 7.1 GrammarPoint):
```ts
interface GrammarPoint { id: string; lang: "es"; cefrPivot: CEFR; /* milestone, derived from d */
  difficulty: number;            // 0-100
  prereqs: string[]; spiralOf?: string;
  skillOffsets?: {R?:number; L?:number; S?:number; W?:number};
  frContrast?: string;           // id of a contrast card (FR-ES)
  priority: "A"|"B"|"C"; variety?: "es-ES"|"es-419"|"both"; }
interface LearnerPosition { skill: Skill; theta: number; se: number; updated: string }
```

---
## 2. Transfer and interference by L1 (DE and EN worked out; any L1 supported by tags)

### 2.1 What helps
- English speakers: a very large Latin-derived lexicon is transparent (nación, importante, administración, problema, información); regular -tion/-ción, -ity/-idad, -ous/-oso, -ly/-mente patterns give a systematic cognate rule set (build it as a rule table, then add exceptions). Roman alphabet; SVO order.
- German speakers: grammatical gender and agreement are familiar; case thinking helps with clitic pronouns (me/te/lo/le); modal + infinitive, reflexive verbs, perfect with haben/sein-like auxiliary logic (Spanish uses only haber), word-order awareness; many international words (Problem, Information, Universität).
- Both: no new script; phonetically regular spelling after a short rule set (better than English or French).
- Hypothesis (design, not measured): expect fast early reading gains (θ_R rises faster than θ_L or θ_S) because of cognates.

### 2.2 Main traps for DE/EN natives (mapped to items)
| Area | Trap (EN or DE habit) | Spanish reality | IDs |
|---|---|---|---|
| ser/estar | one verb "to be"/"sein" | two verbs, meaning change with adjectives | ES033, ES036–ES038 |
| Pro-drop | always expressing the subject | drop the subject pronoun; keep for contrast | ES016 |
| Gender | EN has none; DE gender differs from ES (das Mädchen n.; el mar/la mar; la sal vs das Salz) | learn article with noun; -o/-a, -ción, -dad rules | ES001–ES002, ES010 |
| Articles | EN omits for generics ("I like music") | el/la with generics (me gusta la música); zero article for professions | ES002, ES006 |
| gustar-type verbs | I like X → Ich mag X | X pleases me; verb agrees with X | ES019 |
| Personal a | none | a before human specific direct object | ES021 |
| Past tenses | EN simple past vs present perfect; DE Perfekt for everything in speech | Spain: perfecto for unfinished periods (hoy, esta semana), indefinido for finished time; imperfecto for background | ES054–ES064 |
| Subjunctive | EN/DE rarely mark it; DE Konjunktiv II partially similar to imperfect subj. | frequent after wishes, doubt, emotion, time clauses with future meaning | ES075–ES090 |
| cuando + future | "when you arrive" (present) | cuando llegues (subj) | ES080 |
| Clitics | pronoun after the verb in EN/DE | before the finite verb; attached to infinitive/gerund/imperative | ES020–ES026 |
| Prepositions | direct translation (think of → pensar de) | pensar en, soñar con, depender de | ES106 |
| por/para | for → für/für | two prepositions | ES102–ES103 |
| Word order | DE V2 / verb-final habits | flexible, VS order common; questions without do-support or inversion obligation | ES111 |
| Negation | EN not/ DE nicht | no + verb; double negation (no veo a nadie) | ES110 |
| Questions/exclamation marks | none | ¿…? ¡…! | ES108, ES130 |
| Vowels | EN/DE diphthongise or reduce unstressed vowels | five pure, short vowels, no reduction | P1 |
| Orthography | h silent; b/v same; c/z/s; ñ; ll; j | systematic but different from EN/DE | ES129 |
| Numbers/dates | EN comma/period; DE similar | Spain uses dot for thousands, comma for decimals (1.000; 3,5); 24-hour/12-hour mix | ES125 |
| Politeness | du/Sie → tú/usted; EN single you | tú/usted/vosotros/ustedes | ES017, ES133 |

### 2.3 EN/DE false friends and cognate traps (support-language specific; show the learner's own support language first)
Own list from standard teaching knowledge; needs an LLM + dictionary pass before use. Risk 1 = frequent.
| Spanish | Real meaning | Looks like (EN or DE) | Risk |
|---|---|---|---|
| embarazada | pregnant | EN embarrassed | 1 |
| éxito | success | EN exit | 1 |
| constipado | having a cold | EN constipated | 1 |
| actual / actualmente | current / currently | EN actual / actually (en realidad); DE aktuell is a true friend | 1 |
| eventual | possible/temporary | EN eventual (final) | 2 |
| sensible | sensitive | EN sensible (= sensato) | 1 |
| pretender | intend | EN pretend (= fingir) | 1 |
| asistir | attend | EN assist (= ayudar) | 1 |
| realizar | carry out | EN realize (= darse cuenta) | 2 |
| librería | bookshop | EN library (= biblioteca) | 1 |
| carpeta | folder | EN carpet (= alfombra) | 2 |
| ropa | clothes | EN rope (= cuerda) | 2 |
| sopa | soup | EN soap (= jabón) | 2 |
| fábrica | factory | EN fabric (= tela) | 2 |
| largo | long | EN large (= grande/ancho) | 1 |
| soportar | endure | EN support (= apoyar) | 2 |
| introducir | insert, bring in | EN introduce (a person = presentar) | 1 |
| parientes | relatives | EN parents (= padres) | 1 |
| molestar | bother | EN molest | 2 |
| lectura | reading | EN lecture (= conferencia/clase) | 1 |
| colegio | school | EN college (= universidad) | 2 |
| campo | countryside/field | EN camp (= campamento) | 3 |
| firma | signature | EN firm (= empresa) | 2 |
| delito | crime | EN delight | 3 |
| gracioso | funny | EN gracious | 3 |
| aplicar | apply (a rule), put on | EN apply for (= solicitar) | 2 |
| bolsa | bag; stock exchange | DE Bolsa? none; DE Bolzen | 3 |
| alto | tall, high | DE alt (old = viejo) | 1 |
| arm? | – | DE arm (poor) vs ES brazo/arma | 3 |
| rato | a while | DE Rat | 3 |
| gift-type | – | DE Gift (poison) vs regalo | 3 |
| mesa, Kind-type | – | – | – |
| también | also | DE tambien none | – |
Rows marked with "?" or "-type" are placeholders to be replaced during the LLM check; keep only verified false friends. The trap card = cloze with the calque as distractor; the error bank logs EN/DE as trigger.

### 2.4 Pronunciation notes for DE/EN natives (and a one-line note for other L1s)
| Sound | Issue | Note |
|---|---|---|
| /ɾ/ and /r/ (r vs rr) | EN approximant r; DE uvular r transfers badly; both lack tap/trill | tap in pero/para, trill in perro/carro/initial r; tongue-tip drills |
| Vowels | EN/DE diphthongise, reduce unstressed vowels, have long/short pairs | five pure vowels, constant quality; ½-length |
| /b d g/ allophones | EN/DE use stops everywhere; Spanish uses soft fricatives [β ð ɣ] between vowels | recognise; produce softly |
| b vs v | EN/DE have v /v/ or /f/; Spanish one phoneme | same sound; spelling only |
| /x/ jota | DE ch [x] transfers; EN has no /x/ (uses h) | Spain: strong |
| /θ/ and /s/ (distinción) | EN has /θ/ (th); DE lacks /θ/ | Spain: c before e/i and z = [θ]; seseo/ceceo awareness |
| /ɲ/, /ʎ/, /tʃ/ | ñ new for EN/DE; ll mostly = y | |
| Stress | free stress in EN/DE; Spanish stress is lexical and marked in spelling | stress triplets, tilde rules |
| Rhythm | stress-timed (EN/DE) vs syllable-timed | even syllable length; vowels not reduced |
| Initial glottal stop (DE) | blocks linking | link across words (sinalefa: la_hora) |
| Final devoicing (DE) | final -d, -b, -g | Spanish final d (verdad) soft; do not devoice to t |
| Other L1s (optional note) | Mandarin: tap/trill, /θ/, voiced stops, vowel insertion in s+C; Japanese: r is a tap (positive transfer), vowels pure (positive), /θ/ and consonant clusters (epenthesis), l/r merger; French: uvular r, nasal vowels, /y/, final stress. Pack stays language-agnostic: HVPT sets carry a risk-by-L1 tag; only the user's L1 tag filters the minimal-pair list | |

### 2.5 Any L1 (general design)
Onboarding asks for L1 and support language(s) (DE and EN ship first; the support language is never forced to equal the L1). Every trap card, minimal-pair set and cognate hint carries L1 risk tags (de, en, fr, zh, ja, it, pt, ar, tr, ... open list); the engine shows only the tags matching the user's L1s. To add an L1, a contributor writes a short trap table like 2.2 and 2.4 for that L1; the curriculum, graph and engine are unchanged. L1s without a trap table get the neutral version (no L1-specific warnings) and a generic Romance/non-Romance note. Romance-language L1s (French, Italian, Portuguese, Catalan) get a cognate-boost prior (θ_R +8 to +12 design guess) and an interference warning list similar to 2.7.

### 2.6 Support-language content rule
Every explanation, gloss and error message exists in the support language(s) chosen at onboarding (DE and EN first; others are generated and spot-checked by a speaker); glosses are short; grammar names use the same terms as the app's other packs (e.g. "subjuntivo (Konjunktiv)"). Spanish-only mode is switchable from B1.

### 2.7a False friends FR↔ES list (belongs to the OPTIONAL module; default off)
Own list from standard teaching knowledge; every item needs an LLM + dictionary check before use (as in W10 3.3). Risk 1 = frequent, 3 = rare.

| Spanish | Spanish meaning | French look-alike (and its meaning) | Risk | Notes |
|---|---|---|---|---|
| embarazada | pregnant | embarrassée (gênée) → avergonzada/apurada | 1 | also EN embarrassed |
| éxito | success | exit/sortie → salida | 1 | EN exit trap; FR succès |
| constipado | having a cold | constipé → estreñido | 1 | |
| salir | go out, leave | sortir (also "go out") | 1 | mostly true friend; salir de + place; sortir ≠ sacar/sortear |
| ropa | clothes | robe → vestido | 1 | |
| largo | long | large → ancho | 1 | EN large |
| librería | bookshop | librairie (true), bibliothèque → biblioteca | 2 | |
| carta | letter, menu | carte (map, card) → mapa/tarjeta | 1 | |
| quitar | remove | quitter (leave) → dejar/irse | 1 | |
| dejar | leave, let, stop | laisser (let/leave) | 2 | dejar de + inf = stop |
| esperar | wait; hope | espérer (hope only) | 1 | |
| atender | attend to, serve | attendre → esperar | 1 | |
| asistir | attend an event | assister (same) | – | true friend; assist = ayudar |
| sensible | sensitive | sensible (same) vs sensato (sensible) | 2 | EN sensible |
| actual | current | actuel (same) | – | EN actual = real = real |
| tirar | throw; pull | tirer (pull) | 1 | |
| pretender | aim, intend | prétendre (claim) | 2 | EN pretend = fingir |
| suceso | event | succès → éxito | 1 | |
| realizar | carry out | réaliser (also realise) | 3 | |
| soportar | endure | supporter (endure / also support) | 3 | EN support = apoyar |
| coche | car | cochon/pig → cerdo | 1 | |
| burro | donkey | beurre → mantequilla | 1 | |
| pelo | hair | peau → piel | 1 | |
| vaso | glass | vase → jarrón | 1 | |
| rato | a while | rat → rata | 3 | |
| lugar | place | lugar vs lieu | – | true |
| molestar | bother | molester (mistreat) → maltratar | 2 | |
| grande | big | grand (also tall) → alto | 2 | apocope gran |
| mucho | much | moche (ugly) → feo | 3 | |
| tomar | take, drink | tomber → caer | 1 | |
| caliente | warm/hot | chaud | – | |
| fecha | date | fait/fête | 3 | fiesta = fête |
| actualmente | currently | actuellement | – | true; EN actually = en realidad |
| eventual | possible/temporary | éventuel (possible) | 3 | EN eventually = finalmente |
| parientes | relatives | parents (parents) → padres | 1 | |
| colegio | school | collège (lower secondary) | 2 | |
| campo | field, countryside | camp (camp) → campamento | 3 | |
| firma | signature | firme (firm) → empresa | 2 | EN firm |
| Spain vs LatAm | coger (take; vulgar in Arg/Mex), coche/carro, móvil/celular | – | 1 | see 3.4 |

DE-triggered: bolsa (bag; Stock Exchange) vs Bolsa-like; alto (tall) vs alt (old); gracia (charm/joke) vs Grazie; fábrica (factory) vs Fabrik is true; mina; tarde (afternoon/late) vs tarde. [unverified: whole list; DE items low value].

Design for FR↔ES false friends: store with tags ff:FR, ff:EN, ff:DE and risk; card "trap" = cloze with the FR-calque as distractor (W10 T07 pattern). The error bank logs the triggering language.


### 2.7b Optional module design (FR↔ES interference; default off)
Only for users who study French as well (e.g. the owner). Off by default for colleagues. Design hypothesis, not evidence.
1. Contrastive cards only after both items are individually stable: a Spanish item gets a "Contrast lab" card against French only when the ES item has FSRS stability ≥ about 5 days and the French counterpart is known; sessions run in the Spanish world and use a "Frenchy?" prompt; the French item is shown as a short text, never a French exercise.
2. Colour-coded worlds: Spanish = azulejo blue/ochre/terracotta with the gecko mascot; French = rose/cream (romantic); Japanese = anime palette. Different font weights, UI sounds, mascot voices, TTS voices. A visible language chip on every card; correct-language voice only (never an English-accented Spanish voice).
3. Never in the same micro session: micro sessions are single-language; a cooldown of at least 4 hours (soft; default 1 day for FR↔ES contrast items) between a French and a Spanish session; deep sessions may use only one Romance language per day. Interleaving ES with JA is allowed (distant).
4. Separate scheduling queues per language and per contrast pair; leech rule: if a FR-calque error occurs 3 times, move the item into a "Contrast lab" mini-set (3 minutes, ES-only) with an explicit comparison table.
5. Tagged errors: INT-FR (calque or substitution), INT-EN, INT-DE. Daily error bank view shows which language is leaking.
6. Pronunciation hygiene: before ES shadowing, 1 minute of vowel warm-up (a e i o u pure, no nasalisation); ES TTS voice set separate from FR.
7. Metrics: log INT-FR rate per 100 productions; if above a threshold (e.g. 8/100), pause new contrastive items and rerun contrast lab for the top-3 areas.

---
## 3. Full A1 → C1 curriculum (continuous scale, same structure as W10)

### 3.1 Level ladder with checkpoints (milestones on the 0–100 scale; per skill)
Checkpoints are app-defined performance tasks (learner or rubric rated, re-run every 4 weeks). Speed and length numbers are design targets (estimates, not published norms). Learners start anywhere between A0 and C1 and are probed, not placed. Spanish speech runs fast: about 160–200 words per minute in natural talk [unverified estimate], faster in some Spain regions.

| Milestone (d) | Listening (L) | Reading (R) | Speaking (S) | Writing (W) |
|---|---|---|---|---|
| A1 (10) | Greetings, numbers, slow clear sentences | Signs, menus, short messages | Introduce self, simple questions | Form fields, 30-word postcard |
| A2 (25) | Gist of slow clear talk on daily topics; one replay | 150-word simple texts; 70% with glosses | 60 s on daily routine and past weekend; present and perfecto/indefinido with errors | 80-word message with 3 connectors (porque, pero, y) |
| A2+ (33) | Easy-Spanish street interview, 2 min, 60% gist | Graded reader, 1,500 words, 70% | 90 s narration of a trip using indefinido vs imperfecto | 120-word email, formal/informal switch (tú/usted) |
| B1 (42) | Clear standard speech (Spain or Mexico) on familiar topics, one replay: 70% on 3-min clip | News brief, 400 words; 70% questions; about 110 wpm | 2 min opinion with reasons; 5+ connectors; asks for clarification | 150-word email or blog entry; many agreement/tense slips tolerated |
| B1+ (51) | 5-min podcast for learners (Hoy Hablamos style) without transcript: 70% gist, 5 detail points | Blog or article 600 words, about 140 wpm, ≤ 8 lookups | 3 min unprepared story; subjuntivo core triggers mostly right (≥ 3 correct/4) | 200-word argumentative paragraph with one counter-point; ≤ 12 tagged errors/100 words |
| B2 (60) | Native radio interview 8 min, one play, 70% on gist and detail; understands Andalusian s-aspiration and Mexican speech | 900–1,000-word article/essay and a literary extract with a gloss; 70%; about 180 wpm | DELE-B2-like: 5-min monologue from a document after prep, 8 min exchange; at most 1 misunderstanding from pronunciation | 250-word essay or formal letter in 60–80 min; ≥ 8 connector types; ≤ 6 errors/100 words |
| B2+ (70) | 15-min conversation or lecture; follows overlapping speakers; reductions (pa', to, vamos pa) | Novel chapter (3,000 words) with 6 lookups; reads opinion pieces from El País-type press | 3 min unprepared on an abstract topic; spontaneous imperfect subjunctive (quisiera, si tuviera) | 300 words in 50 min, nominalisation, passive, relatives with cuyo/el cual |
| C1 (80) | Films and series without subtitles most of the time; irony, humour, regional variation; lecture 30 min | Dense essays and literary texts, implicit attitude; 250 wpm | 6–8 min unprepared, register switch tú/usted/colloquial, disfluency under 10/min | Synthesis from 2 sources (250–300 words) with no copied phrases over 5 words; ≤ 4 errors/100 words |

A0 is the on-ramp below A1 (d 0–8: alphabet, greetings, numbers, cognates, first sounds). There is no assumed starting profile.

### 3.2 Grammar syllabus (146 items, prefix ES)

Columns: id | d (0–100 difficulty) | prereqs | spiralOf | pattern (own) | note | pri. The note column holds the Spanish-side trap; FR comparisons in it belong to the OPTIONAL FR↔ES module (2.7) and are hidden by default (for DE/EN traps see 2.2). "Pri": A = pack core (MVP content and placement items), B = needed for full A1–C1, C = recognition or late polish. Skill tags in the app: every item carries R/L/S/W states and the offsets in A.2. All examples are original.

#### 3.2.1 Items

**NO – Nouns, determiners, adjectives, quantifiers**
| id | d | prereqs | spiralOf | pattern | note (vs French) | pri |
|---|---|---|---|---|---|---|
| ES001 | 4 | – | – | gender and number of nouns (-o/-a, -s/-es); el/la agree | like FR; -ma/-aje words masculine (el problema, el viaje) where FR varies | B |
| ES002 | 5 | ES001 | – | articles el/la/los/las, un/una/unos/unas; el + stressed a- (el agua, las aguas) | no partitive du/de la; zero article for mass nouns (como pan) | A |
| ES003 | 7 | ES001 | – | adjective agreement and default post-noun position (una casa grande) | like FR; meaning-changing positions less than FR | B |
| ES004 | 9 | ES002 | – | demonstratives este/ese/aquel (three-way) | FR has two (ce/ce…là): ese vs aquel is new | A |
| ES005 | 8 | ES002 | – | unstressed possessives mi/tu/su/nuestro/vuestro (agree with the noun, su = ambiguous) | su = son/sa/leur/votre; vuestro for vosotros | A |
| ES006 | 11 | ES002 | – | contractions al/del; article use with days, body parts, languages; no article before professions | like FR au/du; no article: soy médico | B |
| ES007 | 14 | ES003 | – | quantifiers mucho/poco/bastante/demasiado/todo/cada/otro (invariable before adjectives) | beaucoup de → mucho/a; mucho agrees with noun | A |
| ES008 | 16 | ES003 | – | apocope: un, algún, ningún, buen, mal, primer, tercer, gran, san, cien | FR no apocope; gran vs grande | B |
| ES009 | 18 | ES003 | – | comparatives and superlatives (más/menos…que, tan…como, el más…de, mejor/peor/mayor/menor) | plus/moins → más/menos; que vs de (más de dos) | A |
| ES010 | 22 | ES001 | – | irregular gender/number (la mano, el día, el mapa; -z → -ces; stress shift joven/jóvenes, examen/exámenes; lunes) | different from FR plural rules | B |
| ES011 | 24 | ES005 | – | stressed possessives (el mío, un amigo mío, de mí) | like FR le mien; use with ser | B |
| ES012 | 30 | ES009 | – | -ísimo, diminutives -ito/-illo, augmentatives -ón/-azo (pragmatics: affection, size) | FR -issime is rare; diminutives very frequent in Spain | B |
| ES013 | 38 | ES002 | – | neuter lo (lo + adj, lo que, lo de, lo mejor de) | ce que/ce qui → lo que; no FR equivalent for lo + adj | A |
| ES014 | 52 | ES009 | ES009 | advanced comparison (cuanto más…más, de lo que, del que, cada vez más) | plus…plus; de lo que = que ne + comparative | C |
| ES015 | 28 | ES003 | – | adverbs in -mente (fem. adjective + mente; only last takes -mente in series) | like FR -ment | B |
| ES140 | 38 | ES003 | ES003 | agreement in long noun phrases and with collective nouns | FR parallel | B |
| ES141 | 46 | ES007 | ES007 | advanced quantifiers (todo el, cualquiera, ambos, varios, sendos) | quelques/plusieurs | C |
| ES143 | 26 | ES001 | – | feminine of professions/titles (-a, -esa, -triz, -isa; la presidenta; common gender -ista) | FR madame le ministre issues | B |
| ES146 | 34 | ES005 | – | mismo, propio, solo/sólo (tilde diacrítica dropped), demasiado | même → mismo/propio | B |

**PR – Pronouns and se**
| id | d | prereqs | spiralOf | pattern | note | pri |
|---|---|---|---|---|---|---|
| ES016 | 3 | ES148 | – | subject pronouns, pro-drop, usted/ustedes | FR requires subject; drop it in Spanish | A |
| ES017 | 12 | ES016 | – | vosotros/vosotras vs ustedes; Spain uses both | no FR counterpart for vos tros; LatAm uses ustedes only | A |
| ES018 | 14 | ES016 | – | prepositional pronouns (mí, ti, conmigo, contigo, consigo; entre tú y yo) | moi/toi; con + mí = conmigo | B |
| ES019 | 12 | ES016 | – | indirect object le/les, me/te/nos/os; gustar-type verbs (me gusta, le duele, nos encanta) | plaire à constructions reversed (like FR) | A |
| ES020 | 16 | ES016 | – | direct object lo/la/los/las, me/te/nos/os | le/la/les same | A |
| ES021 | 17 | ES020 | – | personal a (veo a Marta; no a la mesa) | not in FR; omit before things | A |
| ES022 | 14 | ES016 | – | reflexives (levantarse, llamarse) | FR se lever same logic; more verbs reflexive in ES | B |
| ES023 | 28 | ES019, ES020 | – | double pronouns, le/les + lo → se lo (se lo di); order se-me-te-lo | FR le lui; Spanish se lo ≠ reflexive | A |
| ES024 | 30 | ES020, ES019 | – | clitic placement: before finite verb; attached to infinitive/gerund/affirmative imperative; optional with periphrasis (lo quiero ver / quiero verlo) | FR always before the infinitive; ES attaches (verlo) | A |
| ES025 | 26 | ES019 | – | clitic doubling (a mí me gusta, a Juan le di el libro, le dije a Ana) | no FR equivalent except dislocation | A |
| ES026 | 40 | ES019, ES020 | – | leísmo, laísmo, loísmo: Spain accepts le for a male person as DO (le vi), rejects laísmo/loísmo | FR has le/lui split only; Spain vs LatAm: LatAm uses lo | B |
| ES027 | 36 | ES022 | – | se impersonal and pasiva refleja (se habla español; se venden pisos) | FR on/se; verb agrees with plural noun | A |
| ES028 | 44 | ES027, ES019 | ES027 | accidental/unplanned se (se me cayó, se nos olvidó) | FR no equivalent; "to me happened" structure | B |
| ES029 | 50 | ES028 | ES028 | other se uses: dative of interest (me lo comí), se with change of meaning (ir/irse, dormir/dormirse) | FR s'en aller vs aller | C |
| ES030 | 20 | ES016 | – | indefinites and negatives (alguien/nadie, algo/nada, algún/ningún, alguno/ninguno) | FR personne/rien with ne | A |
| ES031 | 22 | ES016 | – | relatives: que, donde, quien (after a preposition), cuando | que for qui/que; dont → del que/cuyo | A |
| ES032 | 48 | ES031 | ES031 | el que/la que/lo que/el cual/cuyo/quien; relatives with prepositions | dont, lequel; cuyo agrees with possessed noun | B |

**VB – Verb be/have, present, periphrases**
| id | d | prereqs | spiralOf | pattern | note | pri |
|---|---|---|---|---|---|---|
| ES033 | 8 | ES016 | – | ser vs estar core: identity, origin, profession, time → ser; location of things, states, results → estar | FR être only; major trap | A |
| ES034 | 8 | – | – | hay (impersonal haber) vs estar (hay un parque / el parque está aquí) | il y a; definite items need estar | A |
| ES035 | 10 | – | – | tener expressions (tener hambre, sed, frío, años, ganas, que + inf) | FR avoir faim same; ES tener que = devoir | A |
| ES044 | 6 | ES016 | – | forms ser, estar, ir, haber, tener | irregular like FR | A |
| ES041 | 4 | ES016 | – | present regular -ar/-er/-ir | like FR present | A |
| ES042 | 10 | ES041 | – | irregular first person (tengo, hago, pongo, salgo, conozco, doy, sé, veo, oigo, traigo) | FR irregular different | A |
| ES043 | 12 | ES041 | – | stem changes e>ie, o>ue, e>i, u>ue (jugar) in stressed forms; nosotros/vosotros regular | FR similar in few verbs | A |
| ES045 | 14 | ES041 | – | present for near future, habit, instructions | | B |
| ES046 | 14 | ES041 | – | gerundio forms and estar + gerundio (irregular: leyendo, durmiendo, diciendo) | FR être en train de | A |
| ES047 | 14 | ES041 | – | ir a + inf, acabar de + inf, volver a + inf | FR aller + inf, venir de | A |
| ES048 | 18 | ES041 | – | modal verbs poder, deber, tener que, hay que, deber de (probability) | FR devoir covers both | B |
| ES049 | 16 | ES041 | – | saber vs conocer; pedir vs preguntar; llevar vs traer; quedar vs quedarse | demander/ savoir/connaître split differently | A |
| ES036 | 30 | ES033 | ES033 | ser/estar + adjectives with changed meaning (aburrido, listo, rico, abierto, verde, vivo) | FR no split | A |
| ES037 | 36 | ES036 | ES036 | ser/estar + participle, events (la boda es en...), estar + gerund, resultative vs passive | | A |
| ES038 | 60 | ES037 | ES037 | ser/estar in discourse (es que, está siendo, ser de/estar de, está de moda) | | C |
| ES039 | 22 | ES041 | – | hacer in weather and time (hace calor; hace dos años; desde hace) | il y a, depuis | A |
| ES040 | 28 | ES041 | – | ir/venir, llevar/traer from speaker's viewpoint; quedar | venir vs aller; Spanish uses ir to a place where the listener is | B |
| ES050 | 44 | ES049 | – | verbs of change (ponerse, volverse, hacerse, quedarse, convertirse en, llegar a ser) | devenir covers all | B |
| ES051 | 28 | ES046, ES047 | – | aspectual periphrases (seguir + gerundio, llevar + gerundio, dejar de, empezar a, ponerse a) | | A |
| ES052 | 52 | ES051 | ES051 | advanced periphrases (acabar + gerundio, terminar por, llegar a, soler, andar + gerundio, venir + gerundio) | FR finir par | B |

**PAST – past tenses (Spain norm)**
| id | d | prereqs | spiralOf | pattern | note | pri |
|---|---|---|---|---|---|---|
| ES053 | 16 | ES041 | – | participles: -ado/-ido; irregular (hecho, dicho, visto, puesto, escrito, abierto, roto, vuelto, muerto, cubierto) and -ído hiatus (leído, oído) | FR participe forms different | A |
| ES054 | 18 | ES053 | – | pretérito perfecto: haber + participle (he comido); no agreement | PC with avoir/être; ES only haber; no agreement | A |
| ES055 | 16 | ES041 | – | pretérito indefinido regular forms | like FR passé simple (literary) but used orally | A |
| ES056 | 22 | ES055 | – | indefinido irregular (fui, hice, dije, tuve, estuve, pude, puse, supe, vine, quise, traje, di, vi) | strong stems differ from FR | A |
| ES057 | 28 | ES056 | – | indefinido spelling and stem changes (busqué, llegué, empecé; pidió, durmió; leyó, creyeron) | | B |
| ES058 | 18 | ES041 | – | imperfecto forms (-aba, -ía; irregular ser/ir/ver) | like FR imparfait | A |
| ES059 | 24 | ES054, ES055 | – | perfecto vs indefinido in Spain: perfecto for time not finished (hoy, esta semana, este año, ya, nunca, todavía no); indefinido for finished time (ayer, anoche, el año pasado, en 2010) | PC is neither: critical trap; Spain also uses perfecto for recent past; LatAm indefinido | A |
| ES060 | 30 | ES055, ES058 | – | indefinido vs imperfecto (event vs background, interrupted action, habit) | PC+imparfait vs ES indefinido+imperfecto; Spanish "narrative PC" does not exist | A |
| ES061 | 42 | ES060 | ES060 | verbs that change meaning (supe/sabía, conocí, quise/no quise, pude, tuve que) | FR savoir PC vs imparfait too | B |
| ES062 | 34 | ES053, ES058 | – | pluscuamperfecto (había + part.) | like FR plus-que-parfait | A |
| ES063 | 48 | ES060, ES062 | ES060 | narrative layering and time markers (hacía… que, llevaba + gerundio, acababa de, al + inf, mientras) | | B |
| ES064 | 40 | ES059 | ES059 | variation: LatAm indefinido for today; written Spain; hace + time + que | | B |
| ES065 | 85 | ES062 | – | pretérito anterior (apenas hubo…): recognition only | passé antérieur literary | C |

**FC – Future, conditional, si-clauses**
| id | d | prereqs | spiralOf | pattern | note | pri |
|---|---|---|---|---|---|---|
| ES066 | 24 | ES041 | – | futuro simple: infinitive + -é; irregular stems (tendr-, vendr-, pondr-, saldr-, valdr-, habr-, podr-, sabr-, cabr-, querr-, har-, dir-) | like FR; stems differ (dir-, har-) | A |
| ES067 | 40 | ES066 | ES066 | future for probability/concession (estará en casa; será caro, pero…) | FR futur conjecture exists | B |
| ES068 | 28 | ES066 | – | condicional simple (same stems + -ía) | like FR conditionnel | A |
| ES069 | 44 | ES068 | ES068 | conditional uses: courtesy, advice, probability in past (serían las tres), future in the past | FR journalistic cond. | B |
| ES070 | 52 | ES054, ES066, ES068 | – | futuro perfecto and condicional perfecto (habrá llegado; habría ido) | | B |
| ES071 | 26 | ES041, ES066 | – | real conditions (si + present → present/future/imperative) | like FR; never si + future | A |
| ES072 | 50 | ES068, ES084 | – | si + imperfecto de subjuntivo → condicional | FR si + imparfait → cond; subjunctive form here | A |
| ES073 | 64 | ES072, ES087 | ES072 | si + pluscuamperfecto subj → condicional perfecto | FR plus-que-parfait; subj in ES | B |
| ES074 | 72 | ES073 | ES073 | mixed conditionals, como si + subj, de + infinitive (de saberlo…), y si… | | C |

**SJ – Subjuntivo spiral (the main spiral chain)**
| id | d | prereqs | spiralOf | pattern | note | pri |
|---|---|---|---|---|---|---|
| ES075 | 20 | ES042, ES043 | – | presente de subjuntivo: stem of yo-form + opposite vowel (hable, coma, viva) | FR uses 3pl stem; ES uses 1sg stem | A |
| ES076 | 24 | ES075 | – | irregulars (sea, esté, vaya, haya, sepa, dé, vea) and spelling (busque, pague, empiece, coja, siga, conozca); stem changes (pidamos, durmamos) | | A |
| ES077 | 26 | ES076 | – | pass 1 (A2 starter): quiero que, ojalá, es mejor que, para que + subj | FR vouloir que same | A |
| ES078 | 40 | ES077 | ES077 | pass 2 (B1 core): influence (pedir, aconsejar, permitir), emotion (me alegro de que), doubt/denial (dudo que, no creo que); indicative after creer/pensar/saber | FR subjonctif after penser negative; ES larger set | A |
| ES079 | 42 | ES078 | ES078 | impersonal expressions: es importante/necesario/posible/probable/una pena que; es verdad que + indicative | | A |
| ES080 | 46 | ES078 | ES078 | time clauses: cuando/en cuanto/hasta que/antes de que/después de que + subj (future) vs indicative (habit/past) | FR quand + futur: biggest trap | A |
| ES081 | 46 | ES077 | ES077 | purpose/result: para que, a fin de que, sin que, de modo que (subj for purpose, indicative for result), con tal de que | | B |
| ES082 | 54 | ES078, ES031 | ES078 | pass 3: subj in relatives (busco a alguien que hable; no hay nadie que sepa) | FR subj after superlative/chercher | B |
| ES083 | 58 | ES082 | ES082 | concessive: aunque + ind/subj, a pesar de que, por más que, por mucho que | FR bien que + subj; aunque + ind ok | B |
| ES084 | 48 | ES056, ES076 | – | imperfecto de subjuntivo forms: 3pl indefinido stem − ron + -ra (-se alternate); nosotros accent (habláramos) | FR imparfait du subj. literary only | A |
| ES085 | 52 | ES084, ES078 | ES078 | imp. subj uses: quisiera, courtesy, ojalá tuviera, me pidió que viniera, sequence after past main | FR rare; ES everyday | A |
| ES086 | 50 | ES054, ES076 | ES078 | perfecto de subjuntivo (haya + part.): no creo que haya llegado | FR subj passé | B |
| ES087 | 62 | ES084, ES062 | ES086 | pluscuamperfecto de subj (hubiera + part.): ojalá hubiera… | FR rare | B |
| ES088 | 64 | ES085, ES086, ES087 | ES085 | sequence of tenses (concordancia) with all four subj tenses | | B |
| ES089 | 70 | ES083 | ES083 | quizá/tal vez/acaso + subj/ind; sea como sea, lo que sea, por muy…que, como + subj | | C |
| ES090 | 84 | ES088, ES089 | ES089 | C1 nuance: mood changing meaning (dice que viene/dice que vengas), no es que + subj, lo cual, presupposition | FR no equivalent | C |
| ES091 | 88 | ES084 | ES084 | -se forms, literary subjunctive, recognition | | C |

**IM – Imperative and non-finite**
| id | d | prereqs | spiralOf | pattern | note | pri |
|---|---|---|---|---|---|---|
| ES092 | 18 | ES042 | – | imperative tú affirmative (= 3sg; di, haz, ve, pon, sal, sé, ten, ven) | FR imperative = 2sg present | A |
| ES093 | 26 | ES076, ES092 | ES092 | usted/ustedes imperatives and all negative imperatives (no + subj form) | | A |
| ES094 | 26 | ES092, ES017 | ES092 | vosotros: infinitive − r + d (hablad); idos; negative no habléis; spoken infinitive "¡callar!" | no FR counterpart | A |
| ES095 | 32 | ES092, ES024 | ES024 | imperative + clitics, accent (dámelo, díselo, no me lo des) | FR donne-le-moi | A |
| ES096 | 40 | ES093 | ES093 | nosotros: vamos a / subj; vos imperative awareness (hablá, comé) | | C |
| ES097 | 30 | ES041 | – | infinitive uses (al + inf, después de, sin, antes de); verb + inf government | | B |
| ES098 | 40 | ES046, ES097 | ES046 | gerund vs infinitive; en + gerundio does not exist: "by" = gerund; no adjectival gerund | FR en + participe présent | A |
| ES099 | 36 | ES077, ES097 | ES077 | infinitive vs subjunctive (quiero ir / quiero que vayas; same vs different subject) | FR same logic | A |
| ES100 | 72 | ES053 | – | participial clauses (una vez terminado el trabajo, …) | FR participes absolus | C |

**PP – Prepositions**
| id | d | prereqs | spiralOf | pattern | note | pri |
|---|---|---|---|---|---|---|
| ES101 | 10 | – | – | a/en/de/con/sin basics; en vs a with motion (voy a, estoy en) | à/en/de; en for location | A |
| ES102 | 20 | ES101 | – | por vs para core (finalidad/destino → para; causa/medio/tiempo → por) | pour covers both; trap | A |
| ES103 | 40 | ES102 | ES102 | por vs para spiral: agent, exchange, deadline, opinion, estar por/para | | B |
| ES104 | 14 | – | – | motion/place: desde, hasta, hacia, entre, cerca de, delante de | | B |
| ES105 | 32 | ES039 | – | time: desde, desde hace, hace, durante, dentro de, en, a los X años | depuis/il y a/pendant | A |
| ES106 | 36 | ES101 | – | verb + preposition (pensar en, soñar con, depender de, fijarse en, acordarse de, quedar en) | many differ from FR | A |
| ES107 | 56 | ES101 | ES106 | complex prepositions (con respecto a, en cuanto a, a través de, mediante, según) | | C |

**SX – Questions, syntax, discourse**
| id | d | prereqs | spiralOf | pattern | note | pri |
|---|---|---|---|---|---|---|
| ES108 | 6 | – | – | interrogatives (qué, quién, dónde, cuándo, cómo, cuánto); ¿ and ¡ | no est-ce que; open ¿ | A |
| ES109 | 24 | ES108 | ES108 | qué vs cuál, adónde, por qué/porque/porqué/por que | quel vs qu'est-ce | A |
| ES110 | 14 | – | – | negation (no, nunca, jamás, tampoco, ni…ni; double negatives) | | B |
| ES111 | 30 | ES033 | – | word order and focus (subject after verb: llegó Ana; ¿Qué quiere Juan?) | FR inversion differs | B |
| ES112 | 22 | – | – | exclamations (¡qué + adj!, ¡cuánto!, ¡vaya!) | | B |
| ES113 | 18 | – | – | confirmation tags (¿verdad?, ¿no?, ¿eh?) | n'est-ce pas | B |
| ES114 | 34 | ES054, ES058 | – | reported speech: decir que/preguntar si, tense backshift, deixis | | A |
| ES115 | 56 | ES114, ES085 | ES114 | reported commands (dijo que viniera/me pidió que), reported with subj | | B |
| ES116 | 20 | – | – | ya/todavía/aún/ya no/todavía no | déjà/encore | A |
| ES117 | 28 | – | – | cause/consequence connectors (porque, como, ya que, así que, por eso) | | A |
| ES118 | 30 | – | – | contrast (pero, sino, sino que, aunque, sin embargo, en cambio) | mais/sino distinction | A |
| ES119 | 60 | ES117, ES118 | ES118 | advanced discourse markers (en primer lugar, por otra parte, cabe señalar, no obstante, en definitiva) | | B |
| ES120 | 56 | ES032 | ES032 | clefts (fue Pedro quien…, lo que me gusta es…, es que) | c'est…qui | C |
| ES121 | 46 | ES053, ES037 | ES027 | passive ser + participle (formal) vs pasiva refleja | FR passif more frequent | B |
| ES122 | 38 | ES027 | ES027 | impersonal uno, tú impersonal, tercera persona plural (dicen que) | on | B |
| ES123 | 60 | ES025 | ES025 | emphasis and dislocation (A mí, eso no me gusta; es que…) | | C |
| ES124 | 66 | ES119 | ES119 | hedging, modalization, epistemic adverbs (seguramente, por lo visto, al parecer) | | C |
| ES125 | 8 | – | – | numbers, dates, time, prices | FR septante/ ES setenta; 1.000 uses dot | A |
| ES126 | 16 | ES125 | – | ordinals, fractions, percentages | | B |

**OR – Orthography and writing**
| id | d | prereqs | spiralOf | pattern | note | pri |
|---|---|---|---|---|---|---|
| ES127 | 18 | – | – | tilde on agudas/llanas/esdrújulas | FR accents differ | A |
| ES128 | 30 | ES127 | ES127 | hiatus/diphthong tilde; tilde diacrítica (él/el, tú/tu, sí/si, más/mas, qué/que, solo) | | A |
| ES129 | 16 | – | – | spelling b/v, g/j, c/z/qu, h, ll/y, x, rr | confusing from FR g, c | A |
| ES130 | 12 | – | – | ¿ ¡ punctuation; capitals only for names; days/months lowercase | FR spacing before ? absent in ES | A |
| ES131 | 50 | ES127 | – | word formation: -ción, -miento, -dad, -ura, -ismo | | B |
| ES132 | 46 | – | – | prefixes and suffixes (des-, in-, re-, -ble, -dor, -ero) | | B |

**RG – Register, variation, discourse**
| id | d | prereqs | spiralOf | pattern | note | pri |
|---|---|---|---|---|---|---|
| ES133 | 12 | ES017 | ES017 | tú/usted/vosotros/vos choice; address forms; Spain informal tú | tu/vous | A |
| ES134 | 20 | – | – | colloquial Spain (vale, mola, guay, tío, flipar, pasta) | | B |
| ES135 | 40 | ES134 | ES134 | discourse markers (pues, bueno, o sea, a ver, es que, total) | du coup, enfin | B |
| ES136 | 62 | ES119 | ES119 | formal writing formulas (Estimado señor, le agradecería que, quedo a su disposición) | | B |
| ES137 | 36 | ES017 | ES017 | LatAm variation for listening: ustedes only, vos, lexical pairs (carro/coche, jugo/zumo) | | B |
| ES138 | 56 | ES135 | ES135 | spoken reductions (pa', to, na, -ao, esque, ¿qué dice?) | | B |
| ES139 | 50 | – | – | idioms and proverbs (own selection, 3.4) | | C |

**A0 – On-ramp items (for complete beginners)**
| id | d | prereqs | spiralOf | pattern | note | pri |
|---|---|---|---|---|---|---|
| ES147 | 1 | – | – | alphabet, letter names, sound–spelling basics, spelling a name aloud | G/H/J/V/LL/Ñ/RR | A |
| ES148 | 1 | – | – | greetings and courtesy (hola, buenos días, por favor, gracias, de nada, perdón) | | A |
| ES149 | 2 | – | – | cognate rules (-ción/-tion, -dad/-ty, -oso/-ous) and cognate spotting | false-friend warning | A |

(Total 146 IDs as listed: priority A 76, B 54, C 16. Prerequisite graph checked: every prereq ID exists and no prerequisite has a higher d than its dependant. IDs are stable keys; gaps are intentional.)

Priorities are pack-level; the placement test (section 8) and each colleague's own responses override them item by item.

#### 3.2.2 Spiral chains (topic → passes by d)
| Chain | Pass 1 | Pass 2 | Pass 3 | Pass 4 | Pass 5 |
|---|---|---|---|---|---|
| Subjuntivo | ES077 (26) wishes, ojalá | ES078 (40) triggers | ES080 (46) time, ES082 (54) relatives | ES083 (58) concessive; ES085 (52) imperfect | ES088 (64) sequence, ES089 (70), ES090 (84) nuance |
| ser/estar | ES033 (8) | ES036 (30) adjective meaning | ES037 (36) participle/gerund | ES038 (60) discourse | – |
| Past tenses | ES054+ES055+ES058 (16–18) | ES059 (24), ES060 (30) | ES061 (42), ES062 (34) | ES063 (48), ES064 (40) | ES065 (85) |
| Pronouns | ES019/ES020 (12–16) | ES023 (28) | ES024 (30), ES025 (26) | ES026 (40) leísmo | ES123 (60) |
| se constructions | ES022 (14) | ES027 (36) | ES028 (44) | ES029 (50) | – |
| por/para | ES102 (20) | ES103 (40) | – | – | – |
| Conditionals | ES068 (28) | ES069 (44) | ES072 (50), ES073 (64) | ES074 (72) | – |
| Relatives | ES031 (22) | ES032 (48) | ES082 (54) | ES120 (56) | – |
| Connectors | ES117/118 (28–30) | ES119 (60) | ES124 (66) | – | – |
| Periphrases | ES047 (14) | ES051 (28) | ES052 (52) | – | – |
| Register | ES133 (12) | ES134 (20), ES135 (40) | ES136 (62) | ES138 (56) | – |

---
### 3.3 Vocabulary bands (continuous; domains; cognates)

Frequency source for ranking: a subtitle-based list (Buchmeier list, CC BY-SA per [V]; SUBTLEX-ESP is link-only) combined with a written-corpus list (CREA/CORPES are link-only; see 5). Counts are lemmas; coverage numbers are estimates [unverified], as in W10.

| Band | Lemma rank | d range | Milestone | State at start (A0 / B1 colleague) | SRS treatment |
|---|---|---|---|---|---|
| S0 | 1–500 | 0–12 | A1 | unknown / known | A0: full cards with audio and image; B1: skip unless the probe fails |
| S1 | 501–1,500 | 12–28 | A2 | unknown / mostly known | full four-skill cards; B1: S/W for probe gaps |
| S2 | 1,501–3,000 | 28–42 | A2+/B1 | partly known via EN/DE cognates | full cards for non-cognates |
| S3 | 3,001–5,000 | 42–58 | B1+/B2 | mostly cognate-known for R; unknown for S/W | cognate-light cards + full cards for non-cognates |
| S4 | 5,001–8,000 | 58–72 | B2+ | unknown | R and L first, then W/S |
| S5 | 8,001–12,000 | 72–86 | C1 | unknown | extensive reading, tap-to-capture |
| S6 | 12,001+ | 86–100 | C2 | unknown | literary, regional, specialised |

Notes:
- B2 reading at about 95% coverage needs roughly the top 4,000–5,000 lemmas [estimate, as W6/W10]; C1 plus literature 8,000–10,000.
- Cognate adjustment: a large share of S3–S5 is transparent to a DE/EN speaker (administración, medioambiente, importante), so these get one light card (meaning auto-known; check gender, spelling, stress and accent mark). Tag scheme: cog:EN / cog:DE / cog:none; ff:EN / ff:DE with risk 1–3 (cog:FR / ff:FR only for the optional module).
- Spanish word families (decidir, decisión, decisivo, indeciso) are linked by a family tag; one lemma per card.
- Spain vs LatAm: every lemma has a variety tag (es-ES, es-419, both) and optional regional equivalents. Production target = Spain; recognition target = both.

Domains (about 150–250 lemmas each; one model paragraph and 6–8 collocations per domain; seeds are mine, spaced across d):
| Domain | Seed lexical fields | d window |
|---|---|---|
| Vida cotidiana y familia | familia, casa, rutina, barrio | 5–30 |
| Comida, tapas y mercado | comida, bares, recetas, mercado, ración, menú del día | 8–40 |
| Ciudad, transporte, viajes | estación, AVE, billete, alojamiento, mapas | 10–45 |
| Ocio, fiestas y tradiciones | feria, procesión, fallas, verbena, cohete, carnaval, mosaico, azulejo | 15–55 |
| Salud y cuerpo | cita médica, receta, síntomas, constipado | 15–50 |
| Trabajo y estudios | contrato, paro, entrevista, beca, carrera | 25–65 |
| Compras y servicios | rebajas, reclamación, devolución, factura | 20–55 |
| Medios, tecnología, redes | titular, prensa, algoritmo, bulo | 35–70 |
| Cultura y arte | cine, literatura, exposición, patrimonio, arquitectura mudéjar | 35–75 |
| Sociedad e historia | inmigración, vivienda, transición, guerra civil (neutral), autonomías | 45–80 |
| Política y economía | elecciones, reforma, déficit, inflación | 55–85 |
| Medio ambiente | sequía, renovables, incendio forestal, turismo masivo | 45–78 |
| Ciencia y pensamiento | hipótesis, estudio, ética | 60–90 |
| Lenguas y variedades | catalán/castellano, andaluz, voseo | 40–75 |

Spain–LatAm lexical pairs (recognition both ways; 40 planned; sample of 20; own selection): coche/carro/auto; ordenador/computadora; móvil/celular; zumo/jugo; patata/papa; gafas/lentes; piso/departamento/apartamento; conducir/manejar; aparcar/estacionar; coger (take; avoid in Argentina/Mexico: vulgar)/tomar; vale/dale/órale/de acuerdo; chaval/chico/pibe; guay/chévere/padre/bacán; billete/boleto/pasaje; melocotón/durazno; alubias/frijoles/porotos; fresa (strawberry; Mexico: snob); bolígrafo/lapicera/pluma; autobús/colectivo/camión/guagua; tío/amigo (Spain colloquial) vs güey (Mexico). Teach tiers: neutral core, Spain colloquial, LatAm recognition.

Collocations (about 300 verb–noun and noun–adjective pairs, generated and checked at build time; as W10 3.4): tomar una decisión, hacer una pregunta, echar de menos, dar un paseo, tener en cuenta, llevar a cabo, ponerse de acuerdo, sacar conclusiones, un debate acalorado, una crisis profunda, un cambio radical, estar en peligro, hacer caso, caer bien/mal, darse cuenta de, hacer falta.

Fixed expressions and idioms (own selection of 24 for B1–B2; check frequency before including; F = coloquial): estar en las nubes, ser pan comido (F), costar un ojo de la cara, meter la pata (F), ponerse las pilas (F), echar una mano, de vez en cuando, sin querer, a lo mejor, por si acaso, tener ganas de, ni hablar, no pasa nada, hacer la vista gorda, quedar con alguien, pasárselo bien/pipa (F), tomar el pelo, estar hecho polvo (F), dar la lata (F), ir de tapas, por lo menos, la verdad es que, a pesar de todo, de todas formas.

### 3.4 Pronunciation syllabus (Castilian base; recognition of main variants)
Use HVPT (W1/W10) with many voices, then repetition, then shadowing. Blocks (continuous, not tied to a level):
1. P1: five pure vowels (no diphthong glides, no nasalisation, no French /y/); hiatus and diphthongs (país, pie).
2. P2: tap /ɾ/ vs trill /r/ (pero/perro); intervocalic approximants of b/d/g; /x/ (jota, ge, gi).
3. P3: distinción /θ/ vs /s/ (casa/caza), c/z spelling; /tʃ/, /ɲ/, /ʎ/ vs /ʝ/ (yeísmo).
4. P4: lexical stress (stress triplets), accent-mark ↔ sound mapping (4.5), sinalefa and linking across words (la_hora, mi_amigo_y_yo).
5. P5: syllable-timed rhythm and intonation (declarative fall, yes/no rise, wh fall, enumerations, emphasis).
6. P6: variants for listening: seseo, ceceo, s-aspiration/elision (Andalucía, Caribbean), final -d/-s weakening (Madrid), voseo/sheísmo (Río de la Plata), Mexican vowel reduction.

Variation awareness (production target = Spain):
| Feature | Spain (target) | Variants (recognition) |
|---|---|---|
| distinción | c before e/i, z = /θ/; s = /s/ | seseo (LatAm, Canarias, parts of Andalucía): c/z = /s/; ceceo (parts of Andalucía): s = /θ/ |
| yeísmo | ll = y in most areas | LL kept in some regions (Bolivia, Paraguay, parts of Spain); Río de la Plata /ʃ/ or /ʒ/ |
| jota | strong velar/uvular [x] | LatAm softer [h] (Caribbean, Mexico varies) |
| s-aspiration/elision | s kept in Madrid/Castilla | Andalucía, Canarias, Caribbean, Chile: s weakened or dropped |
| word-final -d | in Madrid often [θ] or dropped (Madrid → "Madriz/Madrí"; -ado → -ao) | |
| vosotros | used | ustedes only in LatAm/Canarias/parts of Andalucía |
| voseo | no | Río de la Plata, Central America: vos hablás, vos tenés |
| intonation | Madrid: moderate pitch range | Caribbean, Chilean, Rioplatense contours differ |

Minimal-pair set (24 contrasts; each needs ≥ 6 voices from Common Voice (CC0)/TTS; Spain voices first). Validate against a pronunciation lexicon at build time; the pairs below are mine.
| # | Contrast | Pairs (own, to validate at build time) | Main risk |
|---|---|---|---|
| 1 | /ɾ/ – /r/ | pero/perro, caro/carro, coro/corro, para/parra | EN, DE (others via L1 tag) |
| 2 | /ɾ/ – /l/ | pera/pela, hora/hola, aro/alo, cara/cala | by L1 tag |
| 3 | trill after n, l, s and word-initial (rule drill, no pairs) | honra, alrededor, israelí, rojo | EN, DE |
| 4 | /θ/ – /s/ (Spain voices only) | casa/caza, cocer/coser, cima/sima, siento/ciento | EN, DE |
| 5 | c/z spelling → [θ] (rule drill) | zapato, cielo, hacer, lápiz | all |
| 6 | /x/ – /g/, /x/ – /ʝ/ | jota/gota, ajo/ago, jugo/yugo | EN, DE |
| 7 | /x/ vs /ʒ/ (rejection card for learners with French; optional) | jamón, jefe, jirafa | optional FR |
| 8 | b/v and h homophones (spelling only; same sound) | vaca/baca, tubo/tuvo, bello/vello, hola/ola, echo/hecho | EN, DE |
| 9 | /ɲ/ – /n/ | uña/una, año/ano, cana/caña, mono/moño | EN, DE |
| 10 | /ʎ/ – /ʝ/ (where kept) | calló/cayó, valla/vaya | recognition |
| 11 | /e/ – /i/ | peso/piso, mes/mis, sé/si | EN, DE |
| 12 | /o/ – /u/ | poso/puso (more pairs via TTS validation) | EN |
| 13 | /a/ – /e/ | pasa/pese, para/pare, casa/cose | |
| 14 | stress triplets (-o/-ó/-é) | canto/cantó, hablo/habló, termino/terminó/término | all |
| 15 | stress (-e/-é) | hable/hablé, cante/canté | all |
| 16 | stress and meaning | papa/papá, mama/mamá, esta/está | all |
| 17 | diphthong vs hiatus | hacia/hacía, tío/trío | all |
| 18 | n assimilation | un beso [m], un gato [ŋ] | recognition |
| 19 | /s/ voiced before voiced consonant | mismo [mizmo] | recognition |
| 20 | final /d/ – /θ/ – ∅ | Madrid, verdad | recognition |
(Rows 3, 5, 7, 18–20 are rule or recognition drills, not production pairs. Pairs in 4 are for Spain voices only.)

Stress minimal triplets (tense recognition; the most useful Spanish drill): término/termino/terminó, público/publico/publicó, practico/practicó, límite/limite/limité, médico/medico/medicó, canto/cantó, hable/hablé, está/esta.

### 3.5 Listening syllabus
| Genre | Typical features | d | Hands-free |
|---|---|---|---|
| Graded audio (Dreaming-Spanish-style CI, easy dialogues) | slow, visual support | 15–35 | yes |
| Street interviews (Easy Spanish) | fast, noise, fillers | 35–55 | with transcript after |
| Learner podcasts (Hoy Hablamos, Notes in Spanish, Coffee Break Spanish) | clear, teacher-like | 28–60 | yes |
| Radio news (RNE, SER, Cadena COPE) | dense nominal style, numbers, names | 55–70 | yes |
| Conversational podcasts (Nadie sabe nada, Carne Cruda) | fast, humour, overlap | 70–85 | yes |
| Narrative podcasts (Radio Ambulante) | storytelling, LatAm accents | 62–78 | yes |
| Series and films | colloquial, slang, music | 50–85 | sometimes |
| Lectures, documentaries, debates (RTVE, Cervantes) | abstract, rhetorical | 70–90 | no |
| Regional/LatAm accents | seseo/aspiration/voseo | 55–90 | yes |

Features to train explicitly (Spanish decoding): pa' (para), to (todo), na (nada), -ao (-ado), ¿qué dice? / qué dices, esque, toa, asín, vamos a/vamos pa; linking and sinalefa (la_hora); fillers (pues, o sea, vale, a ver, hombre, mira, oye, ¿sabes?, bueno); vosotros forms in Spain vs ustedes; Spain-specific vale/mola/tío; seseo and s-aspiration; Mexican speed. Formats: reduced-form spotter, progressive dictation (word → phrase → sentence → partial native clip), shadowing, slow-to-fast replay (0.8/1.0/1.2).

DELE/SIELE-style listening tasks (my own structure): short announcements, interview (B2: 1 or 2 plays), dialogue matching, gist/detail; adaptive speed in SIELE-like mode.

### 3.6 Speaking syllabus
| Function | d | Exponents to automate (own) | Grammar link |
|---|---|---|---|
| Introduce, describe, ask | 10–25 | me llamo, soy de, ¿de dónde eres?, ¿a qué te dedicas? | ES033, ES108 |
| Narrate past events | 25–50 | ayer, el otro día, cuando era pequeño, de repente, mientras tanto | ES059–ES063 |
| Express opinion | 35–60 | creo que, me parece que, en mi opinión, la verdad es que, no creo que + subj | ES078 |
| Agree/disagree politely | 40–65 | tienes razón, no estoy de acuerdo, hombre, pues no sé | ES118 |
| Request, advise, suggest | 30–55 | ¿podrías…?, te recomiendo que, yo que tú…, ¿y si…? | ES069, ES078 |
| Hypothesise | 45–65 | si tuviera…, si hubiera…, a lo mejor | ES072–ES073 |
| Complain, apologise | 35–60 | lo siento, perdona, me gustaría reclamar | ES069 |
| Concede, nuance | 55–75 | aunque, sin embargo, sea como sea | ES083, ES119 |
| Discuss and debate | 55–80 | por un lado… por otro, en cambio, no obstante | ES119 |
| Mediation (DE/EN → ES) | 50–85 | resume en español un texto alemán | – |
| Register switch | 40–85 | usted/tú, colloquial vs formal | ES133–ES136 |

DELE oral formats (secondary [S]): B1 about 15 min + 15 min prep with photo description, a topic, a role-play; B2 about 20 min + 20 min prep with a monologue on a topic, a short exposition and a dialogue [unverified details]. Build mock "task → prep → monologue → exchange" with an LLM examiner (W10 T37/T38 pattern).

Fluency drills: 4/3/2, shadowing, 60-second prompts with a required structure, chunk reservoir (80 Spanish chunks: vale, a ver, es que, o sea, la verdad es que). Rubric as W10 6.4, with an added row "interference (EN/DE calque)".

### 3.7 Reading syllabus
Progression by d with graded readers, simplified news, and authentic texts (6): signs/menus (A2) → graded readers (A2+/B1) → news in 20minutos/Wikipedia-es simple (B1) → press opinion (B2) → literary extracts with gloss (B2+) → novel chapters, essays (C1). Strategies: skimming, inference from French/Latin cognates (watch false friends), gist before gloss, extensive reading with tap-to-capture (W10 T34), diglot weave (Spanish/English phrases interleaved) at A2/B1 only. Coverage rule: 95–98% known tokens for pleasure reading.

### 3.8 Writing syllabus
| Genre | d | Template (own) | Key items |
|---|---|---|---|
| Informal message/email, postcard | 15–35 | saludo, noticias, petición, despedida | ES133, ES054 |
| Formal email/letter | 42–60 | Estimado/a…, motivo, petición, cierre | ES136, ES069 |
| Reclamación | 50–65 | contexto, problema, consecuencias, petición, plazo | ES069, ES078 |
| Opinion blog, forum post | 45–65 | tesis, argumento + ejemplo, contraargumento | ES119 |
| Argumentative essay (DELE B2-like) | 58–75 | introducción, 2 argumentos, concesión, conclusión | ES083, ES119 |
| Narrative (story, biography) | 40–65 | indefinido/imperfecto layering | ES060, ES063 |
| Summary/compte rendu | 65–80 | situar fuente, tesis, estructura, sin opinión | ES114–ES115 |
| Synthesis of 2–3 texts (C1) | 78–90 | tema común, plan por temas | ES119, ES124 |

Feedback loop: LanguageTool (es) for deterministic flags where self-hosted; LLM pass for register, cohesion and idiomaticity; max 8 tagged corrections per text; each becomes an error-bank card.

Error taxonomy (extends W10 7.6 with Spanish tags): AGR-GEN, AGR-NUM, VRB-TENSE (perfecto/indefinido, indefinido/imperfecto), VRB-MOOD (subjuntivo), VRB-FORM (stem changes, irregular), COP (ser/estar), PRE (por/para, a personal, verb government), PRO (clitics, leísmo), SE, NEG, WRD-ORD, ACC (tildes), PUN (¿¡), SPL (b/v, h, c/z), LEX-FF (subtags EN, DE; FR optional), LEX-VAR (Spain/LatAm choice), INT-EN / INT-DE (interference; INT-FR only if the optional module is on), REG (tú/usted), COH, STR, MEA. Each carries a severity 1–3, skill (W or S) and the ES id it maps to.

### 3.9 Task catalogue (42 types; ST01–ST42)
Auto-grade: yes = deterministic; partial = rules + LLM/ASR; no = self-rated/metric. Session fit: micro 2–5 min, deep 30–60 min. Modality: screen, audio-only (A), paper (P). Each task updates only the skill facets it exercises.

| id | task | skill | modality | session | auto | notes |
|---|---|---|---|---|---|---|
| ST01 | Gender/article card (el/la; heard or seen) | R/W/L | screen, A | micro | yes | -ma/-aje exceptions; DE gender-clash set |
| ST02 | Conjugation production (tense/person typed) | W | screen | micro | yes | engine in section 4 |
| ST03 | Conjugation by ear (say the form) | S/L | A | micro | partial | hands-free |
| ST04 | Stem-change/irregular spotter (pick correct form) | R | screen | micro | yes | classes in 4.3 |
| ST05 | ser/estar cloze (with meaning change) | R/W | screen | micro | yes | ES033–ES038 |
| ST06 | por/para cloze | R/W | screen | micro | yes | ES102–ES103 |
| ST07 | Perfecto vs indefinido (Spain rule: time marker → choose) | R/W | screen | micro | yes | ES059; LatAm toggle |
| ST08 | Indefinido vs imperfecto narrative cloze | R/W | screen | micro/deep | yes | ES060, ES063 |
| ST09 | Subjunctive trigger: choose mood | R | screen | micro | yes | ES077–ES083 |
| ST10 | Subjunctive production (typed, given trigger) | W | screen | micro | yes | |
| ST11 | cuando + subj/ind decision (EN/DE present-for-future trap) | R/W | screen | micro | yes | ES080 |
| ST12 | Pronoun transform (nouns → clitics, order, placement) | W | screen | micro | yes | ES020–ES026 |
| ST13 | Leísmo/leísmo-accept (accept le for masculine DO, reject laísmo) | R | screen | micro | yes | Spain norm |
| ST14 | se transform (impersonal, accidental, reflexive) | W | screen | micro | partial | ES027–ES029 |
| ST15 | Personal a: add/omit | R/W | screen | micro | yes | ES021 |
| ST16 | Clitic placement with infinitive/gerund/imperative + accent mark | W | screen | micro | yes | ES024, ES095 |
| ST17 | vosotros transformation (ustedes ↔ vosotros: forms + pronouns + possessive) | W | screen | micro | yes | ES017, ES094 |
| ST18 | OPTIONAL FR↔ES contrast card (module off by default, 2.7) | R/W | screen | micro | yes | only if enabled, after stability gate |
| ST19 | False-friend trap card (reject EN/DE calque) | R/W | screen/A | micro | yes | 2.3 |
| ST20 | Accent-mark typing (add tildes) | W | screen | micro | yes | 4.5 |
| ST21 | Syllabify and mark stress | R | screen | micro | yes | ES127–ES128 |
| ST22 | Tilde diacrítica cloze (él/el, tú/tu, sí/si) | R/W | screen | micro | yes | ES128 |
| ST23 | Collocation cloze | R/W | screen | micro | yes | 3.3 |
| ST24 | Idiom: situation → expression | R/S | screen/A | micro | yes/partial | |
| ST25 | Connector cloze / rewrite (merge with required relation) | R/W | screen/P | micro/deep | partial | ES117–ES119 |
| ST26 | Register switch (tú ↔ usted, colloquial ↔ formal) | W/S | screen | both | partial | ES133–ES136 |
| ST27 | Reported-speech transform | W | screen | micro | yes | ES114–ES115 |
| ST28 | Si-clause pairing | R/W | screen | micro | yes | ES071–ES074 |
| ST29 | Dictado (word → sentence → paragraph) | L/W | screen, A | both | yes | tilde-sensitive diff |
| ST30 | Partial dictation of native clip | L/W | screen | both | yes | W8 link rules |
| ST31 | Reduced-form spotter (pa', to, na) | L | A/screen | micro | yes | 3.5 |
| ST32 | HVPT minimal pair (2AFC, multi-voice) | L | A/screen | micro | yes | 3.4 |
| ST33 | Accent identification (seseo vs distinción; Spain vs Mexico vs Argentina) | L | A/screen | micro | yes | recognition |
| ST34 | Shadowing (3 speeds, with/without script) | S/L | A | both | no | |
| ST35 | Read-aloud with ASR key-word check (r/rr, θ, x) | S | screen | micro | partial | low trust |
| ST36 | DELE/SIELE-style listening (adaptive speed) | L | screen | deep | yes (MC) | 3.5 |
| ST37 | DELE/SIELE-style reading, time-boxed | R | screen/P | deep | yes (MC) | |
| ST38 | Speaking: 60-second answer with structure target | S | A/screen | micro | partial | rubric 3.6 |
| ST39 | Oral exam mock with LLM examiner (document, prep, monologue, exchange) | S | screen+mic | deep | partial | |
| ST40 | Essay (250 words), formal letter, reclamación | W | screen/P | deep | partial | 3.8 |
| ST41 | Summary/compte rendu; synthesis (C1) | R/W | screen/P | deep | partial | |
| ST42 | Mediation: summarise a DE/EN text in Spanish (or reverse) | R/W/S | screen | deep | partial | CEFR mediation; from B1+ |
| ST43 | Error-bank repair (redo last wrong sentence; tagged) | W/S | screen/A | micro | yes/partial | one card per tag |
| ST44 | Numbers, dates, prices (audio → type) | L/W | A/screen | micro | yes | ES125 |

(44 listed; 40 minimum met. Audio-only subset: ST03, ST19 (audio variant), ST24, ST31, ST32, ST33, ST34, ST38, ST44, ST29-listening part.)

---
## 4. Inflection engine spec (rule tables; Spain norm with vos/LatAm as optional flags)

Scope: generate every cell of a verb paradigm, noun/adjective forms, and accent marks from a lemma plus flags; also accept variants in answer checking. All tables below are standard Spanish morphology written in my own tables; each rule needs fixture tests (4.7) and a cross-check against Wiktextract forms (CC BY-SA, build-time only).

### 4.1 Pipeline per verb lemma
Input: infinitive, class flags (4.3), optional full-form overrides. Persons: 1s yo, 2s tú, 3s él/ella/usted, 1p nosotros, 2p vosotros (flag vosotros=on for Spain), 3p ellos/ustedes; optional voseo 2s (vos) flag.
Order of rules for each cell:
1. Take stem = infinitive minus -ar/-er/-ir; choose regular ending set (4.2).
2. Apply the full-form override table if the lemma is listed (4.3-E), else continue.
3. Apply stem-change rule only in cells the flag marks as stressed (4.3-A).
4. Apply yo-form irregularity (4.3-B) and propagate to the present subjunctive and (for -zc-/-g-) to usted/ustedes imperative.
5. Apply strong-preterite stem (4.3-C) to all indefinido and to imperfect-subjunctive/future-subjunctive stems.
6. Apply future/conditional stem (4.3-D).
7. Apply orthographic adjustment (4.3-F) to the written form last.
8. Assign accent marks with the accent engine (4.5).
9. Attach enclitics and re-run accent assignment (4.6).

### 4.2 Regular endings
| Tense | -ar | -er | -ir |
|---|---|---|---|
| Presente | -o -as -a -amos -áis -an | -o -es -e -emos -éis -en | -o -es -e -imos -ís -en |
| Indefinido | -é -aste -ó -amos -asteis -aron | -í -iste -ió -imos -isteis -ieron | same as -er |
| Imperfecto | -aba -abas -aba -ábamos -abais -aban | -ía -ías -ía -íamos -íais -ían | same as -er |
| Futuro | infinitive + -é -ás -á -emos -éis -án (all classes) | | |
| Condicional | infinitive + -ía -ías -ía -íamos -íais -ían (all classes) | | |
| Pres. subjuntivo | yo-stem + -e -es -e -emos -éis -en | yo-stem + -a -as -a -amos -áis -an | same as -er |
| Imperf. subj. | 3pl indefinido stem (minus -ron) + -ra -ras -ra -ramos (accent on a/e before -ramos: habláramos, comiéramos) -rais -ran; alternate -se -ses -se -semos -seis -sen | | |
| Participio | -ado | -ido | -ido |
| Gerundio | -ando | -iendo | -iendo |
| Imperativo tú | = 3s present (habla, come, vive) | | |
| Imperativo vosotros | infinitive minus -r + -d (hablad, comed, vivid) | | |
| Imperativo usted/ustedes/nosotros | present subjunctive forms; negatives for all persons use subjunctive | | |
| Compound tenses | haber (he has ha hemos habéis han; había; habré; habría; haya; hubiera) + participio, invariable | | |
Voseo (optional flag, recognition): present -ás/-és/-ís (hablás, comés, vivís), imperative hablá/comé/viví; Spain does not use it.

### 4.3 Irregularity classes
**A. Stem changes (stressed cells only: present 1s 2s 3s 3p; present subj the same; imperative tú/usted/ustedes).** 1p and 2p keep the weak stem in the present, with the -ir exceptions listed in the last column.
| Flag | Change | Examples | Applies in -ir only to also change |
|---|---|---|---|
| E_IE | e → ie | pensar, querer, empezar, entender, perder, cerrar, preferir | -ir verbs: indef 3s/3p e→i (sintió, prefirieron), gerundio e→i (sintiendo), subj 1p/2p e→i (sintamos, sintáis), imperf. subj e→i |
| O_UE | o → ue | poder, volver, contar, encontrar, costar, dormir, morir | -ir verbs (dormir, morir): indef 3s/3p o→u (durmió, murieron), gerundio (durmiendo, muriendo), subj 1p/2p o→u (durmamos, muramos) |
| E_I | e → i (-ir only; 1p/2p too in subj; present 1p/2p keep e) | pedir, servir, seguir, repetir, elegir, vestir, medir, reír | indef 3s/3p, gerundio, subj 1p/2p, imperf. subj: all i |
| U_UE | u → ue | jugar | only jugar |
| I_IE | i → ie | adquirir, inquirir | – |
| (diphthong spelling) | ie at word start → ye; ue at start → hue | errar → yerro; oler → huelo (O_UE variant), desosar → deshueso | – |
Stress rule: diphthong only where the stem vowel is stressed; verbs like aprender? no (regular). Verbs with -uar/-iar accent shifts are in G.
**B. Irregular yo (and propagation).**
| Pattern | Verbs | yo form | Propagates to |
|---|---|---|---|
| -go | tener, venir, poner, salir, hacer (hago), decir (digo, + e→i), traer, caer (caigo), valer, oír (oigo), tener's compounds (mantener, obtener, componer, deshacer...) | tengo, vengo, pongo, salgo, hago, digo, traigo, caigo, valgo, oigo | present subj (tenga, haga), usted/ustedes imperative |
| -zco | verbs in -cer/-cir after a vowel: conocer, parecer, nacer, crecer, agradecer, ofrecer, merecer, traducir, conducir, producir | conozco, traduzco | present subj; exceptions: hacer, cocer, mecer, decir (decir is -go) |
| -oy | ser (soy), estar (estoy), ir (voy), dar (doy) | | subj uses special forms: sea, esté, vaya, dé |
| other | saber (sé), caber (quepo), ver (veo), haber (he) | | subj: sepa, quepa, vea, haya |
| -y- | -uir verbs: construir (construyo, construyes, construye, construimos, construís, construyen), huir, destruir, incluir | | subj construya; indef construyó/construyeron; gerundio construyendo |
**C. Strong preterite (endings -e -iste -o -imos -isteis -ieron, no accent marks on 1s/3s).**
| Infinitive | Stem | Notes |
|---|---|---|
| andar | anduv- | |
| estar | estuv- | |
| tener | tuv- | + compounds (mantuve) |
| caber | cup- | |
| haber | hub- | hubo |
| poder | pud- | |
| poner | pus- | + compounds |
| saber | sup- | |
| querer | quis- | |
| venir | vin- | + compounds |
| hacer | hic- | 3s hizo (c→z) |
| decir | dij- | 3p dijeron (j absorbs i) |
| traer | traj- | 3p trajeron |
| -ducir | -duj- | 3p condujeron |
| ser/ir | fu- | fui fuiste fue fuimos fuisteis fueron (identical) |
| dar | d- | di diste dio dimos disteis dieron (no accents on monosyllables) |
| ver | v- | vi viste vio vimos visteis vieron |
**D. Future/conditional stems.** Drop the vowel: poder podr-, saber sabr-, caber cabr-, haber habr-, querer querr-; replace with -d-: tener tendr-, venir vendr-, poner pondr-, salir saldr-, valer valdr-; contract: hacer har-, decir dir- (predecir regular predeciré; bendecir, maldecir regular).
**E. Full-form overrides (store these cell by cell).**
| Verb | Presente | Imperfecto | Imperativo tú | Other |
|---|---|---|---|---|
| ser | soy eres es somos sois son | era eras era éramos erais eran | sé | subj sea…; gerundio siendo; participio sido |
| estar | estoy estás está estamos estáis están | regular | está | subj esté estés esté estemos estéis estén |
| ir | voy vas va vamos vais van | iba ibas iba íbamos ibais iban | ve | subj vaya…; gerundio yendo; nosotros imperative vamos (affirm.), no vayamos |
| haber | he has ha (hay) hemos habéis han | regular | – | subj haya…; indef hube |
| ver | veo ves ve vemos veis ven | veía… | ve | participio visto |
| dar | doy das da damos dais dan | regular | da | subj dé des dé demos deis den |
| saber | sé sabes sabe… | regular | sabe | subj sepa… |
| oír | oigo oyes oye oímos oís oyen | oía… | oye | indef oyó/oyeron; gerundio oyendo; participio oído |
| decir | digo dices dice decimos decís dicen | regular | di | participio dicho; gerundio diciendo |
Irregular participles: abrir abierto, cubrir cubierto, decir dicho, escribir escrito, hacer hecho, morir muerto, poner puesto, resolver resuelto, romper roto, ver visto, volver vuelto, freír frito, imprimir impreso, satisfacer satisfecho, proveer provisto (+ compounds: descubierto, deshecho, devuelto, descrito, supuesto).
Irregular gerunds: -yendo when the stem ends in a vowel (leyendo, cayendo, creyendo, oyendo, trayendo, construyendo, yendo); stem-change -ir: pidiendo, durmiendo, sintiendo, diciendo, viniendo, pudiendo (poder → pudiendo), muriendo; reír → riendo.
**F. Orthographic adjustments (written form).**
| Context | Rule | Examples |
|---|---|---|
| -car before e | c → qu | busqué, busque |
| -gar before e | g → gu | llegué, llegue |
| -zar before e | z → c | empecé, empiece |
| -guar before e | gu → gü | averigüé |
| -ger/-gir before o/a | g → j | cojo, coja, elijo |
| -guir before o/a | gu → g | sigo, siga |
| -cer/-cir after a consonant before o/a | c → z | venzo, venza, esparzo |
| -cer/-cir after a vowel before o/a | c → zc | conozco, conozca |
| unstressed i between vowels | i → y | leyó, creyeron, cayó, huyó |
| stem ending in ñ, ll (+ -ió/-ieron) | drop i | tañó, bulló, riñeron |
| -iar/-uar with stressed stem | tilde on the weak vowel (hiatus) | envío, envíe, continúo, actúe; regular without tilde: estudiar, cambiar, anunciar, limpiar, apreciar |
| after -eír (reír, sonreír, freír) | indefinido 3s rio (no tilde), 3p rieron, subj ría | |
**G. Reflexives.** Clitic before the finite verb; with infinitive, gerundio and affirmative imperative as enclitic (levantarse, levantándose, levántate, levantaos (vosotros: -d lost), idos). Negative imperative: no te levantes.
**H. Present-subjunctive derivation shortcut for the engine.** subjunctive stem = present yo-stem (including -go/-zco/-y stems and stem changes) in all persons, except: stem-change -ir verbs where 1p/2p take the weak variant (e→i, o→u), -ar/-er stem changers keep the weak stem in 1p/2p (pensemos, volvamos), and the override list in 4.3-E.

### 4.4 Noun and adjective morphology
| Rule | Table |
|---|---|
| Plural | vowel → +s (casa/casas); consonant → +es (papel/papeles); -z → -ces (lápiz/lápices); stressed -í/-ú → +es or +s (both: jabalíes/jabalís); unstressed -s unchanged (el lunes/los lunes) |
| Tilde shifts in plural | canción → canciones (lose), joven → jóvenes (gain), examen → exámenes (gain), régimen → regímenes, carácter → caracteres (stress shifts, irregular), espécimen → especímenes |
| Gender defaults | -o m, -a f; -ción/-sión/-dad/-tad/-tud/-umbre/-ie f; -aje, -or, -án, -ambre m; Greek -ma m (el problema, el tema) with exceptions (la cama, la rama) |
| Feminine of professions | -o → -a; -or → -ora; -e → -a (jefe/jefa) or invariable (el/la estudiante); -ista invariable; -ante invariable; -triz (actor/actriz); -esa (alcalde/alcaldesa); -isa; -ina (rey/reina); heteronyms (hombre/mujer, padre/madre) |
| Apocope | uno→un, alguno→algún, ninguno→ningún, bueno→buen, malo→mal, primero→primer, tercero→tercer, grande→gran (before a singular noun), santo→san (except Santo Domingo/Tomás/Toribio/Tomé), ciento→cien (before noun or mil) |
| Comparatives | irregular: bueno→mejor, malo→peor, grande→mayor (age; larger), pequeño→menor, mucho→más, poco→menos; "más de + number", "más que" otherwise; "tan…como" |
| Superlative -ísimo | drop final vowel + ísimo; spelling: rico→riquísimo, largo→larguísimo, feliz→felicísimo, fácil→facilísimo, joven→jovencísimo, antiguo→antiquísimo, amable→amabilísimo |
| Adverbs in -mente | feminine adjective + -mente; adjective tilde preserved (fácilmente); in series only the last takes -mente |
| Diminutives | -ito/-ita, -cito (after n, r, e: cafecito, florecita), -illo; spelling adjustments (poco→poquito, rico→riquito, lápiz→lapicito) |

### 4.5 Accent-mark rules (deterministic engine)
1. Syllabify. Vowels: strong a e o, weak i u (and ü). Diphthong = strong+weak (weak unstressed) / weak+strong / weak+weak; triphthong weak+strong+weak (estudiáis, buey). Hiatus = strong+strong (le-er, te-a-tro, po-e-ta) or a stressed weak vowel next to a strong one (a tilde marks it: día, país, baúl, reír, oído). An h between vowels does not block diphthong or hiatus (prohíbo, ahí). Consonant split: V-CV; VC-CV; ch, ll, rr are inseparable digraphs; clusters pr, pl, br, bl, tr, dr, cr, cl, fr, fl, gr, gl stay with the following vowel; in VCCCV the first two consonants go left unless the last two form an inseparable cluster (ins-tru-ir, obs-tá-cu-lo).
2. Default stress (no tilde in the spelling): word ends in a vowel, -n or -s → penultimate syllable; any other consonant end (including -s after a consonant: bíceps, cómics) → last syllable.
3. Write a tilde when the stressed syllable differs from the default: agudas ending in vowel/-n/-s (café, canción, adiós); llanas ending in another consonant or consonant+s (árbol, lápiz, bíceps); all esdrújulas and sobresdrújulas (teléfono, cuéntamelo).
4. Diphthong: tilde on the strong vowel (canción, adiós, también); for ui/iu on the second vowel (cuídate, construí).
5. Hiatus with stressed weak vowel: tilde always (tío, país, maíz, oído, leí, ríe), regardless of rule 3.
6. Monosyllables take no tilde (fue, fui, dio, vio, guion, truhan, riais, hui), except the diacritic pairs: él/el, tú/tu, mí/mi, sí/si, dé/de, sé/se, té/te, más/mas, aún (= todavía)/aun (= incluso). 'solo' and demonstratives (este, ese, aquel) carry no tilde under the 2010 rule (accept the old spelling as variant).
7. Interrogatives and exclamatives always take a tilde (qué, quién(es), cuál(es), cómo, cuándo, dónde, adónde, cuánto/a/os/as), direct or indirect; the relative/conjunction uses do not. por qué (interrogative), porque (cause), porqué (noun: the reason), por que (relative/prefix cases).
8. Compounds: -mente adverbs keep the adjective's tilde (fácilmente); hyphenated compounds accent each part (teórico-práctico); prefix + word: accent of the word unchanged (exfuncionario).
9. Verb + enclitics: compute stress on the original stressed syllable; add a tilde if rules 2–3 now require it (da → dámelo, dile (no tilde), cántalo, hazlo (no tilde), levántate, comiéndolo, dándoselo).
10. Capitals take tilde (África, Óscar). Words with qu-/gu- before e/i need no diaeresis except gü before e/i (pingüino, vergüenza).
11. Verb forms: indef 1s/3s of regular verbs always tilde (hablé, habló, comí, comió); future all persons except 1p (hablaré, hablarás, hablará, hablaréis, hablarán; hablaremos has no accent as a llana in -s); conditional -ía forms (hablaría; the hiatus -ía carries the tilde); imperfect -ar 1p (hablábamos), all -er/-ir persons (comía); imperf. subj. 1p (habláramos); vosotros present (habláis, coméis, vivís, estáis); estar (está, estás, están); dar (dé).
Engine outputs a tilde-confidence flag so an answer without tilde can be accepted in "lenient mode" (loses points) or rejected in "strict mode".

### 4.6 Answer normalisation (typed answers)
- Case-insensitive; accent-insensitive optionally (lenient), but tilde errors are recorded as ACC errors and counted in the error bank.
- Accept ñ via n only in lenient mode; accept ¿ ¡ omitted in lenient mode; reject missing ñ in strict mode.
- Accept both -ra and -se imperfect subjunctive; accept vosotros or ustedes forms when the prompt allows; accept leísmo (le vi for a male person) and its non-leísta variant; accept regional vocabulary when the prompt marks variety = es-419; ser/estar variants only where both are correct.
- For Spain targets, accept perfecto where indefinido is wrong only in LatAm mode.

### 4.7 Fixtures (minimum set; each tested in all 17 cells below where applicable)
Fixture verbs (about 45): hablar, comer, vivir (regular); pensar, volver, pedir, dormir, sentir, jugar, empezar, buscar, llegar, conocer, traducir, construir, leer, oír, reír, enviar, continuar, tener, venir, hacer, decir, poner, salir, ser, estar, ir, dar, ver, saber, poder, querer, haber, caber, caer, traer, valer, morir, adquirir, andar, levantarse.
Expected forms (sample; full tables generated from the rules and checked against Wiktextract):
| Verb | pres 1s | pres 1p | indef 1s | indef 3s/3p | futuro 1s | subj pres 1s/1p | subj imp 1s | gerundio | participio | imperativo tú |
|---|---|---|---|---|---|---|---|---|---|---|
| hablar | hablo | hablamos | hablé | habló/hablaron | hablaré | hable/hablemos | hablara | hablando | hablado | habla |
| pensar | pienso | pensamos | pensé | pensó/pensaron | pensaré | piense/pensemos | pensara | pensando | pensado | piensa |
| pedir | pido | pedimos | pedí | pidió/pidieron | pediré | pida/pidamos | pidiera | pidiendo | pedido | pide |
| dormir | duermo | dormimos | dormí | durmió/durmieron | dormiré | duerma/durmamos | durmiera | durmiendo | dormido | duerme |
| sentir | siento | sentimos | sentí | sintió/sintieron | sentiré | sienta/sintamos | sintiera | sintiendo | sentido | siente |
| jugar | juego | jugamos | jugué | jugó/jugaron | jugaré | juegue/juguemos | jugara | jugando | jugado | juega |
| empezar | empiezo | empezamos | empecé | empezó/empezaron | empezaré | empiece/empecemos | empezara | empezando | empezado | empieza |
| conocer | conozco | conocemos | conocí | conoció/conocieron | conoceré | conozca/conozcamos | conociera | conociendo | conocido | conoce |
| traducir | traduzco | traducimos | traduje | tradujo/tradujeron | traduciré | traduzca/traduzcamos | tradujera | traduciendo | traducido | traduce |
| construir | construyo | construimos | construí | construyó/construyeron | construiré | construya/construyamos | construyera | construyendo | construido | construye |
| leer | leo | leemos | leí | leyó/leyeron | leeré | lea/leamos | leyera | leyendo | leído | lee |
| reír | río | reímos | reí | rio/rieron | reiré | ría/riamos | riera | riendo | reído | ríe |
| enviar | envío | enviamos | envié | envió/enviaron | enviaré | envíe/enviemos | enviara | enviando | enviado | envía |
| tener | tengo | tenemos | tuve | tuvo/tuvieron | tendré | tenga/tengamos | tuviera | teniendo | tenido | ten |
| hacer | hago | hacemos | hice | hizo/hicieron | haré | haga/hagamos | hiciera | haciendo | hecho | haz |
| decir | digo | decimos | dije | dijo/dijeron | diré | diga/digamos | dijera | diciendo | dicho | di |
| ir | voy | vamos | fui | fue/fueron | iré | vaya/vayamos | fuera | yendo | ido | ve |
| ser | soy | somos | fui | fue/fueron | seré | sea/seamos | fuera | siendo | sido | sé |
| estar | estoy | estamos | estuve | estuvo/estuvieron | estaré | esté/estemos | estuviera | estando | estado | está |
| saber | sé | sabemos | supe | supo/supieron | sabré | sepa/sepamos | supiera | sabiendo | sabido | sabe |
| poder | puedo | podemos | pude | pudo/pudieron | podré | pueda/podamos | pudiera | pudiendo | podido | puede |
| querer | quiero | queremos | quise | quiso/quisieron | querré | quiera/queramos | quisiera | queriendo | querido | quiere |
| morir | muero | morimos | morí | murió/murieron | moriré | muera/muramos | muriera | muriendo | muerto | muere |
| traer | traigo | traemos | traje | trajo/trajeron | traeré | traiga/traigamos | trajera | trayendo | traído | trae |
| oír | oigo | oímos | oí | oyó/oyeron | oiré | oiga/oigamos | oyera | oyendo | oído | oye |
Note on rule table 4.3-E for tú imperatives of stem changers ("pide, duerme, siente") and the vosotros forms (pedid, dormid, sentid).
Engine tests also cover: enclitic accent (dame → dámelo, dile → díselo, no me lo des), written -ísimo forms, plural tilde shifts, apocope, and 30 accent-engine words (teléfono, canción, árbol, lápiz, bíceps, país, maíz, cuídate, construí, fácilmente, adiós, qué/que, tú/tu).

---
## 5. Data sources and licences (classification: commit / runtime-download / link-only)

Public GitHub repo ⇒ anything committed is published (W3 R2). "Commit" requires an attribution file and licence texts; "runtime" = the user's device downloads from the source, nothing in the repo (CORS-checked; manual file import fallback); "link-only" = only URLs. This is not legal advice.

### 5.1 Text, lexicon, corpora
NC rule: no non-commercial-licensed list is bundled (e.g. FLELex-type CEFR lists, Kelly-type lists: runtime or link-only if ever used). Every row classed "commit" below is CC0, CC BY, CC BY-SA or public domain; share-alike data sits in its own licensed data folder.
| Resource | Licence / terms | Status | Class | Use |
|---|---|---|---|---|
| Buchmeier Spanish subtitle frequency list (via Wiktionary and UV page) | cc-by-sa, GFDL or LGPL per the UV page [V] | read | commit (counts only, attribution) | base frequency ranks for S0–S4 |
| Wiktionary frequency lists (es) | CC BY-SA [unverified] | not fetched | commit subset | cross-check |
| SUBTLEX-ESP (Cuetos et al. 2011, Psicológica) | licence not located [unverified] | not located | link-only; manual user import | rank cross-check |
| CORPES XXI, CREA (RAE) | consultation free on the RAE site; no open licence for bulk redistribution located [unverified]; search found nothing | not verified | link-only | check frequency or collocation by hand; derive your own counts instead |
| Leipzig Corpora / Wortschatz Spanish | CC BY [unverified] | not fetched | runtime | optional frequency source |
| Wiktionary es / en (Wiktextract, kaikki.org Spanish extract) | CC BY-SA (Wikimedia); kaikki page itself states no licence (W3) | W3 verified | commit subset (top 20k lemmas: IPA, gender, forms, glosses), attribution | dictionary, IPA, conjugation cross-check |
| Tatoeba Spanish | 447,143 sentences [V]; CC BY 2.0 FR; CC0 file (W3 [V]); audio per-contributor | read | commit small filtered set (CC0 first), no audio | example sentences |
| OpenSubtitles / OPUS Spanish | subtitles belong to uploaders; not licensed for redistribution | not bundled | link-only; own counts at build time only | never ship text |
| Common Voice es | CC0 (W3) | not re-fetched | commit small subset or runtime | real voices for HVPT |
| MLS Spanish (OpenSLR 94) | CC BY 4.0 [V via Piper model card] | read | runtime (large) | Spain/LatAm audiobook voices |
| Lingua Libre | CC BY-SA [unverified] | not fetched | runtime | single-word audio |
| PCIC text | Instituto Cervantes publication | [V] page exists | link-only | coverage cross-check; do not copy |
| DELE/SIELE sample papers and audio | copyrighted | | link-only | practice at the official site |
| Wikisource (es), Project Gutenberg (es), BNE Biblioteca Digital Hispánica, Biblioteca Virtual Miguel de Cervantes | Public-domain works; transcription contributions on Wikisource CC BY-SA [unverified] | es.wikisource not reachable | commit short PD excerpts (≤ 1,000 words each) with attribution; full text link-only | graded reader seeds |
| LibriVox Spanish recordings | public domain in the USA [V] | read | runtime stream or link; commit only short clips, check legal cover | PD audio |
| RTVE Play / RNE | public broadcaster content, free in Spain; geoblocking unverified | blocked | link-only | native video/audio |

### 5.2 NLP and speech
| Resource | Licence | Verified | Class | Notes |
|---|---|---|---|---|
| spaCy es_core_news_sm/md/lg | GPL-3.0 (md 3.8.0, 40 MB) [V]; data UD Spanish AnCora v2.8, WikiNER, lookups, fastText vectors on OSCAR + Wikipedia | read | build-time tool only; do not bundle | lemmatisation, POS for corpus building; model licence is copyleft, so keep it out of the browser bundle; AnCora's own licence not checked [unverified] |
| LanguageTool (es) | LGPL (core) [unverified]; Spanish rule set also LGPL [unverified] | not fetched | build-time/optional local server; link to public API | no WASM build; static PWA cannot run it; use for QC of generated sentences and for optional writing feedback |
| Own inflection engine | own code | – | commit | section 4 |
| Piper es_ES voices (repo tagged MIT) | model cards state dataset licences only: carlfm x_low 16 kHz, dataset public domain, trained from scratch; davefx medium 22.05 kHz, dataset CC0 per card (fine-tuned from a Flemish base); sharvard medium, 2 speakers (M/F), dataset CC BY 3.0 (Edinburgh); mls_9972 low 16 kHz, dataset CC BY 4.0 (OpenSLR 94), fine-tuned from US Ryan; mls_10246 not opened | [V] cards read this session; the voice-model licence itself is not stated beyond the repo tag | commit generated audio with a CREDITS file (CC BY credits for sharvard and MLS voices); store the model files outside the repo or runtime | davefx and sharvard best candidates; test intelligibility of distinción and the jota; Piper needs v1.5+ for some cards |
| Piper other es voices (es_MX, es_AR) | not checked [unverified] | | runtime | LatAm listening voices |
| Kokoro-82M | Apache-2.0 [V]; Spanish voices ef_dora (F), em_alex (M), em_santa (M); quality grade and dialect not stated; fallback espeak-ng | read | commit generated audio with credits (same as W3); do not treat as Spain-accurate until tested | possibly Mexican-leaning [unverified] |
| Browser speechSynthesis | free, on device | [unverified names] | n/a (nothing stored) | check es-ES voices (Chrome "Google español", Apple Mónica) and warn if absent; same caveats as W3 |
| Edge-TTS, Azure, Google Cloud TTS | as W3: do not commit output | W3 | link-only/personal | – |
| Conjugation data | rule engine; Wiktextract forms for tests; Fred Jehle's verb tables and RAE Conjugador: licences unclear [unverified] | | engine = commit; others link-only | |

---
## 6. Native media canon (Spain + LatAm), difficulty ladder (60 entries)

Columns: d = difficulty on the 0–100 scale (my estimate for a DE/EN-support learner; re-fit from data). Access: how a colleague can legally use it. Rights: copyright status, my reading; verify before bundling. Rule for the app (W3/W8): link-only or embed; never copy or cache copyrighted media; commit only PD excerpts with attribution. Public-domain checks use Spain life+80 (authors who died before 1987; works of authors who died 1987 or later: life+70) and US PD for works published up to 1930 (as of 2026) because GitHub/LibriVox work in the US; bundle only items PD in BOTH. Dates of death are standard facts [unverified here, verify per author on BNE/Wikisource].

### 6.1 Public-domain literature (bundle picks: short excerpts with attribution; sources: Wikisource es [unverified], Project Gutenberg, BNE/Biblioteca Virtual Miguel de Cervantes, LibriVox for audio [V US PD])
| # | Work | Author (died) | d | Notes | Rights |
|---|---|---|---|---|---|
| 1 | Fábulas (short moral fables, verse) | Samaniego (1801) | 55 | short, rhymed, B1+ reading | PD both |
| 2 | La Edad de Oro (children's magazine) | José Martí (1895) | 58 | LatAm, clear prose | PD both |
| 3 | Cuentos de la selva | Horacio Quiroga (1937) | 62 | animal tales, short, 1918 | PD Spain since 2018; PD US (pub. 1918) |
| 4 | Leyendas (El monte de las ánimas, Los ojos verdes) | G. A. Bécquer (1870) | 72 | atmospheric; some archaic words | PD both; LibriVox has recordings [unverified title list] |
| 5 | Rimas | Bécquer | 70 | poetry, short | PD |
| 6 | ¡Adiós, Cordera! (short story) | Leopoldo Alas "Clarín" (1901) | 72 | | PD |
| 7 | Marianela | Benito Pérez Galdós (1920) | 72 | | PD |
| 8 | Tradiciones peruanas | Ricardo Palma (1919) | 72 | short humorous tales | PD |
| 9 | El sombrero de tres picos | P. A. de Alarcón (1891) | 70 | | PD |
| 10 | La Regenta / Fortunata y Jacinta (long) | Clarín / Galdós | 80 | long; C1 extensive reading | PD |
| 11 | Niebla | Miguel de Unamuno (1936) | 78 | 1914 novel; Spain PD since 2017 (life+80); US PD | PD both |
| 12 | Campos de Castilla / Soledades | Antonio Machado (1939) | 76 | Spain PD since 2020; US PD for pre-1931 editions | PD both (check edition) |
| 13 | Azul… (poems/prose) | Rubén Darío (1916) | 80 | | PD |
| 14 | Lazarillo de Tormes | anonymous (16th c.) | 85 | archaic | PD |
| 15 | Don Quijote (ch. 1–10 excerpts) | Cervantes (1616) | 88 | archaic grammar; modernised editions are separately copyrighted: use original text only | PD (original) |
| 16 | Romancero gitano (1928) | F. G. Lorca (1936) | 80 | Spain PD since 2017; US PD for 1928 text; later works (Bodas de sangre 1933) may remain under US copyright until 2029 | PD for 1928 text; do not bundle later works |
| 17 | Platero y yo | Juan Ramón Jiménez (1958) | 62 | Spain: protected until 2039 (life+80); US: PD for pre-1931 publication | link-only; do not bundle |
Authors whose death year makes them still protected in Spain: Ortega y Gasset (1955), Baroja (1956), Borges (1986: Spain 2066 [unverified]), Cortázar (1984), Neruda (1973), García Márquez (2014): all link-only.

### 6.2 Modern literature (legal access: buy/library; link-only)
| # | Work | Author | d | Variety | Notes |
|---|---|---|---|---|---|
| 18 | El príncipe de la niebla | Carlos Ruiz Zafón (d. 2020) | 60 | Spain | YA, atmospheric |
| 19 | La sombra del viento | Ruiz Zafón | 68 | Spain | long, B2+ |
| 20 | Crónica de una muerte anunciada | Gabriel García Márquez (d. 2014) | 72 | Colombia | short, clear prose |
| 21 | Cien años de soledad | García Márquez | 85 | Colombia | C1 |
| 22 | La casa de los espíritus | Isabel Allende | 76 | Chile | |
| 23 | Casa tomada / Bestiario (stories) | Julio Cortázar (d. 1984) | 78 | Argentina | short |
| 24 | Ficciones / El Aleph | Jorge Luis Borges (d. 1986) | 88 | Argentina | dense, C1 |
| 25 | La ridícula idea de no volver a verte | Rosa Montero | 66 | Spain | diary-like |
| 26 | Los aires difíciles / El lector de Julio Verne | Almudena Grandes (d. 2021) | 70 | Spain | |
| 27 | Corazón tan blanco | Javier Marías (d. 2022) | 88 | Spain | long sentences, C1 |
| 28 | El capitán Alatriste | Arturo Pérez-Reverte | 70 | Spain | adventure |
| 29 | Soldados de Salamina | Javier Cercas | 74 | Spain | |
| 30 | La tregua | Mario Benedetti (d. 2009) | 66 | Uruguay | |
| 31 | Como agua para chocolate | Laura Esquivel | 64 | Mexico | |
| 32 | Nada | Carmen Laforet (d. 2004) | 74 | Spain | |
Spanish-language learner graded readers (publisher editions) exist at A1–B2 [unverified]; check licences and prices.

### 6.3 Comics and graphic novels (buy/library; link-only)
| # | Work | Creator | d | Notes |
|---|---|---|---|---|
| 33 | Mafalda | Quino (d. 2020) | 50 | Argentina; humour with politics |
| 34 | Mortadelo y Filemón | F. Ibáñez | 45 | Spain; slapstick, colloquial |
| 35 | Arrugas | Paco Roca | 56 | Spain; about ageing, B1+ |
| 36 | Blacksad | Díaz Canales and Guarnido | 68 | Spain; noir |
| 37 | El Eternauta | Oesterheld and Solano López | 72 | Argentina; SF |
| 38 | Condorito | René Ríos | 42 | Chile; short gags |

### 6.4 Films (legal: platform rental/purchase, library; link-only)
| # | Film | Creator | d | Notes |
|---|---|---|---|---|
| 39 | Coco (Spanish dub) | Pixar | 35 | neutral LatAm voices; good A2+ |
| 40 | Campeones | Javier Fesser | 48 | Spain, accessible comedy |
| 41 | Ocho apellidos vascos | Emilio Martínez-Lázaro | 60 | Spain; regional accents and humour |
| 42 | Volver | Pedro Almodóvar | 62 | Spain; La Mancha speech |
| 43 | Mujeres al borde de un ataque de nervios | Almodóvar | 66 | fast comedy |
| 44 | Todo sobre mi madre | Almodóvar | 66 | |
| 45 | Abre los ojos | Alejandro Amenábar | 62 | (Los otros is in English: skip) |
| 46 | Mar adentro | Amenábar | 66 | |
| 47 | El día de la bestia / Las brujas de Zugarramurdi | Álex de la Iglesia | 70 | slang, black comedy |
| 48 | Los lunes al sol | Fernando León de Aranoa | 72 | colloquial, working class |
| 49 | Roma / Relatos salvajes / El secreto de sus ojos | Cuarón / Szifron / Campanella | 56–72 | Mexico/Argentina recognition |

### 6.5 Series and TV (legal: official platforms; RTVE Play free in Spain [unverified, site blocked]; geoblocking for DE/AT/EN countries not verified)
| # | Series | Platform [unverified] | d | Notes |
|---|---|---|---|---|
| 50 | Extr@ (learner sitcom) | varies | 25 | designed for A1–A2 |
| 51 | Las chicas del cable | Netflix | 52 | 1920s, clear speech |
| 52 | Velvet | streaming | 52 | 1950s, clear speech |
| 53 | Élite | Netflix | 55 | teen slang, fast |
| 54 | La casa de papel | Netflix | 58 | thriller, Spain accents |
| 55 | Cuéntame cómo pasó | RTVE Play | 58 | long-running family drama |
| 56 | El Ministerio del Tiempo | RTVE Play | 62 | history, wit |
| 57 | Merlí | Netflix | 55 | original partly Catalan; Spanish dub available |
| 58 | Paquita Salas | Netflix | 62 | colloquial comedy |
| 59 | Club de Cuervos | Netflix | 64 | Mexican Spanish |
| 60 | Aquí no hay quien viva | streaming | 68 | very colloquial sitcom |
(Count: 60 entries including grouped ones.)

### 6.6 Podcasts and radio (RSS/stream; link only)
Hoy Hablamos (d 28–60, daily, Spain, learner-oriented), Notes in Spanish (35–70, Spain/UK couple), Coffee Break Spanish (20–60, levelled), Español con Juan (podcast form; [unverified]), Radio Ambulante (72, LatAm narrative, transcripts), Nadie sabe nada (82, comedy, very fast), Carne Cruda (80), RNE programmes (70), Cadena SER (70). All [unverified: activity and format; check before seeding].

### 6.7 YouTube (embed only; W8 rules: IFrame API, no caching/audio extraction, link out for background play)
| Channel | Type | d | Notes (all [unverified]; not fetched) |
|---|---|---|---|
| Dreaming Spanish | comprehensible input by level; hour tracking | 5–70 | levels named Superbeginner, Beginner, Intermediate, Advanced [V]; the main CI source |
| Easy Spanish | street interviews, dual subtitles | 30–55 | Spain and LatAm episodes |
| Español con Juan | explanations in Spanish | 25–60 | |
| Hola Spanish | lessons and learner content | 20–55 | |
| Spanish After Hour | conversation and culture | 40–70 | |
| Robin Habla | Spanish vlogs/lessons | 30–60 | |
| Linguriosa | language learning/culture | 40–65 | |
| Kaizen Languages | immersion | 30–60 | |
| Why Not Spanish | conversation | 40–65 | |
Native news and culture channels (RTVE, RNE Clan for children, El País) for B2+.

---
## 7. Spanish-specific app mechanics from apps and creators (new facts only)

Verified: Dreaming Spanish has four named content levels and tracks progress as input hours automatically [V]. Everything else in this section about Dreaming Spanish, Kwiziq, SpanishDict and Spanishland is background knowledge, [unverified]; none of their content is reused.
1. Input-hours dashboard: count minutes of understood listening/reading per skill, show cumulative hours with milestone markers (my milestones from 1.4), and allow manual logging of external viewing (YouTube, series). "Hours" never overrides θ.
2. Level roadmap as milestones on the 0–100 scale, with a "what you can understand now" example clip per milestone.
3. Content filtering by difficulty d and by variety (Spain/LatAm) plus "no subtitles / Spanish subtitles / DE or EN subtitles" tags.
4. Grammar-point mastery map (Kwiziq style): each ES id shows mastery and links to its prerequisites; failing an item suggests the weakest prerequisite as a 1-minute bridge.
5. Instant conjugation panel on any verb (SpanishDict style): tap a verb in any text, see the generated paradigm from the engine (section 4), with irregularities highlighted.
6. Spain/LatAm toggle: vosotros on/off, perfecto vs indefinido norm, vocabulary set, TTS voice and accent.
7. Dictation with tilde-aware scoring and an "accent lab" (add the tildes).
8. Stress triplet trainer (término/termino/terminó) tied to tense recognition.
9. Subjunctive spiral trainer: trigger → mood choice → production, passes by d.
10. Cognate rule table: -ción ↔ -tion/-tion, -dad ↔ -ty, -oso ↔ -ous, with false-friend warnings.
11. "Fiesta cards": culture capsules (see 11 and 10) as the vehicle for vocabulary in context.
12. Spanish-only explanation mode from B1 (Español con Juan style), switchable per skill.

---
## 8. Placement test blueprint (40 min; A0 → C1; frontier probing, no level gates)

Purpose: estimate θ per skill (R, L, S, W, Pron), seed FSRS states and the prerequisite graph, and select the first frontier. Stage-gated placement is replaced by a weighted staircase that converges at 85% success.

### 8.1 Entry and branches
- Screen 0 (30 s): "Have you ever studied Spanish?" Options: "No, complete beginner" → A0 path (about 8 min, below); "A little" → start staircase at d = 15; "Yes, I can have simple conversations" → start d = 35; "I can discuss many topics" → start d = 50; "I read and watch Spanish media comfortably" → start d = 70 and the C1 range (d 60–85) is unlocked in sections B, D, E, F. Any learner can reach C1 items by answering correctly; no level is ever blocked. The self-rating only sets the start; the staircase corrects it.
- Support language chosen at onboarding for instructions (DE or EN first; others as added). L1 chosen for risk tags.

### 8.2 Weighted up-down staircase (per skill)
Item pool = items with difficulty tags d (grammar, vocabulary, listening clips, reading texts). Start at d0. After a correct answer move the target difficulty up by u points; after an error move down by 5.67·u (ratio 0.85/0.15). The sequence converges on the d where success = 85%: call it d85. Step size u = 6 for the first 4 items, 3 afterwards, minimum 1. θ (50% point) = d85 + 14 (with the logistic scale s = 8 from A.3). Stop when the standard error of θ is below about 4 points or time is up. Maximum 8 reversals. For polytomous tasks (writing, speaking), the rubric score maps to a d with ±5 uncertainty.
Graph propagation: a correct answer on item i raises P(known) of its prerequisites toward 0.9 (weight 0.5); an error lowers P(known) of dependents (weight 0.5) and flags the weakest prerequisite for a quick probe. Items below d85 − 10 are marked "probably known" and seeded as stability about 7 days; items between d85 − 10 and d85 + 6 become the first frontier; items above are unseen.

### 8.3 Sections and timing (full path; the same 40 minutes cover A0 to C1 because the staircase spends items near the learner's d85)
| Section | Time | Items | Feeds | Format |
|---|---|---|---|---|
| A Vocabulary size | 4 min | 40 yes/no (10 per band S0–S3 + pseudowords), staircase over rank bands | R-vocab by band | yes/no, pseudo-word correction; images for low bands |
| B Grammar | 10 min | up to 24 items from the graph, chosen by staircase across clusters; mix of cloze, error spotting, mood choice | W/R by cluster; spiral passes | typed or MC; cluster balance: each cluster probed once at its natural d |
| C Interference and trap probes | 3 min | 6 items on cluster traps from 2.2 (ser/estar, cuando + subj, perfecto/indefinido, por/para, a personal, clitics) | W/R | quick cloze |
| D Listening | 8 min | 6 clips of rising d (graded audio → street interview → native radio); 2 accent clips (Spain, Mexican or Argentine) | L; accent-adaptation flag | MC and dictation; one replay |
| E Reading | 5 min | 2 texts chosen by staircase (graded → news), 3 items each; wpm on the first | R | MC and inference |
| F Writing | 5 min | 1 prompt chosen by level (A1: 3 sentences; B1: 80–100 words) plus 2 register conversions | W | LanguageTool-style flags + LLM rubric |
| G Speaking and pronunciation | 5 min | read-aloud of 3 sentences (r/rr, θ, j, vowels) + 60 s response; ASR flagged low confidence | S, Pron | recorded, rated by LLM and self |
| Total | 40 min | about 100 items | | |
(4 + 10 + 3 + 8 + 5 + 5 + 5 = 40.)

### 8.4 A0 path (complete beginner, 8 minutes)
Sound check and 3 letter–sound items; 6 cognate recognition items (nación, restaurante, universidad…); 5 greeting items; 4 number items. If success ≥ 70%, the staircase continues in the full path at d = 8; otherwise the learner enters the A0 on-ramp (ES147–ES149, ES125, P1 vowels) at the frontier.

### 8.5 Output screen
Per-skill positions with uncertainty ("R 44 ± 4, near B1"), a map of the grammar graph coloured by P(known), the first frontier session ("start here"), and a clear note: this is an estimate; later data overwrite it. A short 10-minute re-probe every 4–6 weeks.

### 8.6 Privacy rule
The placement result stays on the device; nothing is sent anywhere. Colleagues report their experience verbally (section 12).

---
## 9. Sixteen-week plans (two entry tracks; the frontier decides content, weeks are a pacing guide)

Assumptions (mine): about 4 h/week for Track Z (A0 start) and about 6.5 h/week for Track B (A2/B1 start). Minutes per week by skill: R, L (including audio-only), S, W, SRS (vocab + grammar items), Pron (T-types ST32–ST35). Sessions are completable with micro sessions only; deep sessions are the target. Each week's items are chosen by the frontier rule (A.3), not by level; the ID windows below show where typical learners' frontier sits. Honest note: 16 weeks at these hours is about 65 h (Track Z) or 104 h (Track B); expect Track Z to reach A2 reading/listening; Track B to reach B1+ solidly and B2 entry on reading, per the estimates in 1.4.

### 9.1 Track B (A2/B1 start → B1+/B2 entry)
| wk | frontier focus (ids) | R | L | S | W | SRS | Pron | total | checkpoint |
|---|---|---|---|---|---|---|---|---|---|
| 1 | placement; ES054–ES060 (perfecto/indefinido/imperfecto, Spain rule), ES033, ES127–ES130 accents and ¿¡; P1 vowels | 50 | 100 | 50 | 40 | 70 | 50 | 360 | θ baseline |
| 2 | ES059–ES060 deepen; ES053; ES023–ES024 clitics; ES102 por/para | 55 | 100 | 55 | 45 | 70 | 45 | 370 | |
| 3 | ES075–ES077 subjunctive forms and pass 1; ES092–ES095 imperatives (incl. vosotros) | 55 | 100 | 60 | 45 | 65 | 45 | 370 | |
| 4 | ES078 core triggers; ES099; ES114 reported speech | 60 | 100 | 60 | 50 | 65 | 40 | 375 | mini-probe (10 min) |
| 5 | ES080 time clauses (cuando + subj); ES066–ES068; ES071; P3 θ/s | 60 | 105 | 65 | 55 | 65 | 40 | 390 | |
| 6 | ES036–ES037 ser/estar spiral; ES103; ES025–ES026 | 65 | 105 | 65 | 55 | 60 | 35 | 385 | |
| 7 | ES062–ES063 narrative; ES117–ES118; story chapters | 65 | 110 | 65 | 60 | 60 | 35 | 395 | |
| 8 | ES084–ES085 imperfect subj; ES072 si + imp. subj | 65 | 110 | 70 | 60 | 60 | 30 | 395 | mid-plan probe |
| 9 | ES027–ES028 se; ES105–ES106; ES079 | 70 | 110 | 70 | 65 | 55 | 30 | 400 | |
| 10 | ES081–ES082; ES031–ES032 relatives; ES086 | 70 | 115 | 75 | 65 | 55 | 25 | 405 | |
| 11 | ES083; ES119 discourse markers; ES121–ES122; first essay | 70 | 115 | 75 | 70 | 55 | 25 | 410 | |
| 12 | ES087–ES088; ES073; ES061 | 75 | 115 | 75 | 70 | 50 | 25 | 410 | probe 3 |
| 13 | ES115; ES069–ES070; ES135–ES138 spoken reductions; listening block | 70 | 120 | 80 | 70 | 50 | 20 | 410 | |
| 14 | ES089; ES050–ES052 periphrases; oral mock | 70 | 115 | 90 | 75 | 50 | 20 | 420 | |
| 15 | ES120; ES123–ES124; ES136 formal writing; ES014 | 70 | 115 | 90 | 80 | 50 | 15 | 420 | |
| 16 | DELE B2-like or SIELE-like mock; review; next plan from θ | 60 | 100 | 80 | 70 | 50 | 15 | 375 | final probe |
| total | | 1,010 | 1,735 | 1,125 | 975 | 920 | 475 | 6,240 | about 104 h |
Expected movement (hypothesis): θ_R +10 to +14, θ_L +12 to +16, θ_S +12 to +16, θ_W +12 to +14. Success criterion per skill: moves ≥ 8 points.

### 9.2 Track Z (A0 start → A2). Tracks for B2→C1 starts follow the same pattern: frontier windows at d 55–85, longer deep sessions, more reading/listening of native media (section 6), writing and mediation.
| wk | frontier focus (ids) | total min | checkpoint |
|---|---|---|---|
| 1 | placement; ES147–ES149, ES125, ES016, ES033, P1 vowels | 230 | |
| 2 | ES041, ES002, ES001, ES108, ES044; first 50 words (S0) | 240 | |
| 3 | ES042–ES043, ES034–ES035, ES019 gustar | 240 | |
| 4 | ES003–ES006, ES110; daily-life domain | 240 | mini-probe |
| 5 | ES020–ES022, ES045–ES047 | 240 | |
| 6 | ES055–ES058 indefinido (stems), ES130; P2 r/rr | 250 | |
| 7 | ES054 + ES053 perfecto; ES059 Spain rule | 250 | |
| 8 | ES058 imperfecto; ES009; ES104; food and city domains | 250 | mid probe |
| 9 | ES060 indefinido/imperfecto; ES117–ES118 | 255 | |
| 10 | ES066, ES068, ES071; ES092–ES094 imperatives | 255 | |
| 11 | ES075–ES077 first subjunctive; ES102 | 260 | |
| 12 | ES023–ES025 clitics; ES106 | 260 | probe 3 |
| 13 | review of weakest clusters by heat map; listening block | 260 | |
| 14 | story chapters; speaking mocks (A2 role plays) | 260 | |
| 15 | writing: 80-word message, postcard; ES133 tú/usted | 260 | |
| 16 | A2-like mock (DELE A2 duration 169 min as reference: run sections separately); review | 240 | final probe |
Average about 4 h/week. Expected movement: θ from about 0 to about 22–28 for R and L, 18–24 for S and W.

---
## 10. First story-season concept: "El patio de los mil azulejos" (original; Fiesta & mosaic)

Structure as W13 (12 chapters per season). Each chapter: 1 audio episode (8–12 min, commute), 1 reading scene, 1 choose-your-path dialogue, 1 dictation clue, 1 speaking scene, 15–25 targets from the curriculum and 5–8 review items from FSRS. Unlock: ≥ 80% on the chapter's retrieval set or "skip to scene". Each chapter ends with a postcard and a curiosity gap; the finale is a boss/mock. Difficulty ramps continuously: d 8 in chapter 1 to d 58 in chapter 12 (so season 1 serves A0/A1 to B1+/B2 entry); chapters are tagged with d, not with a level; the learner opens any chapter whose targets sit near their frontier.

Premise: the learner's neutral avatar is hired to help restore a courtyard mosaic in an old patio house in Seville. The mosaic has 1,000 tiles, each brought long ago from a different town; twelve are missing, each tied to a fiesta. A house gecko (salamanquesa), placeholder name "Tila", rides along as mascot and narrator of recaps. The mystery: who removed the tiles and why? The answer is revealed at the finale (the owner's late sister hid them as a game to bring the family together; the tiles carry words of a handwritten poem; original text).

Cast (original): Doña Remedios (portera, Andalusian accent, gossip, colloquial), Pau (young tile restorer, Valencian, quick speech), Don Anselmo (retired professor, formal register, subjunctive lover), Camila (Mexican conservator visiting; LatAm listening), Lucía (teen, slang), a Madrid taxi driver (Madrid accent), an Argentine barista (voseo cameo).

| Ch | Place and fiesta (real cultural settings; story invented) | d | Targets (ids) | Curiosity gap |
|---|---|---|---|---|
| 1 | Seville: the patio, arrival, meeting Doña Remedios | 8 | ES147–ES148, ES016, ES033, ES125 | one tile is blue with a number |
| 2 | Seville: tapas bar, ordering | 14 | ES041, ES002, ES108, ES007 | a note under the tile |
| 3 | Córdoba: Festival de los Patios | 20 | ES042, ES034, ES019, ES003 | tile with a bird |
| 4 | Granada: tilework and a night walk | 26 | ES054, ES053, ES059 | a second note, torn |
| 5 | Valencia: Las Fallas | 32 | ES055–ES058, ES060 | fire and a lost key |
| 6 | Alcoy: Moros y Cristianos | 36 | ES058, ES060, ES117 | costume swap clue |
| 7 | Barcelona: trencadís mosaic, La Mercè | 40 | ES066, ES068, ES075–ES077 | Pau's secret |
| 8 | San Sebastián: pintxos and rain | 44 | ES078, ES114, ES023 | a letter in Spanish and German/English |
| 9 | Santiago: arriving at a cathedral | 48 | ES080, ES092–ES095 | poem fragment |
| 10 | Cádiz: Carnaval songs (original coplas, no real lyrics) | 52 | ES036–ES037, ES084 | Camila's accent mystery |
| 11 | Madrid: verbena, taxi, rooftop | 55 | ES072, ES119, ES135 | who sent the notes |
| 12 | Seville: assembling the mosaic; the finale (speech boss) | 58 | review + ES083, ES088 | resolution; postcard |
Bonus episode (optional LatAm recognition): Día de Muertos in Mexico with Camila (ustedes, Mexican speech, vocabulary pairs).
Mechanics tie-ins: "Mosaic Book" replaces the stamp book (every completed session adds a tile fragment; pages complete by mix, not volume; never removed); weekly rotation of "fiesta worlds" re-skins examples without touching scheduling; mascot companion lines praise strategy, never guilt; Calm mode switches off surprises. Colour world: cobalt, saffron, terracotta, white; distinct from French (rose/cream) and Japanese (anime); separate voices; the pack's UI sounds differ.
Content note: fiestas are real; people, plots, songs and rhymes are original; no copyrighted lyrics; avoid stereotypes; mark factual culture capsules as such.

---
## 11. Pack completeness checklist (reference for future language packs)

Tiers follow W12 (Tier A core, B morphology/prosody, C curated). A pack is "testable" (pilot-ready) when the MVP items are done; "full" when all A1–C1 content exists.

| # | Component | Minimum viable (pilot) | Full |
|---|---|---|---|
| 1 | Identity and capability declaration | BCP-47 es-ES + es-419 listening; script Latin with ñ, ¿¡; support languages DE and EN selectable at onboarding (open list); L1 risk tags; tier flags (W12 4.3) | all capabilities declared with fallbacks; further support languages and L1 trap tables |
| 2 | Level spine | 0–100 scale, milestones A0–C1, per-skill θ | same, with C2 stub |
| 3 | Grammar graph | ES001–ES149 with d, prereqs, spiralOf for A0–B1+ (about 85 items with tests) | all 146 (A1–C1) |
| 4 | Vocabulary | S0–S2 lists (about 3,000 lemmas) with frequency, gender, IPA, DE/EN glosses, variety tags, audio | S0–S5 (about 10,000), collocations, idioms |
| 5 | Inflection engine | verb paradigms (all tenses/moods) with 45 fixtures + accent engine + plural/gender rules + answer normaliser | complete, plus voseo and compound tenses tests |
| 6 | Pronunciation | P1–P3 syllabus, 20 minimal-pair sets with Spain voices, stress triplets | P1–P6, accent variants |
| 7 | TTS and audio | at least two es-ES voices (e.g. Piper davefx/sharvard) and one LatAm voice, browser fallback, CREDITS file | recorded native clips (Common Voice/Lingua Libre subsets), graded audio set |
| 8 | Placement | 40-min staircase test (A0–C1), A0 path, graph propagation, tests of the staircase on simulated learners at every start level | re-probe every 4–6 weeks |
| 9 | Task catalogue | ST01–ST12, ST19–ST22, ST29, ST32, ST38, ST43–ST44 working with auto-grading | all 44 |
| 10 | Story season | chapters 1–3 (audio, reading, dialogue, dictation clue, speaking, postcard) | 12 chapters + finale + bonus |
| 11 | Culture capsules | 12 short capsules (fiestas, tapas, patios, tiles, regions, politeness, vosotros, regional accents) in DE/EN with 3 retrieval items each | 40 capsules |
| 12 | Media seed | 20 seeded links (6.5–6.7) with d, variety, access; watch library | full canon with PD excerpts |
| 13 | Pilot support (no feedback collection in the app) | interview guide for the owner (section 12); a pilot build with a short "what to try" card; nothing collected, stored or sent | – |
| 14 | QC | fixture tests for engine; LanguageTool/LLM review queue for generated content; native-speaker spot check (at least 100 items) | continuous review |
| 15 | Licence file | attribution, data licences, voice credits (5); no NC-licensed data bundled | automated checks |
| 16 | Isolation | separate storage namespace, no cross-language scheduling, optional modules default off | same |
| 17 | Documentation | pack README (how to add a language), data schema, fixture format | pack template |

Definition of "testable": a colleague can run placement, do a 5-minute micro session and a 30-minute deep session, hear Spain Spanish audio, see correct conjugation of any verb, and complete story chapters 1–3. Pack for everyone: the same checklist must pass for any L1/support-language combination that has its content tables.

---
## 12. Colleague pilot (feedback is verbal; the app collects nothing)

Principle: the app has no rating buttons, no report links, no analytics and no export for feedback. The owner talks to colleagues and observes. Everything below is for the owner's use.

### 12.1 What to test
1. Placement: plausible results (A0 really A0; B1 not placed at A1), time and fatigue.
2. Frontier selection: sessions feel at the right difficulty (target about 85% success).
3. Content quality: wrong or unnatural Spanish, wrong DE/EN glosses, Spain vs LatAm labels, accent marks, TTS quality (distinción, jota, r/rr).
4. Engine: conjugation and tilde answers marked correctly; vosotros toggle.
5. Task formats: usability of ST types, audio-only mode, micro vs deep.
6. Story season chapters 1–3 and culture capsules: engagement and comprehension.
7. Isolation and support-language switching (DE ↔ EN), offline behaviour, PWA install on iOS and Android.
8. Onboarding for different profiles: L1 other than DE/EN, a learner who starts at A0, one who starts at C1.

### 12.2 Interview guide (10–15 minutes per colleague; ask open questions first, then probes)
Run it after 1 week and after 4 weeks; note answers in your own paper or file, not in the app. Observe (silently) while they use it for 5 minutes: where they hesitate, which buttons they miss, whether they use audio.
| Area | Questions | What to observe |
|---|---|---|
| First impression and onboarding | What did you expect? What was unclear on the first screens? Did you understand the choice of L1 and support language? | time to first exercise; wrong taps; hesitation |
| Placement | How did the test feel (length, difficulty)? Was the result about right? Did anything feel too easy or impossible? | quits, long pauses, guessing, reaction to the result screen |
| Difficulty and flow | Did sessions feel too easy, right or too hard? Did you ever feel stuck or bored? Did the app ever ask you something you had never seen? | frequency of skipped items, repeated errors |
| Content quality | Did any Spanish sound wrong or odd? Any translation (DE/EN) that was wrong or confusing? Any word or accent mark you disagree with? | which items they point at; native speakers' remarks |
| Audio and pronunciation | Is the voice clear? Could you hear the difference between r and rr, c/z and s? Did the speaking exercises help? | mic problems, replay habits |
| Grammar help | Did the explanations help (ser/estar, subjuntivo, por/para)? Could you find a verb's forms? | use of the conjugation panel |
| Story and culture | Did the story keep you interested? Did the fiesta capsules teach you anything? Would you continue the story? | whether they open chapters voluntarily |
| Motivation and habits | When did you use it (commute, break)? What made you stop or come back? | session length, time of day |
| Practical | Any bugs, crashes, battery or data concerns? Does it work offline? | device and browser |
| Wrap-up | One thing to keep, one to change, one to add? Would you recommend it? | enthusiasm |
Tips: do not explain or defend while they speak; ask "what did you expect to happen?"; avoid leading questions; for non-German/English L1s, ask whether the traps shown match their real difficulties.

### 12.3 Success criteria (judged by the owner from interviews and observation)
| Area | Criterion |
|---|---|
| Reach | ≥ 8 colleagues try it; ≥ 5 use it for 2 or more weeks |
| Onboarding | ≥ 80% start their first exercise within 3 minutes without help |
| Placement | ≥ 80% say the result is "about right"; A0 and B1 colleagues separated correctly |
| Difficulty | most colleagues report sessions as "about right" (target 85% success); ≤ 20% report frequent frustration or boredom |
| Content quality | no critical error (wrong conjugation, offensive or wrong gloss) left after the first fixes; native Spanish speakers (if any) find the Spanish natural |
| Engine | owner's spot checks of 50 typed answers: all marked correctly |
| Engagement | ≥ 60% still using it at week 4 (as told in interview); story ch. 1–3 completed by ≥ 50% of active users |
| Isolation | owner's JA/FR data and schedules unaffected |
| Technical | no data loss in 4 weeks; installs on iOS and Android; chapters 1–3 audio works offline |
| Overall | ≥ 70% would recommend it; decision: go/no-go for another language pack, and a list of the top 5 fixes |
Because feedback is verbal, nothing is measured inside the app for the pilot; learning gains can be checked by the owner re-running the 10-minute probe with consenting colleagues on their own device.

---
## 13. Open items and caveats
1. DELE official site was blocked; exam structure rests on a UCM copy and background knowledge; passing rules and computer-based format unverified. SIELE validity and section scales unverified.
2. PCIC per-level contents were not read; my difficulty numbers are my own, not PCIC assignments.
3. Dreaming Spanish hour thresholds, Kwiziq/SpanishDict/Spanishland details, all YouTube channel details, RTVE Play access from DE/AT, CORPES/CREA/SUBTLEX-ESP licences, es.wikisource, LanguageTool es licence: unverified.
4. Piper voice models: only dataset licences are stated on the cards; the repo tag is MIT; treat as credit-required and re-check; mls_10246 not opened. Kokoro Spanish dialect unknown.
5. All difficulty values, success scale (s = 8), frontier offset (14 points), hours and checkpoints are design estimates to refit from pilot data.
6. Grammar list, false friends, minimal pairs, idioms and fixtures come from my own knowledge; run LanguageTool, a pronunciation lexicon and a second LLM pass plus a native-speaker spot check before anything reaches a colleague.
7. PD status per author is my reading of Spain life+80/+70 and the US pre-1931 rule; verify before bundling; prefer link-only.
8. The optional FR↔ES module is documented (2.7) but is off by default and not part of the pilot.
9. L1 trap tables exist only for DE and EN (plus short notes for other L1s); further L1s need contributors. Placement at C1 and C1 content depth rely on estimates and on the native canon in section 6; the C1 syllabus items (ES090, ES091 etc.) are thin and need more development.
