# ADR-0101 — Practice and Library in the poster look

- Status: Accepted (owner, 22 Dec 2026: "yes build the four screens as shown in the preview"; "the whole UI should be the same
  style like Carmen, though with all the languages keep that in mind so it does not stand out")
- Context: UI_SPEC §3.19, §3.19a, §3.17a; ADR-0048, ADR-0064, ADR-0087, ADR-0093, ADR-0096; golden rules 1, 6, 9, 11; the screens brief
  (22 Dec 2026) and the preview `approved-four.png` (Practice and Library; Trip and Me are built elsewhere)

## Decision
1. **One shared look.** `ui/worlds/poster.css` holds the classes `poster-page`, `poster-card`, `poster-row`, `poster-meter`,
   `poster-gold`, `poster-quiet`: 2 px ink-toned outlines (`--poster-ink`, mixed from the text and background tokens), flat planes,
   one faint paper grain (an inline SVG data URI on `body`, about 5 % alpha, not on any text surface), the one gold button
   (`--c-cta`). Tokens only, so every world, language, day and night restyles it. No image file, no dependency.
2. **Practice opens on the first Revise card.** The tab is the Revise deck of ADR-0096, drawn inside the tab: the same round
   (`DrillService.reviseRound`), the same recall card, answers through `SeedRunner.submit`, never mastery-eligible, word pieces
   under the ADR-0047 rule, a miss comes back once, recordings and reading aids on the turned card. `Revise` got an `embedded`
   mode (no full-screen frame, no close button, no "Stop here", no autofocus of the answer field so the phone keyboard does not
   open by itself); `RecallCard` got `noAutoFocus`. Building a round reads data and writes nothing; evidence starts with the first
   answer. The full-screen route `#/revise/:lang` stays as a link target. A new learner, or one whose memory is holding, sees one
   friendly line and one gold button to the next lesson. A small drag tilts the card (CSS 3D, off with reduced motion), the next card
   comes up from the stack.
3. **Under the deck:** two buttons, "Call <guide name>" (the name is `journey.guide.name` of the pack; the generic "Call your guide"
   until it loads or when the pack has none) and "Listen" (the existing episode player). "Call" opens the built-in partner's talk
   list until the call screen exists; the target is the single constant `CALL_ROUTE` in `PracticeHub.tsx`. Then one row **More** that
   unfolds every other way to practise, in four groups (nothing was removed):

   | Old tile (Practice) | Now |
   |---|---|
   | Revise slab | the deck itself |
   | Episode | button "Listen" |
   | Story, Read & listen, Save words, Calendar | More › Read and listen (+ Culture shelf, from Home) |
   | Write & talk | More › Speak and write (+ Talks = the partner list, How do I say) |
   | Mistakes, By level, Quiz, Exam | More › Look again |
   | Script drills (Library link / Journal offer only) | More › Look again, for packs with a script course, also after "I can already read them" |
   | Quests | More › Play |
   | Conversation partner list | button "Call <guide>", More › Talks |
4. **Library is a shelf.** One book per word topic of the pack (the library's `domain`), easiest topics first, each filled as far as
   its words are learned ("learned" = the Library's own states learning, mastered, needs refresh; "mastered" keeps its definition and
   is explained behind ⓘ); a second shelf, one book per grammar level, with the short plain meaning as the title instead of syllabus
   notation. The shelf scrolls sideways inside itself (books 46 px wide, the page never scrolls sideways). The tapped book comes
   forward; below it the name, "5 of 9 learned", its items as chips (learned solid, the rest dashed, 24 at a time then "More").
   A tapped word is said with a real recording: single-word clips do not exist yet, so the first practice sentence of the unit plays,
   the word is marked in it (`targetSpan`, else the lemma as written), with its meaning and one link to the existing page. Only the
   chips of one book are in the page (no node per word); the large sentence data is read only when a word is tapped.
5. **One search** over words and grammar (core `Shelf.ts`: index built once on the first search, a few ms for 4,000 words): the
   target-language form as stored and as displayed, the reading, the reading in romaji where the pack has a romaniser (long vowels as
   typed: "ou" and "oo" for "ō"), and every gloss in every language the pack carries; every word of the query must match; prefix hits on
   the form first, words before grammar.
6. **Everything else the old Library offered** stays one row away: "Read something" (the corner; with the number of corner texts at the
   learner's level or the easiest level), "Levels, quiz and tests" (the old list `#/library/:lang?view=list`, with levels, level actions,
   Grammar | Vocabulary | Can-do, search), Can-do list, Mistakes (Practise these), the writing-system guide for packs that have one.
   A URL with `tab`, `level`, `q`, `group` or `view` opens the old list, so every existing link and Back keep working.
7. **Topic names in the app language.** `PackLibrary.domainGloss` (optional) maps each topic label to its de/zh names; each pack ships
   `content/library/domains.json` (own wording, no third-party data). A topic without a name in the app language shows the pack's
   label (in the notes language, with its `lang`).
8. **Fixes taken from the reviews (22 Dec 2026).** (a) "Test this level" asked an A1 learner a news sentence about the economy:
   the level test now avoids sentences that feature a unit above the tested band (`contextsAboveBand`; if fewer than five items
   remain, the rest are asked as before instead of ending in an empty test). (b) "I don't know" in level and mistake rounds and the
   run-together prompt and gloss in the write list were already fixed by ADR-0096 item 8; the Practice review's remaining open
   items are listed under Consequences. (c) The Library's mid-word break of a Japanese reading, the search limited to the open tab and
   the ▶ that played another thing than its label are gone with the shelf (the reading sits in a no-wrap span inside the chip, the
   search covers words and grammar, the play button says Listen and plays the sentence it shows). The old list keeps its own rows.
9. **Strings** en/de/zh in `i18n/shelf*.ts`, loaded with the tab (`loadShelfCatalog`, not in the start-up catalog).

10. **Review against the preview (owner, 22 Dec 2026).** Library: the shelf is 216 px high with books 150 to 190 px tall (by size) and
    52 px wide, names vertical at 15 px bold and never cut (an e2e measures every spine in en and de at 320 px); the open book steps
    forward; name, "1 of 40 learned" and ⓘ sit on one line; the Words | Grammar switch shares a row with Search; at 360 × 740 at least
    three rows of chips show above the tab bar. Topic names are one short beginner title per topic in en, de and zh (at most 12
    characters in en and de, 6 in zh; test), in the pack's `domains.json` with a `rank` that sets the shelf order: books with words
    the learner already met first, then everyday topics a traveller needs, grammar-like word groups last (so the first visit never
    opens "Little words"). Grammar chips show the form itself (`grammarChip`: placeholders N1, V-te, X become 〜 or …, "~" becomes 〜;
    where the curriculum's form is an English description the part that occurs in the point's own example sentence is shown); the
    plain meaning and the example sentence appear on tap; a test over all three libraries forbids N1/N2/V/Adj notation in a chip.
    Practice: the title and the five dots share one line (`Screen` got an optional `aside` slot; the deck portals its dots into it);
    the deck is tighter so the whole first card, "I don't know" included, fits 320 px (checked for the 8-piece card at 320 × 640);
    "Listen" opens the player on the learner's own audio place and episode length (setting `home`), the player's defaults when
    there is none. Reading aids on the Japanese marked-meaning card are not missing: ADR-0073 turns furigana off from N3 up and the
    pack's learners are N2, so the card shows none until the learner picks "always" (verified: six ruby words appear then).

## Consequences
- New lazy code only in the Practice and Library chunks, no new dependency, no network call, no new stored data.
- Choices made where the spec was silent (owner may overrule): Practice's title is "Revise" (as in the preview), the dots sit under
  it; the answer area keeps the lesson card's "Not sure | Check" row with "I don't know" beneath, instead of the preview's two
  side-by-side buttons (confidence stays, ALGORITHMS §3.1); "Listen" still opens a 10-minute walking episode (the hard-coded
  setting of the old tile; a length choice is open); "Read something" counts corner articles at the learner's level or the
  easiest level present; a learner with no sentence for a word (words only for reading) sees its meaning and the link to the page.
- Still open from the Practice review: drill rounds have no word pieces (B5, a spec question), accent chips below 44 px (B9), Exam
  and Quiz still open to an empty-state page when nothing is met (B7, they are only rows in More now).
