# Finished app: gaps, solutions, order (owner request 23 Dec 2026)

Sources: five read-only gap checks (content, teaching, speaking, feel, use by seven kinds of learners).
M = must before the owner returns (about 6 Jan 2027), S = should, L = later or needs the owner.

| # | Gap (measured) | Solution | Prio | State |
|---|---|---|---|---|
| 1 | Only 40 Japanese and 30 French words can be practised (Spanish 3,924) | Spanish word process for ja (about 6,000, to N2) and fr (ranks 1-4,000); released level by level | M | pipeline being prepared (ADR-0112) |
| 2 | Site 1.07 GB, almost all sound | new clips 24 kHz, about 28 kbps; 3 sentences for receptive words; test the host with the first level | M | in 1 |
| 3 | A new grammar point has no real explanation | "guides" capability, one file per topic cluster (ja 27, fr 23, es 12), en/de/zh | M | engine being built (ADR-0109), then writers |
| 4 | "Why?" never looks at what was typed | rule-based explainer, free, offline, silent when unsure | M | being built (ADR-0110) |
| 5 | Saved words and corrections never come back | user units with cards, "My words" | M | being built (ADR-0111) |
| 6 | Chat: one test decides "serious?" and "understood?"; about 1 in 3 harmless lines not understood | two separate decisions, guided questions, two ways on, quiet help line on every such card | M | being built (ADR-0105) |
| 7 | Everybody gets A2 talk | learner's level reaches the engine | M | in 6 |
| 8 | Safety tests used typed lines only | blind test also with recognised speech; unsure transcripts are confirmed before sending | M for release of free chat | open |
| 9 | iPhone home-screen app: "Speak" only leads to typing | say it in place, offer the 92 MB offline recogniser or a free key once | M | open |
| 10 | No hands-free turns, still face, no recap | listen after the character finishes, stop after a pause, tap to interrupt; states (listening, thinking, smile); recap | M | open |
| 11 | No talk at B2/N2 | opinion and discussion threads, dialogues B2/N2 | S | open (writers) |
| 12 | Success looks different on every screen; guide absent in lessons; thin progress line; no in-a-row moment | one reward component, guide head on the answer panel, 10 px bar, 3/5/10 in a row | M | after 3-5 are merged |
| 13 | Flat lesson end, silent city opening, still Journal, open chest, dull loading | staged moments | M | being built (ADR-0113) |
| 14 | Dark blocks between highlighted words; です split over two lines | highlight joins words; short endings stay whole | M | after 3-5 are merged |
| 15 | No writing practice in ja and fr; only 2 tasks in es | levelled tasks with model answers and checklist | M | open (writers) |
| 16 | Writing is only fill-the-gap | "change the form / say this sentence" and a verb trainer from pack tables | S | open |
| 17 | No kanji course | level-ordered kanji units with readings, words, recall; stroke order only after a licence check | S | open |
| 18 | "Where am I, what is left for the next level?" missing; no goal date | one card on Me, goal with pace | M | open |
| 19 | Exam practice lacks reading and listening | sections labelled unofficial | S | open |
| 20 | Few long texts and dialogues at upper levels | levelled texts with questions, listening list by level | S | open (writers) |
| 21 | zh missing: fr grammar and words, es grammar and 792 words | writers | M | open |
| 22 | Unnatural sentences found in the sample (ja 7, fr 4, es 3) | correct, re-render those clips | M | open |
| 23 | Quiz items reach only 22-28 points per language | more items | S | open |
| 24 | N1 vocabulary (ranks to 10,000), fr C1 grammar | parked in ROADMAP: owner decides | L | ask |
| 25 | Backup restore reset words known from the placement test | fixed 23 Dec, live with the next release | M | done |
| 26 | A learner who chose N2 gets N3 grammar as "New" | ask "passed or goal", lower levels count as probably known, quick checks find real gaps | M | being built (ADR-0114) |
| 27 | A beginner in Japanese starts with a long kanji sentence | script course first, shortest sentences first | M | being built (ADR-0114) |
| 28 | Verdict of a listening card hidden behind "Next" at 360x640; audio episode too wide in German | scroll the verdict into view; buttons wrap | M | card: after 3-5; audio: being built |
| 29 | Lesson times disagree; no welcome after a long break; next city too far away; dead ends; "Call" is a list | one time choice; comeback card; nearer milestone; one button onwards; honest name | S | being built (ADR-0114) |
| 30 | Two "find it" cards in a row; word choices guessable; no meaning after a right answer; furigana word card in English for Chinese learners; "How do I say" returns other sentence types | one find card, near-miss options, meaning line, zh meanings, better ranking | S | open |

Release order: (a) 4, 5, 12-14, 25 and the guides that exist; (b) first word level ja N5 / fr A1; (c) one level per release;
(d) speaking; (e) the should list as far as it is really finished; (f) final Fable round over everything.
Every release: all tests, build, e2e, Fable GO, deploy, verify.
