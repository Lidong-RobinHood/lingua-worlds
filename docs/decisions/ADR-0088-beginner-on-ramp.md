# ADR-0088 — Beginner on-ramp: easy first lessons, always an easy way to answer, no scene twice a day, tips at the learner's level

- Status: Accepted (owner request via the Fable lazy-beginner walk-through, 18 Dec 2026, items 1, 2, 8, 20, 22)
- Amends: ALGORITHMS §6.3 (new §6.3b), §5 (context length on the on-ramp), §9.7 (theme per lesson), ADR-0047 addenda
  2/3 (one-word answers on the on-ramp), ADR-0053 (theme of the day), ADR-0058 (kiosk level), ADR-0077 (where the
  script course is offered). Keeps: golden rules 6 (honest mastery), 7 (immersion floor), 11 (no guilt UI); ADR-0086
  ("New to it" = seed 0).
- Parameters: `ONRAMP` (`ENGINE_PARAMS_VERSION` 20).

## Context
Fable walked through the app as a very lazy beginner who chose **New to it** (seed 0). Findings:
1. Lessons 2–3 in Japanese introduced お手数をおかけします, 前提, 収益, 品質管理 (difficulty 65). Cause: the JA seed has no
   lexemes below d 60, so the reading cell had no candidate in the wide band and the §6.3a nearest-content fallback
   took the nearest ones *above* θ — far above a beginner. Spanish gave 10–20-word sentences from lesson 1 (the first
   item was the alphabet unit with "¿El código del lote es con be o con uve? …").
2. + 8. A Japanese beginner had to type Japanese in lesson 1: one-word answers (です, は) never get pieces (ADR-0047
   addenda 2/3), recall cards had no "Don't know", and "Copy the line" needed a full kanji sentence typed. The kana
   course was offered only on the Journal, after the first lesson.
20. The same opener scene ("Lunes en la oficina") opened every lesson of the day with its question each time, even at
   the market: the theme of the day leads the opener in every lesson.
22. A beginner saw "Watch tip · B1–B2" on the Journal and "La casa de papel · B1" under the culture card.

## Decision
1. **On-ramp (ALGORITHMS §6.3b).** A learner is on the on-ramp while their seed is 0 (no self-rated level: "New to it",
   or "Not sure" before the level check), no placement probe ran, and fewer than `ONRAMP.units` (30) units were met
   (Library level practice is never on the on-ramp). There, new units do **not** come from the frontier sampler but in
   a deterministic on-ramp order (`onRampPick`): units not met, at or below the **top of the pack's first level band**
   (the second level's d0, e.g. ES/FR A2 = 35, JA N4 = 35; `ONRAMP.maxDifficulty` 35 when a pack has fewer levels), no
   slang or vulgar register, every installed prerequisite already met; units with a practice sentence of at most
   `ONRAMP.maxTokens` (8) tokens first, then by difficulty (lexeme difficulty follows frequency rank), curriculum order
   and id. Tokens are the pack segmenter's word tokens (JA: build-time tokens, FR: its splitter), words for spaced text
   without one, letters ÷ `charsPerToken` otherwise. The first `ONRAMP.scanUnits` (60) eligible units per plan get their
   sentence lengths looked up. A first production answer counts only sentences in the unit's own register (§5).
2. **Short sentences.** On the on-ramp the context rotation (§5) keeps only sentences of ≤ 8 tokens when the unit/facet
   has one (else the shortest), for reviews, new items and the guess-first pretest alike.
3. **Always an easy way to answer.** On the on-ramp every recall (and its guess-first card) offers word pieces, and a
   one-word answer is offered **whole** among whole-word near-miss distractors (never letter fragments; e.g. です among
   に / と). The grading is ADR-0047's unchanged: a pieces answer is the easier step (correct = Hard, weight 0.5, never
   mastery-eligible; the learner model reads it with the choice guess rate). Every recall card now has **Don't know**
   (it records a miss: an empty, unsure answer → Again, no misconception), like the guess-first card already had.
4. **Echo ("Copy the line").** The line can always be built from its own word pieces (`echoPieces`: no distractors,
   merged into at most `PIECES_MAX_NEEDED` runs, shuffled with a seed from the line); on the on-ramp the card starts
   with pieces. It stays the floor's learner output (`verified`, checked with the pack checker, no evidence), so the
   immersion floor is untouched — no Skip was added.
5. **Script course before the first lesson.** For "New to it" with a pack that has a script course (JA), the booking
   ticket shows a second button "Start with the script: ひらがな · カタカナ" under Board; it creates the profile and
   opens the course (`#/script/<lang>`). Board still starts the first lesson. The Journal offer (ADR-0077) stays.
   Chosen as the simplest faithful option: no change to the lesson engine, and the course stays optional.
