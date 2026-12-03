# W4 – Off-screen learning, session design, habit science and mobile UX

Scope: research only (no app design, no code). Target learner: busy professional, Japanese (JLPT N2 brush-up) and French (early B1 to B2+), native-level Chinese/German/English; wants 1–5 min bites, long sessions, and off-screen options.

**Evidence-strength key:** [A] meta-analysis or multiple controlled studies; [B] a few controlled/field studies or one strong one; [C] small/lab/single study or correlational; [D] practitioner, vendor or platform claim, or my synthesis. **Verification note:** items marked (fetched) were checked against the source during this session. All other citations are from my background knowledge; the URLs are given as best-known locations and the exact figures should be re-checked before being relied on. I did not fabricate figures I was unsure of; I say "unverified" where relevant.

---

## 1. Audio-only / eyes-free learning

### 1.1 How the main products work

| Product | Mechanic | Relevance / caveats | Evidence |
|---|---|---|---|
| **Pimsleur** | ~30-min scripted audio lessons. Prompt, pause, you speak, then a native model answer. Built on "graduated-interval recall" (a fixed expanding schedule, from seconds up to days/weeks; Pimsleur 1967, "A memory schedule", Modern Language Journal) and the "anticipation" principle (you are asked to produce before being told). | Closest commercial analogue of audio-only spaced retrieval with spoken output. Both Japanese and French exist. Fixed schedule, no personalisation, no reading/writing, beginner-heavy. | Theory [B] (spacing/testing effect). Pimsleur-specific outcome trials: [D], none I know of independent. |
| **Michel Thomas / Language Transfer** | Teacher-led audio where the learner is walked through building sentences from words they already know (cognates, grammar logic) and is prompted to produce aloud. Language Transfer is free ("Complete French" exists; no Japanese). | Good for French grammar intuition and cognate exploitation. B1 learner will find much of it too easy, but later tracks still work as quick review of structure. | [D], anecdotal. Mechanism (retrieval + generation) is [A]. |
| **Glossika** | Large numbers of sentences in audio; you hear L1 prompt, attempt to say L2, then hear L2. Spaced repetition on sentences. Japanese and French available. | Sentence-level, chunk-based, strong for speaking/listening automaticity at A2–B2. Prompt in L1 (could be German/English/Chinese). | [C]/[D]; mechanism fits the production-effect and spacing literature. |
| **Speak and similar AI speaking apps** | Voice-first conversation and drills with speech recognition and AI feedback. | Shows that spoken-response grading is now feasible on-device or via API; the learner needs screen-glance only for feedback. Vendor claims only. | [D]. |
| **Duolingo audio products** | Podcasts (French podcast exists; Japanese availability: unverified) and "listen" exercise types. No true hands-free review mode that I could confirm. | Not a model for audio-only spaced retrieval. | [D]. |
| **Anki / AnkiDroid audio-only setups** | Community approach: TTS/audio on cards, auto-play, sometimes "read the front aloud, pause, read the back" via add-ons or generated audio decks/podcasts. There is no standard spoken-response grading. | Typical hack: export deck to an audio file (prompt, gap, answer) and play it as a podcast. Works hands-free but loses adaptive scheduling. A custom app can close that gap. | [D]. |

### 1.2 Evidence for audio-only spaced retrieval with spoken responses

