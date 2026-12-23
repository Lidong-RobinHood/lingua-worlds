# ADR-0093 — Built-in language engine (the app's own partner and coach)

- Status: Accepted (owner, 22 Dec 2026: "build your own engine for the languages so you don't need an external API and
  voices"; "own engine + optional model, but it should list the options of open models to download"; "the character
  looks not like a person, and only suggest a line if I can't keep going, I don't want to make it too easy")
- Context: LANGUAGE_PACK_SPEC §3.18 (`dialogues`), UI_SPEC §3.8a, ALGORITHMS §24 (dialogue waves, parked), golden rules
  1, 3, 4, 6, 9, 10, 11; ADR-0034, ADR-0047, ADR-0055

## Decision
1. **What it is.** A small, deterministic engine in `packages/core/src/tutor` that needs no network, no key and no
   model, and works offline. It never writes target-language text of its own: everything it says is a course sentence or
   an authored dialogue line (generator `claude-code`, review `unreviewed`). In the app it is called "partner" and
   "How do I say…?", never "AI". It is not a language model and does not claim to be; the optional downloadable open
   models (another work stream, Settings → AI) are separate and unaffected.
2. **Parts.** `IntentMatcher` (a free line → one of the intents of a dialogue turn: exact, accent-insensitive, small typo,
   keyword groups, or a fuzzy mix of bigram, token and edit similarity, with a margin rule so two close intents give
   "did you mean…?" instead of a guess); `DialogueRunner` (a node graph, one partner line at a time, ≥ 2 branches and a
   surprise per dialogue); `SentenceIndex` + PhraseFinder (gloss words → up to three real course sentences, built lazily
   in 8 ms slices from the pack's sentence table, resumable); `LineCoach` (tentative "did you mean…?" for a spelling or
   accent slip; never grades, never flags a word the course knows, so the other Spanish variety is never marked);
   `dialogueGraph` (build-time check: every node reachable, can finish, no cycles, 5–8 learner turns on the longest
   path, ≥ 2 branches, ≥ 1 surprise, glosses in every support language, ≥ 6 accepted forms per intent, every accepted
   form understood as its own intent and no sibling intent). The shared text helpers use only the pack's `text`
   capability (`normalise`, optional `segmentWords`, `lemmaCandidates`), so no language is named in core.
3. **Pack capability `dialogues`** (optional): `dialogues: { load(): Promise<PackDialogues> }`, data in
   `content/dialogue/dialogues.json`, Zod schema `@lw/core/tutor-schema` (a separate subpath so the app never loads Zod).
   The app imports `@lw/core/tutor` lazily; the screens, the engine and the strings are separate chunks.
4. **Staged help, nothing suggested at the start (owner, 22 Dec).** When a turn starts nothing is suggested: no reply, no
   list, no chips. Help comes only when the learner cannot go on, one step at a time, and never skips a step:
   (1) the partner says the line again (and a short "sorry?" line); (2) the first word or two of a possible reply;
   (3) only then a whole line. A step is reached by waiting ≈ 10 / 22 / 36 s without input, by replies the partner did not
   understand (one step each), or by the small "I'm stuck" button (one step up from what is shown, never straight to the
   whole line). The function is pure and takes the `Clock` (`HelpSteps.ts`; thresholds `HELP_STEPS` in
   `config/defaults.ts`) so the coming spoken call reuses it. A line said after step 3 is counted as *helped*, never as
   said on one's own. "Move on" appears only after step 3. The partner's text sits behind a "Show subtitles" switch while
   its sound plays (voice first); with no sound the text is shown; the meaning stays on a tap.
5. **No evidence, no mastery.** A talk writes no `ReviewEvent`, no card and no mastery; the end screen shows the goal,
   the count of lines said alone and with help, and at most three gentle notes. No score, no streak, no red.
6. **Voices.** Partner and model lines use the existing voices (Kokoro `ef_dora` es, `ff_siwis` fr; VOICEVOX
   `voicevox:2` ja) through `pnpm audio:render`, the same clip-hash format; no new voice, so no new ledger row.
   `tools/content-pipeline/src/dialogue/assemble.ts` attaches `audio` from the manifest. The Cancún dialogue is voiced
   with the pack's default Spanish voice (a Latin American voice per line is possible through the variety file; not done).
7. **Budgets unchanged.** The screens, engine and strings are fetched when the Talk list opens and kept in a runtime
   cache; they are not in the install precache (precache 2814/2850 KB, initial JS 146.6/150 KB). `dialogues-*.js` is
   pack content (runtime cache, not precached). `ENGINE_PARAMS_VERSION` stays 21: only new constants
   (`INTENT_MATCH`, `DIALOGUE`, `HELP_STEPS`, `PHRASE_FINDER`) were added; no existing default changed.
8. **Left out (parked, not built).** Dialogue waves and branching audio stories (ALGORITHMS §24) for the headset; a spoken
   call (the step function and runner are reusable); automatic scoring of speech; a per-line variety voice.

## Consequences
- A learner with no key, no model and no network can talk, ask "How do I say…?", and hear everything.
- Authoring cost: each dialogue needs ≥ 6 accepted forms per intent and passes the graph check in CI (per-pack
  `tutor.test.ts`, `check:packs`). Dialogues are `unreviewed` until a person approves them.
- Weakness (honest): the matcher knows the forms it was given and similar ones; a fully free sentence can fall outside
  and gets the "again" step, never a wrong judgement. Free conversation beyond the authored graphs needs the optional
  model.