6. **No scene twice a day.** The theme becomes per lesson: `lessonTheme` keeps the theme of the day while its scene was
   not shown today, else takes the next theme in pack order whose scene was not shown today — the visited place's
   themes first. The opener avoids every scene shown earlier today while another usable one exists, and the opener's
   question (ADR-0072 addendum) is asked only about a scene new today. The lesson runner records the scenes it opened
   with (`noteOpeners`, setting `openers:<lang>` for the local day); a ticket that only counts steps records nothing.
7. **Tips at the learner's level.** A media or article tip is shown only when its level range starts at most one level
   above the learner's (`tipFits`); the learner's level is the self-rated one, else 0 (a beginner), or the level the
   reading position already holds when higher (`learnerLevelOf`). The Journal kiosk filters before its daily pick (and
   shows nothing when nothing fits); the theme's media tip under the culture card is dropped when it does not fit.

## Consequences
- Real data (first 3 lessons of a "New to it" learner, `apps/web/src/app/beginnerOnRamp.test.ts`): ES forma, tanto,
  ES149 (cognates), ahí, casi; JA GF001 は…です, GF002 は, GF008 の, GF022 い-adjective + です, GF023 な-adjective + です; FR FF088 word
  order, FF044 et/ou/mais, FF009 numbers 0–20, FF010, FF011 — all ≤ d 15, sentences ≤ 8 tokens where the unit has one,
  pieces on every recall, three different opener scenes.
- After 30 units the frontier takes over as before. The JA seed still has no lexemes below d 60, so the §6.3a fallback
  will offer them later; that is a content gap (more N5 words), not an engine change.
- Honest mastery, the immersion floor and Spanish varieties are unchanged; the on-ramp only changes which units come
  first and which sentence carries them.

## Addendum — second walk-through (owner, 18 Dec 2026; `ENGINE_PARAMS_VERSION` 21)
Fable's second lazy-beginner pass (items 3, 6, 7, 20 and the content part of 9) found the on-ramp stopped at the
lesson items: listening cards and the opener still asked long or target-language questions with typed answers, the
first lessons had no hello / thank you, Japanese prompts had no furigana before the answer, the market opened with an
office scene, and the line to copy was a 15-word scene. Decisions:
1. **Greetings first.** A pack manifest declares `firstUnits` (`PackManifestLite`, not the curriculum schema): unit ids
   a true beginner meets first, in order; `onRampPick` puts the eligible ones first (ceiling, register and installed
   prerequisites still apply). ES: hola, gracias, sí, no, por favor, adiós, buenos días, de nada, perdón, then ES148
   (greetings and courtesy); FR: FF061 (greetings, thanks, farewells), then word order, subject pronouns, être/avoir,
   yes/no questions (FF090), ne … pas and oui / non / si (FF057); JA: GF001 (N は N です, with はじめまして among its
   sentences), か questions, じゃありません, ます, すみませんが. Content gap: JA has no こんにちは / ありがとう unit and FR no
   single-word bonjour / merci units; a dedicated greeting unit (with audio) is a content task.
2. **Winnable listening.** On the on-ramp every listening question is options in the app language (the opener's and the
   lesson's; no typed answer, no target-language question). The item is chosen, not drawn: one with a sentence of
   ≤ `ONRAMP.maxTokens` tokens and options of ≤ `ONRAMP.optionChars` (24) characters first, else the shortest options,
   else the shortest sentence; between "pick the meaning" and a scene question the easier one wins. "Pick the meaning"
   stays an honest perception task with near-miss distractors (weight 0.5, never mastery-eligible).
3. **The place's scene first, the shortest one.** The visited place's themes lead the scene rotation; in the first
   lesson (no place passed) the open trip places' themes do; on the on-ramp in order of scene length. Without a theme
   scene the opener takes the shortest scene.
4. **A short line to copy.** The echo copies the opener scene when it has ≤ 8 tokens, else the shortest sentence of ≤ 8
   tokens the lesson already showed, else the scene's first clause (`onRampLine`: a part between ; : or commas with at
   least `ONRAMP.clauseMinTokens` tokens). It stays the floor's verified output; the floor property test now also runs
   with the on-ramp.
5. **Furigana before the answer.** The pack's reading aids (§3.7, mode per ADR-0073: a beginner's default is "on every
   word") now also go over recall and guess-first prompts and the "Find it" words, not only feedback and floor lines.
   Never over the recall target (the gap or the marked word), and not tappable while a recall is open. Generic: the
   ruby comes from the pack's `readingAids`; ES and FR declare none, so nothing changes there.
Real data (`beginnerOnRamp.test.ts`): ES lesson 1 hola (opener: the panadería scene of Valencia's market; echo
"¡Hola! ¿Qué tal el viaje?"), 2 gracias, sí, 3 no, adiós; JA 1 GF001, 2 GF011, GF024, 3 GF021, GF002; FR 1 FF061
(au revoir), 2 FF088, FF001, 3 FF002, FF062; every listening question is options.