- **Retrieval practice / testing effect** beats restudy for retention. Roediger & Karpicke 2006, *Psychological Science* 17(3), https://doi.org/10.1111/j.1467-9280.2006.01693.x. [A] overall (many replications, lab-heavy).
- **Distributed practice**: Cepeda et al. 2006 meta-analysis, *Psychological Bulletin* 132(3), https://doi.org/10.1037/0033-2909.132.3.354 [A]. Optimal gap scales with the retention interval (Cepeda et al. 2008, *Psychological Science*). Dunlosky et al. 2013 rate practice testing and distributed practice as "high utility", https://doi.org/10.1177/1529100612453266 [A].
- **Production effect**: saying items aloud improves memory over silent reading. MacLeod et al. 2010, *JEP:LMC* 36(3), https://doi.org/10.1037/a0018785 [B], lab with words; supports "speak aloud" drills.
- **Generation effect**: Slamecka & Graf 1978 [A-ish classic]. Producing beats recognising.
- **Productive vs receptive knowledge**: practice in production gives gains for production; receptive practice gives mainly receptive gains (transfer-appropriate processing; e.g., Webb 2005, *SSLA* 27, https://doi.org/10.1017/S0272263105050023) [B]. Implication: for speaking goals, retrieval should be spoken, not tapped.
- **Shadowing**: Improves listening perception and speaking fluency/prosody in EFL studies, especially for lower-intermediate learners. Hamada 2016, *Language Teaching Research* 20(1); Foote & McDonough 2017, *J. Second Language Pronunciation* 3(1). [B/C], small studies, mostly English L2 and Japanese EFL learners; transferability to JA/FR plausible but not directly tested.
- **Extensive listening**: improves listening fluency over time (Renandya & Farrell 2011, *ELT Journal* 65(1), https://doi.org/10.1093/elt/ccq015) [B/C].
- **Speech-recognition feedback**: ASR-based pronunciation feedback gives modest benefits; ASR for L2 speech is imperfect, so treat as self-check, not grader (Golonka et al. 2014, *Computer Assisted Language Learning*, review of technology effectiveness; https://doi.org/10.1080/09588221.2012.700315) [B].
- **Gap in evidence:** I found no rigorous trial of "audio-only SRS with spoken response" specifically. Combine A-level mechanisms with [D] product practice. Design implication: self-grading ("knew it / didn't") after hearing the model answer is the safest approach; ASR is optional enrichment.

### 1.3 Hands-free control (technical feasibility facts)

- **Android**: `MediaSession` / AndroidX Media3 (`MediaSessionService`) gives lock-screen controls, Bluetooth headset buttons (AVRCP: play/pause, next, previous), notification media controls, and Android Auto integration. Docs: https://developer.android.com/media/media3/session. [D docs]
- **iOS**: `MPRemoteCommandCenter` + `MPNowPlayingInfoCenter` for lock screen/Control Center/headphone buttons, background audio mode. https://developer.apple.com/documentation/mediaplayer [D docs]
- **PWA / web**: Media Session API (`navigator.mediaSession`) gives lock-screen metadata and action handlers on both platforms, but background audio reliability for web apps on iOS is weaker than for native apps. Needs a user gesture to start audio. https://developer.mozilla.org/en-US/docs/Web/API/Media_Session_API [D docs]
- **Headphone buttons are a tiny input device**: practically only play/pause, next, previous (plus long-press for assistant, which is often hijacked). Mapping idea: play/pause = reveal or "got it", next = "again", previous = repeat. Device behaviour varies (AirPods squeeze, earbuds' multi-tap); test needed. [D, my synthesis]
- **CarPlay**: audio apps need Apple's CarPlay audio entitlement (`com.apple.developer.carplay-audio`), which requires a developer account and Apple approval; a purely personal sideloaded app likely cannot use it without that. https://developer.apple.com/carplay/ [D docs, verify current rules]
- **Android Auto**: media apps (browse tree + playback) are supported; for testing, the Desktop Head Unit and "Unknown sources" in developer settings allow non-store apps. https://developer.android.com/training/cars [D docs]. A personal app can plausibly be an Android Auto *media* app; verify current policy on non-media categories.
- **Voice commands**: Siri Shortcuts / App Intents (https://developer.apple.com/documentation/appintents) let the user say "Hey Siri, start my French review"; Android has App Actions/Google Assistant built-in intents, but Google has been transitioning assistant features to Gemini, so verify what is still supported. [D docs]
- **In-app voice answers**: on-device speech recognition exists for ja-JP and fr-FR on iOS (`SFSpeechRecognizer`, `requiresOnDeviceRecognition`) and Android (`SpeechRecognizer`, offline language packs); Whisper-type models can run on device or via API. Evidence about accuracy on learner speech: [C].
- **Sleep and phone safety**: for pre-sleep audio, use a sleep timer and a fade-out; audio-focus handling (ducking/pausing for navigation or calls) matters for driving use. [D]

---

## 2. Contexts and what fits

Legal note (not legal advice): rules differ. Germany §23(1a) StVO restricts holding/operating a phone while driving; voice control and read-out with at most brief glances are tolerated. Austria (user's team is in Vienna) allows phone calls only with hands-free equipment (§102(3) KFG). Operating anything other than via hands-free/voice is the problem. **Treat any "interactive" mode while driving as voice/button-only, no screen reading, no touch.** Several EU countries are strict. Check local law before enabling spoken interactive drills in the car. [D]

Cognitive load evidence: hands-free phone conversations still impair driving (Strayer et al. 2013/2015, AAA Foundation; https://aaafoundation.org) [B]. Conclusion: for driving, favour **passive/light listening** (podcasts, review of known material) over demanding "produce new sentence" tasks. The latter are a safety trade-off the user must judge; default to low-load.

| Context | Fits well | Fits badly | Notes |
|---|---|---|---|
| **Commute (public transport)** | Listening comprehension, audio SRS with whispered/mouthed or silent answers, shadowing in head (subvocal), short reading/review on screen | Loud speaking drills | Social inhibition limits speaking. Silent "mental production, then reveal" is an acceptable fallback (less effective than spoken). Wait-time learning studies (WaitSuite, Cai, Guo & Miller 2017, ACM TOCHI) show micro-tasks in waiting moments are workable [C]. |
| **Driving** | Light extensive listening (podcast/news at the right level), review of known items, tone/pitch listening, passive "sentence replay" | Anything needing eyes/hands; heavy new-material; long text answers | See legal note. |
| **Walking** | Shadowing, repeat-after-me, spoken SRS, dictation-by-ear (mental), pronunciation work | Reading | Best context for active speaking. Walking has acute positive effects on creativity/cognition (Oppezzo & Schwartz 2014, *JEP:LMC*) [C]. Exercise before learning aids vocabulary acquisition (Winter et al. 2007, *Physiology & Behavior*; small study) [C]. |
| **Gym** | Rhythm-based audio drills, shadowing, repeated listening to known material | Anything needing precise taps | Temptation bundling: reserve audio for the gym (Milkman, Minson & Volpp 2014, *Management Science*, https://doi.org/10.1287/mnsc.2013.1784) [B], with effects that fade over time. Using the course as a "treat" tied to the activity is a habit anchor. |
| **Chores** | Listening to graded material, Japanese radio/podcasts, repeat-after-me audio, "think aloud" narration in the target language | Visual tasks | Narrating the chore in target language ("I am now chopping ...") is a free production task. [D] |
| **Pre-sleep** | Low-intensity review of already-learned items, relaxed listening, short recall of the day's new items | New complex material, stimulating screens | Sleep consolidates memory: Jenkins & Dallenbach 1924, classic; Schreiner & Rasch 2015, *Cerebral Cortex* 25(11), found that replaying learned foreign words during slow-wave sleep improved retention in a small lab study [C]. Learning *new* material from audio during sleep does not work (Emmons & Simon 1956). Review before sleep + no screen = good fit; no claim of sleep-learning. |
| **Waiting / micro-gaps** | 1–2 min SRS, lock-screen cards, widget | Deep tasks | Dingler et al. 2017 (MobileHCI '17, language learning on the go, opportune moments) [C]: short sessions at transitions are acceptable to users. |

Skill mapping summary:
- Listening: driving, chores, commute (most contexts).
- Speaking: walking, gym, home, quiet car (spoken retrieval, shadowing).
- Reading: seated/commute with screen (or printed text).
- Writing: desk/paper/journal; handwritten kanji.

---

## 3. Other off-screen modes

- **Paper kanji practice**: Handwriting supports orthographic learning in Chinese/Japanese; evidence suggests handwriting helps character recognition and memory vs typing alone (Guan et al. 2011, *Reading and Writing*; Wiley & Rapp 2021, *Psychological Science* for letters) [B/C]. The user already knows Chinese characters, so the real load is *Japanese-specific*: shinjitai/kanji differences, readings (on/kun), okurigana, and stroke-order for forms differing from Chinese. A printable weekly "kanji sheet" (PDF) with items due from the SRS, grids, and readings is a legitimate off-screen format. [D synthesis]
- **Journaling (output practice)**: daily 3–5 sentences handwritten in FR/JA, later corrected by AI. Output/noticing supports accuracy (Swain 1985 output hypothesis; [B]). Corrective feedback has moderate-to-large effects overall (Lyster & Saito 2010 meta-analysis, *SSLA* 32(2), https://doi.org/10.1017/S0272263109990520) [A]; written corrective feedback evidence is smaller/mixed (Truscott vs Bitchener; Kang & Han 2015 meta-analysis, *Modern Language Journal*) [B]. Feedback is best given after, on-screen or in a printed "feedback slip".
- **Real-world "missions"**: tasks like "order in French at a café", "read one packaging label in Japanese", "write a message to a French-speaking colleague". Task-based language teaching has good support (Bryfonski & McKay 2019 meta-analysis, *Language Teaching Research*, https://doi.org/10.1177/1362168817744389) [A/B]. Missions can be tracked by checkbox + short audio self-recording; keep them optional and low-friction.
- **Watch/wearable micro-reviews**: Apple Watch / Wear OS can show a card and accept a tap/crown answer or dictated reply; best for 30-second reviews. Wear OS has Tiles and complications; watchOS has complications and notification actions. Research on smartwatch microlearning is thin (Wearable vocabulary learning pilots; [C]). Treat as an optional add-on, not core. [D]
- **Widgets**: Home-screen widgets showing "word of the moment", due count, or a quick review launcher. Duolingo reported that its iOS widget boosted engagement (figures vary in secondary sources; unverified here) [D]. Technically doable on both OSs.
- **Lock-screen vocabulary**: apps replacing the lock screen with flashcards (VocabuLock, Dingler et al. 2016-2017; research on lock-screen learning showed users did learn items with minimal effort) [C]. iOS lock-screen widgets/Live Activities and Android lock-screen notifications with quick-reply actions are the modern equivalents. Do not rely on lock-screen replacement (not allowed on iOS).
- **Physical/ambient**: sticky notes, speaking to a smart speaker, reading printed graded readers. [D]

---

## 4. Session design

### 4.1 Principles from the literature
- **Four strands** (Nation 2007, *International Journal of Foreign Language Teaching* 1(1)): a balanced course has ~equal time on meaning-focused input (listening/reading), meaning-focused output (speaking/writing), language-focused learning (vocab/grammar/kanji study), and fluency development (fast, easy, known material). Useful as a time budget for long sessions and for weekly balance. [B, widely used framework; the "25% each" is a guideline]
- **Spacing, retrieval, interleaving**: see 1.2. Interleaving helps discrimination between similar items (Rohrer & Taylor 2007; Kornell & Bjork 2008; [B], with mixed results for vocabulary).
- **Pretesting / desirable difficulty**: attempting before being taught improves later learning (Kornell, Hays & Bjork 2009, *JEP:LMC* 35(4); Richland et al. 2009) [B]. A warm-up that tries retrieval of yesterday's items fits.
- **Adaptive scheduling for the learning model**: Duolingo's half-life regression (Settles & Meeder 2016, ACL, https://aclanthology.org/P16-1174/) [B], and FSRS (Ye et al. 2022, KDD, "A stochastic shortest path algorithm for optimizing spaced repetition scheduling"; open implementation at https://github.com/open-spaced-repetition) [B]. Both are probabilistic memory models that can take review events from any mode (tap, spoken, written) as inputs.
- **Microlearning caution**: "Microlearning" has a thin independent evidence base; benefits come from spacing/retrieval, not shortness per se. Short sessions suit retrieval and review; encoding new, complex material and sustained input needs longer blocks. [D, my synthesis]
- **Session ending**: ending on success supports motivation (peak-end rule; Kahneman et al. 1993) [C in this domain]; Zeigarnik-style "stop mid-task to resume" has weak or mixed replication; do not rely on it. [C]

### 4.2 What an effective 2-minute session contains
1. 0:00–0:10 – No setup; start directly from the lock screen/widget/voice command.
2. 0:10–1:40 – 6–10 due retrieval items from the scheduler (mixed JA/FR depending on the day's priority), preferably production (say or type the target), with immediate feedback and 1-tap self-grade.
3. 1:40–2:00 – Close: one-line win ("8/10, tomorrow: 6 due"), no new targets. Optional: log 1 "I want to be able to say this" item for later.
No new content, no menus, no settings. [D synthesis based on retrieval/spacing]

### 4.3 What an effective 5-minute session contains
1. 0:00–0:30 – Warm-up: 2–3 easy, high-confidence items (confidence building; also pre-activates language).
2. 0:30–3:30 – Core retrieval set (~12–20 items), mixing modes (hear-to-meaning, meaning-to-say, cloze).
3. 3:30–4:30 – One micro-input: a 30–60 s listening clip or a 3–4-sentence text at i+1 (comprehension question, or "what did you catch?").
4. 4:30–5:00 – Cool-down: failed items re-asked once (same-session corrective retrieval), brief summary. [D synthesis; components each [A]/[B]]

### 4.4 Long session (30–60 min "deep work")
Example 45-min plan (adjustable; follows Nation's four strands):
- 0–5: Warm-up retrieval of due items (SRS, spoken), previously failed items first.
- 5–20: Meaning-focused input: a longer listen/read at ~95%+ known coverage (e.g. a graded article, NHK Easy-type text for JA at N2 level, news podcast for FR) with targeted notes. Hu & Nation 2000 and Schmitt, Jiang & Grabe 2011 suggest ~95–98% lexical coverage is needed for comfortable comprehension [B]. 
- 20–30: Language-focused study: grammar patterns (N2 grammar or French subjunctive/connectors), kanji/vocab study with immediate retrieval.
- 30–40: Meaning-focused output: write 120–200 words or speak 3–4 minutes (record), then get corrective feedback (AI) and rewrite the worst two sentences.
- 40–45: Fluency + cool-down: re-listen to the first clip at speed or shadow it; capture 5–10 new items into the SRS queue; one-line "what I can now do" log.
Variants: 30 min (skip fluency block), 60 min (add second input block or a mock exam section). Sustained attention drops after ~20–30 min; switch skill every 10–15 min. [D synthesis; strands B]

### 4.5 Making micro and long sessions feed one model
- One **item/knowledge model** (words, kanji, grammar patterns, sentences, listening chunks) with per-item memory state (stability/difficulty, e.g., FSRS-type), per-skill (recognition, production, listening, speaking) so a card can be "known for reading, weak for speaking".
- Every mode (screen tap, audio self-grade, spoken ASR, handwritten self-check) writes **review events** to the same log. Long sessions *add* items (from input) and *test* them; micro sessions *consolidate*.
- Scheduler decides what shows up in micro sessions; long sessions pull from "weakest skill" and "input hours" gaps.
- Capture-to-queue: items looked up during long reading/listening become cards, tagged with their source for context. [D synthesis]

---

## 5. Habit science

### 5.1 Habit formation
- **Lally et al. 2010**: 96 volunteers; automaticity plateau took a median of 66 days (range 18–254); missing a single day did not materially harm the process. *European Journal of Social Psychology* 40(6), https://doi.org/10.1002/ejsp.674 [B], small, self-selected, simple behaviours. The popular "21 days" is a myth. Implication: tolerate misses; design for a 2–3-month window.
- **Gardner, Lally & Wardle 2012**, *British Journal of General Practice* 62(605), https://doi.org/10.3399/bjgp12X659466 [B/D]: practical habit guidance (cue-consistent repetition).
- **Wood & Neal 2007**, *Psychological Review* 114(4), https://doi.org/10.1037/0033-295X.114.4.843 [A-ish theory]: habits are context-cue-response associations. Stable context cues beat motivation.
- **BJ Fogg Tiny Habits** (Fogg 2019 book; https://tinyhabits.com; behaviour model B=MAP: motivation, ability, prompt): start tiny, anchor to an existing routine ("After I pour coffee, I review 3 cards"), celebrate immediately. Peer-reviewed outcome data are sparse; mostly practitioner evidence and program evaluations. [D]
- **Implementation intentions** ("If situation X, then I do Y"): Gollwitzer & Sheeran 2006 meta-analysis (94 independent tests), medium-to-large effect on goal attainment, d ≈ 0.65, *Advances in Experimental Social Psychology* 38, https://doi.org/10.1016/S0065-2601(06)38002-1 [A]. (Confirmed by search results listing the paper; effect size from memory of the abstract.) Caveats: effects are smaller in real-world, long-duration, low-intent behaviours; field megastudies often show smaller effects (e.g., Milkman et al. 2011 flu shots PNAS, https://doi.org/10.1073/pnas.1103343108, small absolute effects) [B]. Design: ask the user to set 2–3 if-then plans (e.g., "If I start the car, then I start the audio drill").
- **Habit stacking**: Anchoring to existing routines is consistent with the cue-based theory above; the label comes from popular books (Clear, Fogg); direct experimental evidence on "stacking" per se is thin. [D]
- **Fresh-start effect**: motivation to start rises at temporal landmarks (Dai, Milkman & Riis 2014, *Management Science* 60(10), https://doi.org/10.1287/mnsc.2014.1901) [B]. Use Monday/month starts for weekly reviews and goal resets.
- **Temptation bundling**: see section 2 [B].

### 5.2 Notifications and timing
- **Receptivity research**: People respond to notifications more at activity transitions and when not busy; content relevance and sender matter more than time of day. Mehrotra et al. 2016, "My Phone and Me", CHI 2016 [B/C]; Pielot et al. 2014/2015 (attentiveness predictions) [C]. Micro-randomized trial in mobile health: Bidargaddi et al. 2018, *JMIR mHealth* ("To prompt or not to prompt?") found prompts raised near-term engagement [B/C]. Not language-specific.
- **Duolingo bandit paper (fetched)**: Yancey & Settles 2020, "A Sleeping, Recovering Bandit Algorithm for Optimizing Recurring Notifications", KDD 2020, https://research.duolingo.com/papers/yancey.kdd20.pdf. Applied to daily reminder notifications, it yielded roughly +0.5% total daily active users and +2% new-user retention versus a strong baseline. Key idea: choose among message templates while accounting for "recovery" (a message is less effective if just used) and "sleeping" (some messages unavailable). [B, company-run, large-scale A/B]
- **Duolingo streak A/B (fetched)**, "Improving the streak", https://blog.duolingo.com/improving-the-streak: decoupling streak from daily-goal (one lesson extends the streak) gave about +3.3% day-14 retention, +1% daily active learners, +10.5% learners on a streak within 20 days (+19% among new learners), with the trade-off that fewer learners hit their daily goal. Learners with a 7-day streak were ~2.4x more likely to return the next day (correlational). The post does not report Streak Freeze or notification A/B numbers. [B/D; company data]
- **Streak freeze / repair**: Duolingo and others added freezes and repairs to soften loss aversion; published quantified outcomes for freezes were not found in the fetched source (others in the press mention figures; unverified). [D]
- **Guilt/anxiety**: Duolingo's guilt-trip notifications ("hi it's Duo" memes) are intentional engagement tools; critics describe streak anxiety. Self-determination theory (Deci & Ryan 2000, *Psychological Inquiry* 11(4)) says controlling, pressure-based motivators can undermine autonomous motivation [A for theory; B for gamification contexts]. Systematic reviews of gamification show mixed benefits and novelty effects (Hamari, Koivisto & Sarsa 2014 HICSS, "Does gamification work?"; Shortt et al. 2023 CALL review on Duolingo research) [B]. For an adult self-directed learner, prefer autonomy-supportive, forgiving mechanics: "weekly rhythm" (e.g., 5 of 7 days), freeze by default, no shaming copy.
- **Digital wellbeing**: Frame the app as "screen-light": many sessions with no screen, quiet defaults (no badge counts, few notifications), do-not-disturb awareness, end-of-day silence. Evidence for screen-time reduction is mixed and effect sizes on wellbeing are small (e.g., Allcott et al. 2020 on social media deactivation, *AER*) [B]; the argument here is primarily about the user's own preference, not a proven health effect.

---

## 6. UX patterns for language apps

**One-handed use**
- Hoober's observational data: ~49% of people hold the phone one-handed, ~36% cradle it, ~15% use two hands (2013, https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php) [C, observational study, ~1,300 people]. Put primary actions in the bottom third; avoid top-corner controls; grade buttons at the bottom.
- Touch targets: Apple HIG 44×44 pt, Material 48×48 dp; WCAG 2.2 SC 2.5.8 minimum 24×24 CSS px (AAA 2.5.5: 44×44), https://www.w3.org/TR/WCAG22/ [D standards].

**Input methods**
- **Japanese IME**: Native iOS/Android IMEs handle kana/romaji conversion. For web/PWA inputs, handle IME composition (check `isComposing` / `compositionend`) so Enter used to confirm a conversion does not submit the answer; set `lang="ja"`. [D]
- **Kanji handwriting**: the user reads Chinese, so a Chinese handwriting keyboard can enter most kanji, though simplified/traditional/shinjitai variants may mismatch. Gboard offers Japanese handwriting on Android; iOS has Chinese handwriting and, in newer versions, Japanese handwriting via Scribble on iPad (verify). In-app drawing recognition: Google ML Kit Digital Ink Recognition supports Japanese (https://developers.google.com/ml-kit/vision/digital-ink-recognition) [D docs]. Stroke-order data: KanjiVG (https://kanjivg.tagaini.net).
- **French accents**: users with a German keyboard type é è ê à ç œ via long-press; offer a one-tap accent bar, and an accent-tolerant check (accept unaccented with a "mind the accent" partial credit or toggle). Disable autocorrect/auto-capitalise/spellcheck on answer fields. [D]
- **Voice input** as an alternative where text entry is painful (see 1.3).

**Dark mode and typography**
- Provide dark/light/auto; OLED-friendly dark gray (not pure black) reduces halation; keep contrast ≥ 4.5:1 for text (WCAG 1.4.3). [D standards]
- **Japanese typography**: set `lang="ja"` so the correct Japanese glyph forms are used rather than Chinese-style fallbacks (relevant for a Chinese reader, because Han-unified glyphs can look "off"); use a textbook-style font (e.g., UD Digi Kyokasho family, Klee One, or Noto Sans/Serif JP) for stroke-accurate shapes; line height about 1.6–1.9 when furigana (`<ruby>`) is present; avoid tiny kanji (<16 px, ideally 18–20 px on phones). [D]
- **Furigana**: a three-state control (off / tap-to-reveal per word / always on), default to tap-to-reveal at N2 level. Evidence on furigana's effect on kanji learning is limited and mixed (it can help comprehension but may reduce attention to kanji) [C/D]. Also tap-to-gloss for French words and for kanji compounds.
- Respect system text size (Dynamic Type/Android font scale), reduced motion, VoiceOver/TalkBack labels (including `lang` on mixed-language text so screen readers pronounce correctly).

**Audio UX**
- Playback speed control (0.75–1.25×), repeat-last, tap-and-hold to replay; gapless audio; audio focus handling; offline-first (commuting with poor signal).

---

## 7. Motivation and progress visualisation for advanced learners

- **Can-do statements**: CEFR Companion Volume (2020), https://www.coe.int/en/web/common-european-framework-reference-languages [D standard]; Japan Foundation "JF Standard / JF Can-do" (https://jfstandard.jp); JLPT level summaries (https://www.jlpt.jp/e/about/levelsummary.html); DELF/DALF descriptors (France Éducation international, https://www.france-education-international.fr). A self-assessed can-do checklist (with evidence: recorded clip, text) gives meaningful progress markers. Self-assessment against can-dos correlates with test performance modestly to well, with bias at the individual level (Ross 1998; Brantmeier et al. 2012) [B/C]. Note: JLPT has no speaking/writing section, so can-dos for output are essential for balance.
- **Hours of input tracking**: log minutes of listening/reading by language and skill (e.g., weekly "input hours" and "output minutes"). Time-on-task correlates with outcomes (Carroll's model of school learning; FSI guidelines for English speakers: Japanese ~88 weeks/2,200 hours; French ~24–30 weeks/600–750 hours; https://www.state.gov/foreign-language-training/) [C/D]. Use for pacing, not as a goal in itself.
- **Comprehension rate**: for each input item, record self-rated % understood or a quick check; target the "comfortable" 95%+ lexical coverage band for fluency and 90–95% for intensive study (Hu & Nation 2000; Schmitt, Jiang & Grabe 2011, *Modern Language Journal* 95(1), https://doi.org/10.1111/j.1540-4781.2011.01146.x) [B]. A trend line of comprehension on fixed-level material is more motivating and more honest than XP.
- **Avoid vanity XP**: points/leaderboards drive engagement metrics but weakly relate to proficiency; gamification gains are context-dependent and decline (Hamari et al. 2014; Sailer & Homner 2020 meta-analysis, *Educational Psychology Review* 32, https://doi.org/10.1007/s10648-019-09498-w) [A/B]: small positive effects on cognitive outcomes, with stronger effects on motivation and behaviour when well designed. Prefer: retention rate, items mastered per skill, input hours, can-do ticks, mock-test scores (JLPT N2 sample tests; DELF B2 samples), and recordings from 4 weeks ago vs now (a "progress portfolio").
- **Competence feedback**: SDT's competence/autonomy needs (Deci & Ryan 2000) suggest feedback that shows growth in meaningful capability, with choice of mode. [A theory]
- **Plateau management** (B1 intermediate plateau, N2 maintenance): show time-to-next-milestone, and rotate to harder authentic input; avoid "perfect streak" framing for maintenance goals. [D]

---

## APPENDIX A. Catalogue of ~20 session formats

Legend: Screen = On / Off / Glance (brief or lock-screen only).

| # | Name | Duration | Context | Screen | Skills | Mechanics |
|---|---|---|---|---|---|---|
| 1 | **Lock-screen flash** | 30–60 s | Waiting, any | Glance | Vocab recognition/recall | Lock-screen widget/notification shows one due item; reveal on tap; swipe actions grade. |
| 2 | **Widget 5-pack** | 1–2 min | Anywhere | On | Vocab, kanji | Home widget launches directly into 5 due cards, one-tap grade. |
| 3 | **Two-minute due-run** | 2 min | Any | On | Mixed retrieval | 6–10 scheduler-chosen items (4.2). |
| 4 | **Voice-launched review** | 2–5 min | Hands busy | Off | Listening, speaking | "Hey Siri/Assistant, start review." Audio prompt, pause, spoken answer, model answer, self-grade by headphone button. |
| 5 | **Headphone-button SRS** | 3–10 min | Commute, gym | Off | Listening, speaking | Audio prompt, gap, answer. Play/pause = knew it, next = again, previous = repeat. |
| 6 | **Walk-and-shadow** | 10–20 min | Walking | Off | Pronunciation, listening, fluency | Short native clips (known transcript), shadow with 1–2 s lag; replay harder lines. |
| 7 | **Echo-and-extend sentences** | 5–15 min | Walking, chores | Off | Speaking, grammar | Hear L1 prompt (user's choice of DE/EN/ZH), say sentence in target language, hear model; sentence chunks from the user's own error log (Glossika-like). |
| 8 | **Drive-safe listening** | 15–60 min | Driving | Off | Listening | Low-load, known-level podcast or previously studied dialogues; no interaction beyond play/pause; Android Auto/CarPlay media session where available. |
| 9 | **Gym bundle** | 20–40 min | Gym | Off | Listening, shadowing | Reserved "treat" audio only available at the gym (temptation bundling). |
| 10 | **Chore narrator** | 5–20 min | Chores | Off | Speaking, vocabulary | App suggests a topic; user narrates actions aloud in the target language; optional record; vocabulary gaps noted by voice command ("add: ...") for later. |
| 11 | **Pre-sleep recall** | 3–5 min | Bed | Off (screen dim) | Memory consolidation | Audio of the day's new items with gaps; sleep timer and fade; no new material, no grading. |
| 12 | **Commute quiet-mouth** | 5–10 min | Public transport | Glance | Listening, reading | Audio prompt/clip, silent or mouthed answer, tap grade; short article read. |
| 13 | **Kanji paper sheet** | 10–15 min | Desk, café | Off | Kanji writing/reading | App generates a printable sheet of due kanji (readings, compounds, stroke boxes); user writes; later scans/photos or self-grades by number. |
| 14 | **Handwritten journal** | 10 min | Evening | Off then On | Writing, grammar | Write 4–6 sentences in JA/FR on paper or notebook; photo/transcribe; AI correction; fix and add errors to SRS. |
| 15 | **Real-world mission** | 5–30 min | Daily life | Off | Pragmatics, speaking, reading | One small task (order, label reading, short message); self-report with emoji and optional 20-s voice note; recorded as output minutes. |
| 16 | **Wrist review** | 30–60 s | Anywhere | Glance (watch) | Vocab | Watch complication shows the next due card; crown/tap to reveal and grade. |
| 17 | **Input burst** | 5 min | Break | On | Reading/listening | One short authentic text/clip (i+1), tap-to-gloss, comprehension rating, words sent to SRS. |
| 18 | **Recorded retell** | 5–10 min | Quiet place | On/Off | Speaking, fluency | Listen once, retell aloud in 60–90 s, record; compare to transcript; re-record next day. |
| 19 | **Deep session 45** | 45 min | Desk/home | On | All four | Plan in 4.4: warm-up retrieval, input, language-focused study, output with feedback, fluency/cool-down. |
| 20 | **Weekly mock and review** | 30–60 min | Weekend | On | Test skills, planning | JLPT N2-style / DELF B1–B2 section practice, review of error log, update can-do checklist, set next week's if-then plans. |
| 21 | **Fresh-start reset** | 10 min | Monday/month start | On | Planning, motivation | Review progress (input hours, retention, can-dos), choose the week's focus per language, set implementation intentions. |

---

## APPENDIX B. 15 UX / habit design principles

1. **Zero-friction start**: one tap or one voice command from the lock screen, widget or headphone to the first item; no menus, no loading. (Fogg: ability and prompt. [B/D])
2. **Tiny by default, big by choice**: every session can end after 2 minutes with full credit; longer sessions are opt-in expansions. (Tiny Habits; Lally. [B])
3. **Cue-anchored, not time-anchored**: let the user bind sessions to concrete cues ("start car", "arrive at gym", "kettle on") via if-then plans (d ≈ 0.65 for implementation intentions [A]), with optional time reminders only as backup.
4. **Context-matched content**: offer the right mode for the context (walking: spoken; driving: passive listening; bed: recall), selected manually or by simple rules (Section 2). [D]
5. **One learning model, many doors**: every mode (tap, voice, paper self-grade, watch) writes to the same item-level memory model, per skill (reading/listening/speaking/writing). [D/B]
6. **Retrieval before exposure; spoken retrieval where the goal is speaking**: favour production over recognition for productive goals. [A/B]
7. **Hands-free mapping is simple and learnable**: 3–4 headphone-button actions, consistent everywhere, with spoken confirmations; never require touch while driving. [D]
8. **Forgiving streaks**: use a weekly rhythm or auto-freeze; no shame copy; recovery from a miss is one small session. Habit formation survives missed days (Lally [B]); loss-aversion mechanics boost short-term retention but risk anxiety [B/D].
9. **Few, smart notifications**: at most 1–2 per day, learned timing from the user's own usage, content-aware, and a quiet-hours and "pause for a week" setting. Duolingo's bandit result shows small but real gains from template rotation (+0.5% DAU) [B]; for an adult user, restraint matters more.
10. **Screen-light by design**: show the share of sessions done off-screen; default to no badges; treat "eyes-free minutes" as a first-class metric. [D]
11. **Honest progress, not XP**: show retention rate, input/output hours, comprehension rate, can-do checklist, and dated recordings instead of points. [B/D]
12. **Calibrated difficulty**: target ~85–90% success in retrieval and 95%+ known coverage in fluency input; show the i+1 level for authentic material. [B]
13. **Input ergonomics**: bottom-reachable controls, 44 pt targets, IME-safe input, handwriting option for kanji, accent bar for French, correct `lang` and fonts for Japanese, tap-to-reveal furigana. [C/D]
14. **Capture everything, schedule later**: any unknown word/phrase met off-screen or in long sessions can be added by voice or one tap, and flows into the SRS automatically. [D]
15. **Respect autonomy and the "deep work" window**: the user chooses focus (JA vs FR, skill) and can skip; the app suggests a weekly plan based on gaps and shows the trade-off; weekly review and fresh-start resets keep goals meaningful. (SDT [A theory]; fresh-start effect [B])

---

## Key sources (URLs)
- Gollwitzer & Sheeran 2006: https://doi.org/10.1016/S0065-2601(06)38002-1
- Lally et al. 2010: https://doi.org/10.1002/ejsp.674
- Yancey & Settles 2020 (Duolingo bandit, fetched): https://research.duolingo.com/papers/yancey.kdd20.pdf
- Duolingo, "Improving the streak" (fetched): https://blog.duolingo.com/improving-the-streak
- Cepeda et al. 2006: https://doi.org/10.1037/0033-2909.132.3.354
- Roediger & Karpicke 2006: https://doi.org/10.1111/j.1467-9280.2006.01693.x
- Dunlosky et al. 2013: https://doi.org/10.1177/1529100612453266
- Settles & Meeder 2016: https://aclanthology.org/P16-1174/
- Milkman et al. 2014 (temptation bundling): https://doi.org/10.1287/mnsc.2013.1784
- Dai, Milkman & Riis 2014 (fresh start): https://doi.org/10.1287/mnsc.2014.1901
- Hoober 2013: https://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php
- Android Media3 session: https://developer.android.com/media/media3/session
- Apple App Intents: https://developer.apple.com/documentation/appintents
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- JLPT level summary: https://www.jlpt.jp/e/about/levelsummary.html
- Schmitt, Jiang & Grabe 2011: https://doi.org/10.1111/j.1540-4781.2011.01146.x

## Open items for follow-up
- Confirm current Android Auto / CarPlay rules for non-store personal apps and for interactive voice learning.
- Verify Japanese handwriting input availability on current iOS and the exact Duolingo widget/streak-freeze figures.
- Verify the exact figures on lock-screen and wearable microlearning papers cited from memory (Dingler, Cai et al.).

---

# ADDENDUM (new constraints): PWA v1 on GitHub Pages, local data, EUR 0, four contexts, auto language balance

Constraints: v1 = static PWA (iPhone + Android), all data on-device, only free tech, native wrapper later. Contexts wanted: car, walking/commuting, gym/sport, chores/home. Time per day varies; the app must split time between JA and FR automatically.
Evidence labels as above. PWA platform behaviour changes with OS versions and I could not test devices; every [PLATFORM] item below must be verified on the user's actual phones early (a 1-hour spike).

## A. PWA feasibility of off-screen formats

| Capability | Android (Chrome, installed PWA) | iPhone (Safari, Home-Screen PWA) | Blocked until native | PWA workaround |
|---|---|---|---|---|
| Audio playing with screen off | Generally works with an HTML `<audio>` element after a user tap. | Works in the Safari tab; in standalone mode historically unreliable, behaviour differs by iOS version [PLATFORM: test]. | Guaranteed background audio session (native audio mode). | Always use a real `<audio>` element fed with a Blob/URL (not only Web Audio or `speechSynthesis`, which do not reliably continue when locked and do not feed lock-screen controls). Fallback: tell the user to open it in Safari instead of the Home-Screen icon if standalone audio dies. |
| Media Session API (lock-screen metadata, play/pause/next/previous, Bluetooth headset and car buttons) | Supported (title, artwork, action handlers). | Supported in recent iOS Safari (15+) for `<audio>`/`<video>` elements; seek/next handlers vary [PLATFORM]. https://developer.mozilla.org/en-US/docs/Web/API/Media_Session_API | Rich custom controls. | Treat the episode as a playlist of audio files; Next/Previous handlers jump between chapters ("again" = restart item; "next" = skip). Keep mappings minimal; confirm which button events actually arrive on both phones and on the car's head unit. |
| Car "now playing" over Bluetooth/USB | Phone audio plays through the car; AVRCP shows metadata/buttons for the active media session. Web audio is not listed as an app in Android Auto's app launcher (that needs a native media app) [D docs]. | Audio routes to the car; the CarPlay "Now Playing" screen normally shows whatever session is active [PLATFORM: test]. A PWA cannot appear as a CarPlay app. | CarPlay/Android Auto app entries and browse trees. | Start playback on the phone before driving (or from a Shortcut/Routine that opens the PWA URL), then use steering-wheel play/pause/next. This is enough for passive, no-response episodes. |
| Screen Wake Lock (keep screen on) | Supported (Chrome 84+). | Supported iOS 16.4+ in Safari; in Home-Screen PWAs it had a bug fixed in later iOS versions [PLATFORM: test]. https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API | n/a | Use only for desk/home screen sessions and gym timers; not needed for audio. Re-request after `visibilitychange`. Remember battery. |
| Pre-rendered "audio episodes" (daily review as podcast-like file) | Works. | Works with caveats (see audio row). | Download to device as a share/Files item is possible; native is better for offline library. | Build the episode client-side: TTS clips + generated silences, stitched into one WAV/MP3-like Blob (OfflineAudioContext or manual WAV encoding), cached in IndexedDB/Cache Storage, played through `<audio>` with Media Session chapters. Pre-build the next day's episode while on Wi-Fi/charging. |
| Free TTS to generate the audio | `speechSynthesis` is free, offline voices exist for ja/fr, BUT you cannot capture its output to a file and background behaviour is flaky. | Same; iOS voices good for ja/fr. | n/a | Options (all free): (1) in-browser neural TTS models (e.g., Piper or Kokoro compiled to WASM/ONNX via transformers.js; Kokoro covers French and Japanese; a ~80 MB-class one-time download, then offline; generation speed on phones needs testing) [D, verify]; (2) bundle open-licensed human audio (e.g., Tatoeba sentences with audio, CC-BY, https://tatoeba.org/en/downloads); (3) generate audio on the user's PC once with open-source TTS and import files, if data volume is small. Avoid scraping unofficial TTS endpoints (terms, instability, privacy). Human audio beats synthetic for shadowing; use synthetic for long-tail items. |
| Microphone / speech recognition | Foreground only; Web Speech API recognition in Chrome needs network (sends audio to Google) and is unreliable for continuous use. | Web Speech recognition support is patchy in standalone PWAs [PLATFORM]. | Background mic listening, wake words, offline ASR service. | Design v1 so spoken answers are NOT recognised: fixed pause, then model answer ("say it aloud, then hear it"). Optional foreground "record yourself" via MediaRecorder for retell/shadow playback comparison. In-browser Whisper (WASM) is possible for foreground checks, slow on phones. |
| Siri / App Intents / Google Assistant routines | Android: App Actions need native; but an Android Routine or Tasker-like routine can open a URL. | iOS Shortcuts can open the PWA URL (Home-Screen PWA via `https://` link may open in Safari instead of standalone) and can be triggered by "Hey Siri" or by CarPlay/Bluetooth-connect automation. | Native intents with parameters; reply-by-voice. | Provide deep links: `/#/play?minutes=15&context=car` and instruct the user to create 3-4 Shortcuts/Routines ("Start Car Episode", "Start Walk Shadowing"). Bluetooth-connect automation (iOS Shortcuts Automation, Android Routines) can auto-open the car link. [D, verify] |
| Watch apps / complications | n/a (Wear OS needs native). | None. | Apple Watch / Wear OS micro-reviews. | Skip in v1. Partial substitute: lock-screen media controls drive an audio episode on a watch's Now Playing remote (works via Bluetooth media session). |
| Widgets / lock-screen cards | None for PWAs. | None for PWAs. | Widgets. | Use a Home-Screen icon shortcut(s) (Android app shortcuts via manifest `shortcuts`) to open directly into 2-min review or the daily episode. |
| Reminders / push | Web Push needs a push service/server (VAPID); static GitHub hosting has none. | iOS 16.4+ supports Web Push only for Home-Screen PWAs, also needs a server. | Local scheduled notifications. | At EUR 0, rely on habit cues instead: calendar .ics events with deep link, OS Shortcut/Routine automations (time/location/Bluetooth). A free serverless push (e.g., Cloudflare Worker) is possible but adds complexity; defer. |
| Local data durability | Persistent storage can be requested. | Safari may evict data of non-installed sites after ~7 days without use; installed PWAs are safer but still not guaranteed [PLATFORM]. | n/a | Call `navigator.storage.persist()`, install to Home Screen, and add one-tap export/import (JSON file) plus periodic "back up" nudge. Treat this as a Priority-1 risk because there is no server copy. |

Format feasibility verdict for v1 (my synthesis [D]):
- **Feasible now**: formats 4-12 in Appendix A from the audio-episode angle (no ASR), 8 (drive-safe), 9, 10, 11, 17, 19-21; paper formats 13-14 (printable page via CSS print/PDF); Home-Screen shortcuts instead of widgets.
- **Needs native wrapper**: CarPlay/Android Auto app entry, voice-answered drills with ASR in background, Siri parameter intents, watch, true widgets, reliable background scheduling.
- **Pre-rendered episode is the keystone**: it turns the whole off-screen story into "a file that plays like a podcast" with chapters, so every phone, headset, car and watch that can play audio can run it.

### Episode anatomy (for the "drill" kind of episode; hands/eyes-free, no required response)
- Block: [L1 cue, 1 s gap] [silence N s for you to speak aloud] [model answer in target language] [short silence] [optional repeat at slower speed].
- Gap length adaptive per item difficulty and sentence length (e.g., 1.2-1.5x model-answer duration + 1 s); learner can pick a "slow/standard/fast" cadence. Pimsleur-style graduated intervals within the episode: re-ask an item 20-60 s later and again several minutes later (Pimsleur 1967 [B theory]).
- Self-grading is not possible without touch, so episode results are inferred: the model assumes items are rehearsed (low-weight review event, e.g., treated as "exposure with attempted recall", not as a confident "Good" rating). Optionally one later 10-second on-screen "which items felt hard?" quick tap at the next screen use. This keeps the scheduler honest (don't over-credit unverified retrieval). [D synthesis]
- Chapter markers = items or blocks, so Next/Previous on headset skip/repeat.

## B. Driving: safe and legal design

Safety/legal principles (not legal advice; verify local law; I have not checked every jurisdiction):
1. **No screen interaction while the vehicle moves.** Playback must start before driving (or from a Shortcut/Routine at Bluetooth connect), and nothing on the screen may need attention. Austria's and Germany's rules prohibit handling the phone while driving (Austria §102(3) KFG hands-free only; Germany §23(1a) StVO), so any design requiring taps is out. [D, verify]
2. **No required responses.** The episode must be fully correct if the user does nothing: no "answer or the app stops" logic, no timeouts that penalise silence, no grading. Speaking aloud into the pauses is optional and does not require a microphone. Hands-free conversation still adds cognitive load (Strayer et al., AAA Foundation, https://aaafoundation.org [B]), so keep drive episodes **low-load**.
3. **Low cognitive load content**: known material, replays of previously studied items and dialogues, slow predictable cadence, easy shadowing of familiar sentences, short natural-speed listening at 95%+ comprehension. Avoid new grammar explanations, tests, surprising quizzes, long silences that invite distraction, or sudden loud cues.
4. **Audio hygiene**: constant loudness (normalise), no abrupt jingles, no tones competing with navigation (ducking is only reliable natively; in PWA keep volume moderate and put gaps where the user can pause), steering-wheel-button compatible (play/pause = pause).
5. **Auto-safe defaults**: "Car" context selected via deep link; episode starts paused at 0:00? No: it starts at first tap and then continues without touching; length fits the trip (15/30/45 min options chosen BEFORE driving).
6. Recommended car formats: Drive-safe listening (A8), passive sentence replay with pauses to repeat aloud (low-load variant of A7), review audio of items due (rehearsal, not graded), and listening to graded podcasts. Skills trained: listening, passive vocabulary consolidation, pronunciation rehearsal (aloud). Not trained: reading, writing, new-item acquisition.

## C. Adaptive daily time allocation across two languages and four skills

### C.1 What the evidence and models offer
- **Memory model first**: per-item stability/difficulty (FSRS-type; Ye et al. 2022 KDD; Settles & Meeder 2016 HLR [B]). FSRS exposes a "desired retention" parameter (commonly 0.85-0.95); lowering it reduces daily review load at a known cost in forgetting, making it a natural workload dial. [D/B: open-source docs, https://github.com/open-spaced-repetition]
- **Study-time allocation in humans**: with limited time, learners favour easier items; with ample time they favour harder ones. "Region of proximal learning" suggests focusing on items just beyond current mastery (Son & Metcalfe 2000, *JEP:LMC* 26(1); Metcalfe 2009, *Current Directions in Psychological Science* 18(3)) [B]. Learners are poor at self-allocating, so an algorithm that picks items near the learning frontier is defensible. Optimal-allocation models for flashcards exist (e.g., Reddy et al. 2016 "Unbounded human learning: optimal scheduling for spaced repetition", KDD, Leitner-queue based; and Tabibian et al. 2019 PNAS "Enhancing human learning via spaced repetition optimization", https://doi.org/10.1073/pnas.1815156116) [B]: they show reviewing items just before forgetting beats uniform scheduling, but they optimise one deck, not multi-language time budgets, so multi-language allocation is my synthesis [D].
- **Retention of the maintained language**: well-learned material decays slowly and plateaus (Bahrick 1984, "Semantic memory content in permastore", *JEP:General* 113(1), https://doi.org/10.1037/0096-3445.113.1.1) [B]; receptive skills (reading/listening) tend to be more resistant to attrition than productive ones (language attrition reviews, e.g., Schmid & Köpke 2007; Weltens & Cohen 1989) [C/B]. Implication for JA N2 maintenance: lower frequency, long-interval reviews, protect listening/reading, and a periodic "production refresh". French B1 to B2+ is growth: higher time share, more new-item intake and output.
- **Nation's four strands** as target shares (Nation 2007 [B framework]): ~25% each as a weekly guide; for a growth language relax toward more input and output, for a maintenance language emphasise input and fluency. Weekly rather than daily balance (short sessions only hit one strand).
- **Interleaving vs blocking**:
  - General: interleaving different categories improves discrimination and long-term retention in many domains (Kornell & Bjork 2008, *Psychological Science* 19(6); Rohrer et al. 2020 classroom RCT in maths, *J. Educational Psychology* 112(1)) [A/B]. Benefit depends on category similarity: interleaving helps when categories are confusable, and blocking can be better when categories are very different or when learners need initial schema formation (Carvalho & Goldstone 2014, *Memory & Cognition* 42) [B].
  - Between two languages specifically: I found no direct controlled evidence on interleaving two foreign languages within a session [gap]. Related findings: switching languages carries costs (Meuter & Allport 1999, *J. Memory and Language* 40; language-switching literature) [B]; and cross-language interference occurs mainly between typologically related or recently/lightly learned languages, with a non-native "L2 status" effect on L3 (Bardel & Falk 2007, *Second Language Research* 23(4)) [B]. JA and FR are typologically distant, so cross-interference should be small; German/English to French intrusions are the likelier issue (e.g., false friends).
  - Practical synthesis [D, low confidence]: **block by language within a session/block** (to avoid switch costs, and keep L1 prompt language consistent); **interleave skills and item types within the language block**; **alternate languages across blocks, across the day and across days** (spacing). In long sessions, 2 language blocks with a short buffer (30 s of L1 or silence) between. For 2-5 min bites, one language per bite, chosen by the allocator. Cheap A/B: let the app run both policies for the user and compare retention (the data is local).

### C.2 Allocation approaches (options)
1. **Due-first with quotas (simple, robust)**: Reserve up to ~60-70% of available minutes for due SRS reviews across both languages in proportion to their due-load (cap at a max per day to prevent debt spirals); allocate the remainder to input/output according to skill deficits.
2. **Deficit-weighted round robin**: Keep weekly targets (minutes per language x skill). Each session picks the cell with the largest relative deficit (target minus achieved, scaled by days left in week), subject to context constraints.
3. **Marginal-value (greedy "gain per minute")**: score each candidate activity by (expected retention gain or skill-gap closure) x goal weight / expected minutes; fill the time budget like a knapsack. Retention gain for review = predicted recall probability drop avoided (from FSRS), which is computable; for input/output gains use a heuristic (hours-of-input shortfall, comprehension trend). [D]
4. **Goal-deadline weighting**: weight = f(weeks to deadline x gap to target level). Examples: JLPT N2 date approaching raises JA test-skill and grammar weights; French "B2 by date" raises French production. Use smooth ramp-up (e.g., start intensifying 8-12 weeks out) rather than cliffs. [D]
5. **Maintenance vs growth profiles**: per language a profile (Grow / Maintain / Pause) setting target minutes per week, desired retention (maintain 0.85-0.9; grow 0.9), and new-item intake rate. Maintenance profile uses lowest sufficient dose with higher-quality input (e.g., one weekly 30-min JA listening/reading block plus short reviews). Changes with a single user toggle.
6. **Backlog guard**: when due load exceeds time budget, defer the least-forgetting-risk items (highest stability), temporarily lower desired retention, and never show an accusatory number ("1,243 overdue"). Show "today's plan fits 15 min". Evidence: heavy backlogs are a well-known reason SRS users quit (anecdotal [D]).
7. **Skill balance in time-limited contexts**: context filters candidates (see C.4).

### C.3 "How much time do you have?" session picker
- Inputs: time (2 / 5 / 15 / 30 / 60 min, or "custom") and context (car / walk / gym / home / desk). Defaults: preselect last used or inferred from time of day (learnable from history), one-tap start.
- Output: a recipe made of blocks chosen by the allocator; the user can swap language or skill with one tap ("French instead").
- Suggested recipes (from sections 4.2-4.5 and Appendix A):
  - 2 min: due-run, one language (the one with higher forgetting risk/deficit).
  - 5 min: due-run + micro-input (5-min format A17), language alternates by deficit.
  - 15 min: 5 min due items of language X, 8 min input/output in X or Y, 2 min cool-down; or a car/walk episode.
  - 30 min: two blocks, language A (growth) 20 min + language B 10 min, or 30 min single-language deep block when a deadline is near.
  - 60 min: full "Deep session" per 4.4, with a second language block when allocator says maintenance is behind.
- Context gating: Car = passive episodes, only items already studied, no required response; Walk = shadowing/spoken drills (can be gentle repeat after me); Gym = rhythm-friendly shadowing/listening, no precise tapping; Home = chore narrator, spoken drills, paper kanji; Desk = everything including writing and feedback.
- Close-the-loop: after each session store minutes by language x skill x mode; weekly view shows share vs target, and a "recommended next session" at the top.

### C.4 Context to skill matrix for allocation
| Context | Allowed skills in v1 PWA | Notes |
|---|---|---|
| Car | Listening, passive rehearsal (aloud optional) | No taps; fixed-cadence episode; low load. |
| Walk/commute | Listening, shadowing, spoken drills (self-paced via headset buttons), silent mouthing on transport | Headset buttons for again/next. |
| Gym/sport | Listening, shadowing, rhythm drills | Screen likely wet/gloved; use button-less episodes. |
| Chores/home | Listening, narrating aloud, spoken drills, extensive listening | Longer episodes (15-30 min). |
| Desk/home with screen | Reading, writing, kanji, grammar study, feedback, tests | Wake lock for long sessions. |

### C.5 Metrics for the allocator (all computed locally)
Per language: due count and expected forgetting risk, mean predicted retention, minutes by skill (last 7/28 days), input hours cumulative, comprehension rate trend, goal gap (can-do ticks), weeks to deadline, profile (grow/maintain/pause). Combine into a transparent plan ("why this session") to preserve autonomy (SDT [A theory]).

## D. Changes to the earlier appendices
- Appendix A formats that are PWA-feasible in v1 (no native needed): 3, 4 (via Shortcut/Routine opening a deep link, with no ASR and button/auto-advance only), 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21. Formats 1, 2, 16 (lock-screen card, widget, watch) require native.
- Principle additions: (16) **Never require a response in the car**; (17) **Allocator explains itself and can be overridden**; (18) **Local data is precious: persistent storage + easy export**; (19) **Block by language, interleave skills; alternate languages across blocks/days**; (20) **Treat unverified audio rehearsal as low-weight evidence in the memory model**.
- Open items to verify on-device: iOS standalone background audio and lock-screen controls; Bluetooth button events and CarPlay Now Playing display for PWA audio; Wake Lock in iOS PWA; in-browser TTS speed/quality for ja/fr on the user's phones; iOS storage eviction behaviour for the installed PWA.
