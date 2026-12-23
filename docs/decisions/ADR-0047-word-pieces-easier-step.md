# ADR-0047: Word pieces as an easier step (amends golden rule 6 "no tiles or word banks")

- Status: **Accepted** — chosen by the owner on 3 Dec 2026 ("Pieces as easier step") when asked how building answers from pieces should work.
- Amends: CLAUDE.md golden rule 6; ALGORITHMS §3 (evaluation), §8.1 rule 1; LANGUAGE_PACK_SPEC §3.13a; ADR-0028 ("no tiles anywhere"); UI_SPEC §3.3 (answer area); DATA_MODEL `ReviewEvent.taskFormat`.

## Context
The owner wants learning to feel less hard: "whenever I learn it, I can write it, or I can put in the pieces". The spec forbade tiles and word banks so that "mastered" always means the learner produced the answer unaided. The owner chose to allow pieces as an **easier step** while keeping mastery honest.

## Decision
1. **New answer format `pieces`** (`TaskFormat`): the learner builds the answer by tapping pieces into order. The pieces are the answer's own tokens (pack tokeniser) plus 2–3 distractor pieces taken from other answers of the same pack (near-miss first: same unit kind or same cluster). A one-token answer is split into grapheme-cluster chunks instead (pack-generic `Intl.Segmenter`-free splitter in core; packs may override with an optional `pieces` capability). Piece order is shuffled with the injected `Rng`.
2. **When pieces are offered (screen only, never in audio or car):** the first typed attempt of a **new** item, the re-ask after a miss in the same session, and review items with stability < `PIECES_MAX_STABILITY_DAYS` (2 d). The learner can always tap **Type instead**; typing is the default for every other item. A profile setting "Offer word pieces" (on by default) turns them off.
3. **Evidence (honest mastery kept):** a correct pieces answer is rating 2 (Hard) with weight `EVIDENCE_WEIGHT.pieces` = 0.5 and is **never mastery-eligible**. A wrong pieces answer is rating 1 (Again), weight 1.0; sure-but-wrong is still a misconception (§26.4). Mastery still needs 2 eligible **typed or spoken** recalls ≥ 7 days apart + 1 transfer.
4. Pieces do not replace perception MC rules, mock-exam rules or probes/challenges (those stay typed/spoken).
5. Defaults change → `ENGINE_PARAMS_VERSION` 3; ALGORITHMS §0 lists the two new values.

## Consequences
- Early practice is easier and faster; mastery numbers stay comparable with earlier data.
- `ReviewEvent.taskFormat` gains `'pieces'`; no index change, so no Dexie version bump (old events stay valid).
- ES proof: pieces must work for ES (accents are pieces, not typed) — covered by the ES fixture tests.

## Addendum (implementation, 3 Dec 2026)
- **Comfort cap:** an answer that would need more than `PIECES_MAX_NEEDED` (8) pieces stays typed, so the learner never faces a wall of pieces.
- **Level estimate:** a correct pieces answer updates θ with the multiple-choice guess rate (a pieces answer is partly recognition), so easy pieces answers do not push new items too hard.
- **Not offered** on audits, clean runs and pretests (they measure unaided recall). Meaning-recall answers get support-language pieces so new words can use the easier step too.

- **Cuts inside a word:** a one-word answer with hyphens or apostrophes is cut there first ("Envoie-le-moi" → Envoie / -le / -moi, "l'homme" → l' / homme), so pieces are meaningful parts, never fragments like "-mo" (found in the learner review).

## Addendum 2 (learner check, 4 Dec 2026): no letter fragments for one short word
- **Found:** an English meaning-recall answer such as "matcha" was offered as "ha · it · tc · m" — letter chunks of one short word plus chunks of other words. That is a spelling puzzle, not an easier way to recall a word.
- **Rule (every language, target or support):** a single-word answer of up to `PIECES_WHOLE_WORD_MAX` (8) graphemes is offered pieces only when they are real word pieces: the pack's tokeniser gives two or more (Japanese に / 限って), or the word is cut at hyphens or apostrophes (l' / homme, dis / -moi). Otherwise no pieces are offered and the answer is typed (`piecesMeaningful` in `core/session/Pieces.ts`, checked in the runner before pieces are attached, for new items, reviews and re-asks alike).
- **Not chosen:** whole-word options with distractor words. That would be multiple choice for a recall item, which this ADR and golden rule 6 do not allow.
- **Unchanged:** longer single words keep their chunks (decision 1), answers of several words keep word pieces, evidence rules stay as they are. Decision 1's sentence "a one-token answer is split into grapheme-cluster chunks instead" now applies only above 8 graphemes.
- **Consequence:** fewer items offer the easier step — most single-word vocabulary answers are typed again. `ENGINE_PARAMS_VERSION` 6; ALGORITHMS §0 and §8.1 updated.

## Addendum 3 (learner check, 7 Dec 2026): no letter fragments at any length
- **Found (owner feedback: "letter fragments look broken"):** single words above 8 graphemes were still cut into letters — French "passaient" → `pa ss ai en t`, an English meaning "sometimes" → `s me e p ti so me a` — and distractors were letter chunks or punctuation fragments of other answers (`«u`, `co`, `hai`, `po`) or words from grammar descriptions (`tilde`).
- **Rule (every language, target or support):** a single word (no spaces, hyphens or apostrophes) is never cut into letter fragments, whatever its length. It is offered pieces only when the pack splits it (its word segmenter gives two or more tokens) or a hyphen/apostrophe cut does (l' / homme, dis / -moi); otherwise it stays typed. Answers of several words are cut at word boundaries only. `PIECES_WHOLE_WORD_MAX` and `PIECES_CHUNK` are removed; `PIECES_MAX_PARTS` (6) caps hyphen/apostrophe parts. Decision 1's "grapheme-cluster chunks" no longer applies.
- **Distractors:** whole words, pack tokens or hyphen/apostrophe parts of other answers of the same pack, with edge punctuation removed (no `«u`, no `…`); a piece without a letter or digit is never offered. Meaning-recall distractors come only from glosses of units of the same kind (a grammar unit's gloss describes the point and is no translation).
- **Consequence:** packs without a word segmenter (Japanese today) offer pieces only for answers with spaces, hyphens or apostrophes, so Japanese answers are typed for now. Open: the Japanese pack's build-time tokens of each context (ADR-0051) could give the split for cloze answers — a follow-up if the owner wants pieces back in Japanese. `ENGINE_PARAMS_VERSION` 8; ALGORITHMS §0 and §8.1, LANGUAGE_PACK_SPEC §3.13a updated.


## Addendum 4 (owner, 16 Dec 2026): pieces first until learned
- **Found (owner):** typing every answer is too much, especially in Japanese (IME); the owner asked for pieces first with the keyboard as an add-on.
- **Owner decision (of three options):** pieces first until an item is well learned, not always, and pieces still never count as mastery (golden rule 6 unchanged).
- **Rule:** when pieces are offered (§2), the card now starts with the pieces; "Type it instead" switches to the keyboard and "Choose from pieces" switches back. Reviews are offered pieces below `PIECES_MAX_STABILITY_DAYS` = 21 days of stability (was 2; `ENGINE_PARAMS_VERSION` 17). From 21 days on, a review starts typed (pieces not offered), so the recalls that can count for mastery stay typed recalls.
- **Unchanged:** the setting "Offer word pieces" turns pieces off (all typed); answers needing more than `PIECES_MAX_NEEDED` pieces and unsplittable single words stay typed; a correct build is Hard at weight 0.5, never mastery-eligible; screen only.
