# ADR-0077 — An optional script course (kana) before the first lessons, and as a guide in the Library

- Status: Accepted (owner, 10 Dec 2026)
- Context: LANGUAGE_PACK_SPEC §3 (pack capabilities), ALGORITHMS §0 (`SCRIPT_COURSE`), golden rule 6 (honest mastery)

## Context
Learner feedback: Japanese N5 should start with hiragana and katakana practice with a guide and mnemonics. The owner
chose "a short kana course first, optional for anyone who already reads kana, always available later as a guide".

## Decision
1. New optional pack capability `scriptCourse: { offerBelow; load(): Promise<ScriptCourse> }`: scripts, and groups of
   characters (chart rows), each character with its sound (plus accepted spellings), a memory picture in words in every
   app language and an example word. Core: `groupPractice` (per character one "pick it" and one "type its sound"
   question, four options from the same script, shuffled with the injected `Rng`), `soundMatches`, `groupPassed`
   (`SCRIPT_COURSE.passShare` = 0.8).
2. Screen `#/script/<lang>[/<group>]`: overview by script with "practised" marks; a group shows its cards (glyph, sound,
   ▶ when the device has a voice, picture, word), then practice (with a voice: hear it → pick it; without: read the
   sound → pick it; and see it → type it), then "n of m right" with "next group" when passed. Calm copy, no red.
3. The start screen offers the course while the reading position is below `offerBelow` (JA: 35) or unknown, the course
   is not finished and the learner has not chosen "I can already read them". The Library has a permanent link.
4. Progress is a setting `scriptCourse:<lang>` (`done` group ids, `dismissed`). The practice is **not** evidence: no
   review events, no FSRS, no mastery — it is a warm-up, like the alphabet chart.
5. Content: own, AI-drafted (`generated/ja/kana.json` → `pnpm content:script-course ja` with QC). JA: 24 groups, 152
   characters (basic hiragana and katakana, dakuten/handakuten, yōon). Mnemonics are words, no images.

## Consequences
- Generic: any pack with a non-Latin script can add a course; ES/FR have none and show nothing (e2e checks it).
- Mnemonics are unreviewed; the weak ones and を/ヲ examples are listed for the owner.
