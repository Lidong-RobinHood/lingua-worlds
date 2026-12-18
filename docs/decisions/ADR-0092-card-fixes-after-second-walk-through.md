# ADR-0092 — Card fixes after the second walk-through

- Status: Accepted (owner, 18 Dec 2026: "use Fable verify to comb through the details … from the perspective of a newbie
  who is very lazy"; these are Fable's second-pass items 8, 9 (UI part), 10 (= leftover 12), 11, 13, 14, 15, 18 and
  leftover 14)
- Context: UI_SPEC §3.3, §3.16, §5; ALGORITHMS §9.1, §9.5b, §26.1; LANGUAGE_PACK_SPEC §3.17f; ADR-0059, ADR-0082,
  ADR-0084, ADR-0088, ADR-0090; golden rules 1, 6, 7, 11

## Decision
1. **Copy the line with pieces (items 8, 9, 14).** With word pieces the instruction says **"Build the line."** (a UI
   string; a theme's "type the line" prompt is not shown while pieces are used). The line to copy, the instruction and
   the built line are pinned together under the top bar (so what is built never slides under the line to copy), the
   pieces are part of the card (the bank grows and a used piece leaves no gap; no inner scroll), and only Check with the
   Type pill stays docked at the bottom. On a small phone (≤ 380 px wide or ≤ 700 px high) the card is compact (body-size
   line, 44 px pieces) so it fits without scrolling; pinning only matters for very long lines. After Check the built or typed line stays on the card, read-only — no empty field appears.
   The lesson's top bar is opaque and sits above every docked part of a card. Elsewhere (recall cards) a pieces bank
   that may scroll on a short screen is focusable (axe `scrollable-region-focusable`).
2. **Read a scene (item 10).** An opening scene shown as text (after Can't listen, or with sound off) is headed
   **Read a scene** with the book icon.
3. **Natural-speed moment as text (item 11).** The card leads with one short passage: the first passage when it is at
   most 40 tokens (the plan's own token measure), else its first sentences up to at least 20 tokens. The rest of the
   planned text, with the meaning, is under **More** on the same card. The plan, the §9.1 text minimum and the
   `FloorReport` (`naturalSource: 'text'`) are unchanged: the whole text is still delivered on the card, one tap away —
   a presentation choice, so the immersion-floor property is untouched.
4. **Label in name (item 13).** Every icon pill's accessible name starts with its visible word in en, de and zh (Type,
   Pieces, I don't know, Can't listen, Can't speak, Not sure): e.g. de "Teile" → "Teile statt Tippen", "Nicht hören" →
   "Nicht hören: für den Rest dieser Lektion lesen", en "Not sure" → "Not sure — check"; en/zh "Don't know" shows the
   whole "I don't know". A unit test checks every pair in every catalog; an e2e runs axe (with the
   `label-content-name-mismatch` rule on) on a German lesson card at 320 px.
5. **Find the pattern (item 18).** A pack task cue may mark its meaning as a grammar description (`find: true` in
   `cues.json`); the notice step then says **"Find: 〜い"** (the pattern, bracketed Latin notes dropped) instead of
   "Tap the words that mean 'i-adjective, describes a noun'". The Japanese pack marks eight such cues. Other cards show
   the meaning unquoted for these cues.
6. **No notation headlines (leftover 14).** A target-language grammar form written as notation (a standalone capital
   placeholder such as N1, A-, V, or a "+": "N1はN2です", "A-い + です") is flagged by `introOf` (`notation`). The
   new-item card then leads with the plain meaning in the app language (the pack cue, else the cleaned gloss); the
   notation and the full gloss are under More. Grammar names (`grammarFormLang`, FR/ES) and words are never flagged.
   Only the new-item card changes; the Trip, the Library and other users of `introOf` keep their names.
7. **Loading line (item 15).** While the first lesson is prepared the skeleton shows the little train and
   "Getting your train ready…" (no fake progress; the train only rocks, and stands still with reduced motion).

## Consequences
- Presentation only: no change to grading, events, FSRS, mastery, the plan or the immersion floor.
- No language literals in features: the rules use pack data (`find`), the plan's token measure and generic patterns
  (capital placeholders, sentence end marks).
- e2e: `card-fixes2.spec.ts` (320 px German echo + axe, Read a scene); the "not sure" button is named "Not sure — check";
  `beginner.spec.ts` presses Next after the echo and checks the built line stays; the 360 px accent-bar check boards at
  ES B2 (a beginner starts on the word on-ramp, which has no accent bar).
