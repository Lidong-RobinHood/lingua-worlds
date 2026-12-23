# ADR-0059: One app language, and session tasks a beginner understands at a glance

- Status: **Accepted by the owner on 7 Dec 2026** (decisions 1–2 and the help-ladder refinement were the owner's; the
  implementation details below were drafted with them and are open for review).
- Concerns: DATA_MODEL §2 (`profiles`); UI_SPEC §3.1 (onboarding), §3.3 (recall card), §3.9 (settings);
  ALGORITHMS §3.3, §8.1, §26.1, §26.6; LANGUAGE_PACK_SPEC §3.13a; ADR-0047 (word pieces), ADR-0051/0052 (tokens).

## Context
Owner feedback, 7 Dec 2026 (studies Japanese at N2; UI in English, glosses in German): the "Fill the gap" card (it was
the guess-first pretest) did not say what to type; the notice card's instruction was a German meta label in an English
UI ("Tap the part that shows: ausgerechnet X (Pech/Vertrauen)") above a Japanese sentence split into single-character
tap targets. "The explanation of the task is not understandable with languages mixed — restructure and rephrase so it
is simplified and understandable."

Two settings chose the non-target language: `profile.uiLang` (UI chrome, catalogs) and `profile.supportLangs` (an
ordered list used for glosses, hints, hooks, culture notes, cue rotation), chosen in two onboarding steps ("App
language" and "Explanations in"). Most screens then mixed them.

## Decision 1 — ONE help language ("App language")
1. `profile.uiLang` is the **single source of truth** for everything that is not the target language: UI chrome, task
   instructions, translations and glosses, hints, grammar explanations, memory hooks, culture notes and word-sheet
   meanings. Core helper `helpLangs(profile)` (`core/profile/appLanguage.ts`) returns `[uiLang]`; every screen passes it
   where it used to pass `profile.supportLangs`. Data that has no text in the app language keeps the old fallback
   (first available text) — that is a content gap, not a second setting.
2. **Default** = the device's first language that has a UI catalog (en / de / zh), else English
   (`pickAppLanguage`).
3. **Settings** shows "App language" once, with one line saying what it covers. **Onboarding** asks it once (the
   former "Explanations in" step is removed).
4. **Migration** (core DB v2, also applied to profiles in an imported older backup): the former first gloss language
   becomes the app language (owner: "the current gloss language becomes the app language"), and `supportLangs` is
   dropped. The device preference that pre-loads the catalog follows the profile.
5. **Word sheet:** the licensed dictionary (JMdict) is English-only. The pack's own gloss in the app language is
   preferred when it exists (unchanged); when only dictionary senses in another language exist they are shown with a
   small label "Dictionary meanings in English" (in the app language).
6. **ALGORITHMS §26.6** cue-language rotation no longer rotates in the app (one language); cue modes still rotate.

## Decision 2 — "Fill the gap" is a help ladder (owner refinement, replaces "always show the pattern")
"Put it in blank, and if you can't, you can put in the pattern / tiles to choose."
1. **Blank first.** The sentence with the gap, its meaning in the app language, an input. The learner types from
   memory: a normal typed recall (full credit as before).
2. **"Show the pattern"** (secondary button): reveals "Use the pattern: 〜に限って — 'just when (of all times)'"
   (pattern from the pack, meaning in the app language). It **counts as a hint**: `hintsUsed` > 0, so by
   ALGORITHMS §3.3 (`weak = … || g.hintsUsed > 0`) a correct answer is **Hard, weight 1.0, never mastery-eligible**,
   and by §8.2 `isTransfer` never a transfer. This follows the spec as written; no mastery rule changed.
3. **"Choose from pieces"** (secondary button, offered where the pack can make real word pieces): the ADR-0047 easier
   step — correct = **Hard at `EVIDENCE_WEIGHT.pieces` (0.5), never mastery-eligible** (§3.3, §8.1 rule 1).
   Change to ADR-0047 §2: the answer no longer *starts* as pieces; pieces are one tap away instead (the owner's
   "blank first"). The settings switch "Offer word pieces" still controls whether the step exists.
4. **Japanese pieces from the pack's build-time tokens.** Japanese has no runtime word splitter, so pieces were never
   offered. The pack already declares `tokens` (ADR-0051/0052: fugashi + UniDic surfaces for every lesson line).
   `tokenRunSegmenter(tokens)` (core) segments an answer into whole tokens when a run of one line's tokens spells it
   exactly; otherwise the answer stays typed (never letter fragments, ADR-0047 addenda 2/3). Generic: any pack that
   declares `tokens` and no `segmentWords` gets it; no language literals.
5. **"I don't know"** stays available at every rung of the guess-first card and the re-ask (as before).
6. The same ladder serves the guess-first pretest (event `pretest`, weight 0.3, FSRS untouched — unchanged).

## Decision 3 — plain task copy in the app language only
1. Each card: a short title that says what to do, one line of plain instruction, the target-language content, then the
   action. No internal jargon.
2. Confidence stays (ALGORITHMS §3.1, binding): the primary button is **"Check"** (= sure), the secondary is
   **"Check — I'm not sure"** (= unsure). The keyboard tip (Enter / Shift+Enter) shows only on devices with a fine
   pointer and hover (a physical keyboard is likely); the over-confidence tip of §3.4 is unchanged.
3. **Notice step (§26.1 step 3):** tap targets are whole words or tokens: spaces, the pack's `segmentWords`, or the
   pack's build-time `tokens` (ja), never single characters for multi-character tokens. The instruction names the
   meaning in plain words: "Tap the words that mean 'just when (unluckily)'". Plain meanings come from a new pack file
   `content/seed/cues.json` (per grammar unit: a short pattern and a plain meaning in en / de / zh; AI-drafted,
   unreviewed), with the unit gloss (placeholders and bracket notes removed) as a fallback.
4. "AI-drafted, unreviewed" on session cards → small, muted "Written by AI · not yet checked".

## Consequences
- Mastery rules are unchanged; the cued and pieces answers are honest easier steps (rule 6).
- Owners of an English UI with German glosses see a German UI after the update (intended).
- fr / es grammar glosses have no zh text in the curriculum; the new cues file covers zh for the session lines only.

**Addendum (owner, 10 Dec 2026, ADR-0069):** in step 1 the sentence meaning is no longer shown up front: it sits behind "Show the meaning", and the first look counts as a hint like the pattern tip.
