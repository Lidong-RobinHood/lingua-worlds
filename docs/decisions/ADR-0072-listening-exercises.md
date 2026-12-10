# ADR-0072 — Listening exercises: "listen, then answer" opener and one listening item per lesson

- Status: Accepted (owner, 10 Dec 2026)
- Context: ALGORITHMS §3 (evidence), §9 (immersion floor), golden rule 6 (honest mastery: multiple choice only for
  perception tasks with near-miss distractors), LANGUAGE_PACK_SPEC §3.13a, ADR-0068 (one opener scene, numbered steps)

## Context
Owner test feedback: the listening screens did not say what to do, and the opener showed a second, unrelated scene
(fixed in ADR-0068). Asked how listening should work, the owner chose: "listen & pick the meaning", "listen & answer a
question", "a scene with clear steps"; several answer formats (options, a short typed answer, a question in the target
language); about one listening exercise per lesson; answers count as weak evidence. Then, for the opener: "listen, then
answer" (not passive read-along), and the audio buttons were unclear.

## Decision
1. **Opener = listen, then answer.** With sound on, when the pack has questions for the opener's scene in the app
   language, the opener plays the scene with the text hidden, asks one question (three options or a short typed
   answer), then reveals the scene text (tap-for-meaning, Meaning, the theme note and the optional Say it card).
   Steps on screen: 1 Press Listen · 2 Answer the question · 3 Read along. The answers unlock after the first play
   (or at once when the audio cannot play, with the text shown instead). Without question data, sound off or text
   first, the opener is unchanged (ADR-0068). The floor slots are unchanged: the opener is still the TL voice first.
2. **One listening item per lesson** of ≥ `LISTEN.minMinutes` (5) with sound on, placed after half the learning items:
   "pick the meaning" of a heard example sentence of a unit the learner has met (the right gloss + two near misses
   that each change one audible detail), else a question about another heard scene (options, typed, or question and
   options in the target language). When the opener already asked, the item tries "pick the meaning" first.
3. **Evidence.** "Pick the meaning" writes one `quiz`-kind event on the unit's R card (else W): Hard / Again at weight
   0.5, never mastery-eligible (the same rule as the ADR-0061 Practice quiz). This is a perception task with near-miss
   distractors, so the multiple choice is allowed by golden rule 6 and §3.13a; it is an engine offer like word
   pieces, not a curriculum task type. Scene questions write nothing (scenes are not units).
4. **Typed answers** are compared after the support-language normaliser; one slipped letter is accepted (ADR-0070).
5. **Audio buttons** say what they do: "Listen" (primary until played), "Playing…" while the clip runs (the icon pulses,
   off with reduced motion; announced politely to screen readers), then "Listen again"; the slow button reads
   "Slower" instead of a bare turtle icon.
6. **Data.** `content/listen/listen.json` per pack (capability `listen`), built by `pnpm content:listen <pack>` from
   AI-drafted files in `tools/content-pipeline/generated/<pack>/listen-*.json` with QC blockers (contexts, units and
   scenes resolve; two different near misses per item in every support language; questions well formed). Own
   content, AI-drafted, unreviewed. ES 351 items / 23 scenes, FR 340 / 27, JA 558 / 34.

## Consequences
- `ENGINE_PARAMS_VERSION` 14 (`LISTEN`).
- Lessons take about 25 s longer. Deep (30-min) sessions keep the opener question but do not add the separate item.
- Generic: no language branch; any pack that ships `listen.json` gets both exercises (ES is the proof).
