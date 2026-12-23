# ADR-0102 — Conversation threads for the built-in chat (a few thousand prepared lines per language, hosted)

- Status: Accepted (owner, 22 Dec 2026: "yes build the big built-in chat for all languages"; "it should do its own sentences as the
  data transfer is 100 GB per month so it should host it"; the UI and data must not stand out against Carmen)
- Context: ADR-0098 (free chat), ADR-0099 (own small model tried, not shipped), ADR-0097 (light on the phone: course content stays on
  the web), ADR-0046 (static files of our own site are not third-party calls), golden rules 1, 3, 4, 9, 11; LANGUAGE_PACK_SPEC §10 (authoring guide)

## Decision
1. **Threads.** The partner's prepared material grows from single replies to *threads*: small conversations of 3 to 6 exchanges inside
   a topic (a topic has 8 to 10 of them). A thread has an opener (the learner's statement that starts it, five or more example wordings),
   steps (the partner's line, the expected learner meanings with example wordings, a fitting reaction and the next step), an "anything
   else" path per step, a natural end or a link to a neighbouring thread, and optional facts that the partner remembers and picks up
   later ("recall"). A thread has a level (A1, A2, B1) and the chat serves only threads up to the learner's level. A thread with a
   `start` line can also be begun by the partner; the others only start when the learner opens them. Everything the AI wrote is
   marked `review: "unreviewed"` until a native reader signs it.
2. **Matching by rules only, in this order.** Care and danger (always first, ADR-0098 addendum below) → "are you real?" → the current
   step of the active thread → "and you?" (the step's own answer) → the openers of all other threads (a change of subject) → a question
   to the guide (fact sheet) → today's general handling. Inside a step: example wordings with the existing `IntentMatcher` (lemmas,
   missing accents, spoken short forms, kana/kanji, one-letter slips), yes/no resolved against the question just asked, a near match
   only with a clear margin. A line the step does not understand gets one neutral reply that never pretends to have understood
   (it may quote the learner's one word where the grammar allows) and the same question again; a second miss drops the thread and the
   general handling takes over. Deterministic (`Rng`), no browser API, no language literal; all words are pack data.
3. **Hosting and size.** Per language: one small index (`chat/<lang>/index.json`: thread ids, levels, titles, opener wordings) and
   topic files of at most 60 KB raw (`chat/<lang>/<name>.<hash10>.json`, the hash is in the name so a file never changes under its
   address). Both are fetched from the app's own site when a topic comes near (the learner's line names it, or the partner is about
   to open it) and held in memory only (at most six files); the service worker keeps the last few in one small runtime cache (index:
   network first with a 3 s timeout, files: cache first). Nothing is precached, nothing runs at start-up (the code is in the chat
   chunks), the install budget and the initial JS budget are untouched. Offline: the index and files already seen keep working; without
   them the built-in small talk of ADR-0098 answers as before (`StaticThreadSource` returns "none", never an error). The requests go
   to our own origin, outside the request log, like the clips (ADR-0097); no learner data is in them.
4. **Remembering.** Facts learned in a thread (`facts` on an expected meaning) are kept for the chat (memory only, like the likes) and a
   thread's `recall` line asks about them later, never in the turn a thread just ended and at most once.
5. **Validator and simulator.** `pnpm chat:check <lang>` (under a minute, five seconds for three languages today; its fast form runs in
   every normal test run, `packages/packs/<lang>/test/threadsData.test.ts`) checks: schema; no dead ends; every step reachable; every
   link target exists; 3 to 6 exchanges; glosses in all support languages; one question at most per line and where it belongs;
   length per level; no formula openings ("Interesting!"); no repeated openings; no duplicate or near-duplicate partner lines;
   register (`threadRules`: Carmen tú, Margaux tu, Haruko です/ます); no changing real-world facts (prices, opening times: `facts`
   regular expressions); sensitive wording only through care; and **every example learner line lands on its own meaning in its step,
   every opener on its own thread against all others** (the confusion list is printed with the closest wording and the confidence).
   `pnpm chat:try <lang> <file>` plays a file of learner lines (blank line = new conversation, `@level B1`, `@seed 4`) through the real engine
   and prints both sides with the thread and step.
6. **Danger from parts (ADR-0098 addendum, coordinator decision 22 Dec).** Danger is no longer a list of whole phrases. A pack lists small
   word groups (`parts`: no, want, live, die, hurt, vanish …) and `rules` (which parts must all be present within a window, in any
   order); harmless idioms are blanked first (`benign`), a line about a film or a book without a first-person word is a story. When in
   doubt between danger and anything else, the calm danger line is shown. Tests: 93/87/93 wordings and 44/42/41 harmless near misses
   (es/fr/ja), written before the change.
7. **Known limits.** The built-in thread chat does not follow long or complex sentences; a wording nobody wrote may land in the
   neutral "not sure I understood" (honest, never a wrong reaction by design); it cannot answer a question about the partner that has
   no line in the fact sheet. Hosted lines have no recorded audio yet (the device voice reads them).

8. **Round 2: an open question takes any plausible answer (coordinator test, 22 Dec).** A step has `takes` (kinds of answer) and the engine
   recognises the kinds from the pack's own word lists (`takes` in `chat.json`: words, neutral `taken` lines per kind, samples, frames); a
   plausible answer without a listed meaning gets a neutral `taken` line and the thread goes on (`then`). "And you?" in any form gets the
   step's `back` line and the question again; a thread opener has `when` (tense) and `reactNeg`; another thread is opened from inside a
   thread only by a new wish/plan/dislike, never by a plain continuing statement; a line with death, violence, illness or a negated wish
   never gets a cheerful reaction; a thing that "dies" (phone, battery) and everyday idioms ("muerto de cansancio", "mort de rire",
   "疲れて死にそう") are not care. The validator runs 30 generic answers per kind through every step.

9. **Safety layers and coherence (coordinator, 22 Dec).** (a) Danger: stems of suicide and self-harm in any form, parts for "not exist / not wake up / sleep
   forever", "no sense in going on", burden, worth nothing, "make it stop"; a story about somebody else that still carries these gets the
   soft line. (b) New layer `despair` (hopeless, cannot go on, empty, nobody would miss me, tired of everything, crying every day): a warm line
   that names help (talk to someone you trust today or call the emergency number of your country); after danger or despair the next two
   turns get only a caring `upset` line, no question about towns or food. (c) Last layer `fallback`: a first-person word and a strongly
   negative word that no rule understood get a neutral caring line. (d) `heavy` words (death, violence, illness) never get a cheerful
   reply, whatever the topic. Pack data: `danger.despair`, `danger.heavy`, `danger.fallback`, `care` entries `despair` and `upset`.
   (e) Threads: a step already answered by the learner's line is skipped; a short statement inside a thread is an answer, a new
   wish/plan/dislike or a longer past statement may open another thread; a yes/no with words of its own is not a plain yes/no; a negated
   opener ends without the positive question (`negNext` keeps a thread that is negative by nature); the next thread after an end opens
   with a bridge; neutral `taken` lines are short and natural, a step's own `taken` lines come first.

## Consequences
- New code: `packages/core/src/tutor/{threads,threadSchema,threadCheck,chatDanger}.ts`, `ChatEngine` thread turns, `apps/web/build/packThreads.ts`
  (build and dev server), `packages/providers/src/platform/web/StaticThreadSource.ts`, `tools/chat/chatTools.ts`, `tools/scripts/chat.mjs`.
- New pack data: `content/threads/*.json` (hosted, not bundled), `threadRules` and `danger` in `content/chat/chat.json`, new `cues.change`.
- One topic (food, 10 threads per language) is written as the model; the other topics are written file by file by following §10.
- The learner's level (A1/A2/B1) is read from the learner model by the chat screen; the engine default is A2.

## Addendum (22 Dec 2026): not knowing and not understanding
- "I don't know" is never read as "no", and a bare "no" never lands in a group of "I don't know" answers.
- "I don't know" does not end a thread: the partner gives their own answer to the question and the talk goes on.
- "I did not understand" / "say it again" (optional pack cue list `lost`) brings the same question back in other words, once; the next time the partner answers it and moves on.
