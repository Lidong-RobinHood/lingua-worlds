# ADR-0058: Library corner — timeless easy articles, curated media cards, articles from the learner's own AI

- Status: **Proposed** (built 7 Dec 2026 on the owner's request; the choices marked *Proposed default* below were made
  where the spec was silent and need the owner's yes).
- Concerns: LANGUAGE_PACK_SPEC §3.17e and §7 (new row); UI_SPEC §3.17b; PROMPTS §7a (`corner-article@1`);
  DATA_MODEL §3.2 (`cornerArticles`, lang DB v4) and §6 (backup format 3); ALGORITHMS §0 (`CORNER`,
  `PROMPT_TEMPERATURE.corner`, engine params 9); CONTENT_PIPELINE (`content:corner`); extends ADR-0053 (media corner).

## Context
The owner asked (7 Dec 2026) for a "corner" in the Library with real-life reading and watching: easy news in the
style of simple-language news sites, learner YouTube channels, films, series and anime. Their answers to the follow-up
questions:
- **News**: our own *timeless* easy articles (evergreen, nothing tied to a date), plus a "Fetch new articles" button
  that asks the learner's own AI provider (their own key) for 2–3 easy articles at their level on a topic they choose.
  Only on a tap; results stay on the device; without a key the button explains kindly how to set one up. Never any
  background or automatic fetching.
- **Media**: curated cards per language and level — title, type, level range, a short description and "why it helps"
  in the support language, 3–5 phrases of our own with glosses (never quotes) and an "Open" button that opens the link
  only when tapped (no prefetch, embeds or thumbnails). Extend ADR-0053's media corner rather than duplicate it.
- **Placement**: Library → Corner with tabs News · YouTube · Film & series · Anime (unfilled tabs hidden), and a
  `CornerKiosk` (one tip of the day) on the Night-train home: mounted on the Journal below the ticket and its start button as the "station kiosk" (owner decision 7 Dec 2026; UI_SPEC §3.2 item 5a), lazy-loaded so it adds nothing to the first download.

## Decision
1. **Pack capability `corner`** (optional, on demand): `{ sentenceSeparator, load(): Promise<PackCorner> }`, data in
   `content/corner/corner.json` with `content/corner/PROVENANCE.md`. Articles: id, level, evergreen topic, TL title,
   paragraphs of glossed sentences (with clips where rendered), 3–8 notes that occur in the text, 1–3 open questions
   with a possible answer, `provenance: 'ai-drafted'`, `factCheck`, `review`. Media cards: id, kind
   (youtube | film | series | anime), title (original, optional romanised / translated), creator, level range,
   description and "why" in every support language, 3–5 own phrases, one https url with its `linkKind`, the date it was
   checked, and an optional `tipId` pointing at the ADR-0053 media tip it extends.
   **Media links (owner decision 7 Dec 2026, replacing the Wikipedia default below):** a film, series or anime card links,
   in this order, to (1) the official trailer on the official YouTube channel of the studio, distributor or broadcaster,
   ideally in the target language; (2) the official page of the work (studio, distributor or broadcaster); (3) only when
   neither can be verified, the work's Wikipedia article in the target language. Never a shop, affiliate, piracy, fan
   upload or aggregator page. YouTube cards link to the official channel. `linkKind` (`trailer` | `official` |
   `wikipedia` | `channel`) records what the link opens; the button says so ("Watch the trailer" / "Official site" /
   "Read more" / "Open the channel"; plain "Open" for a card without it). The cross-checks require it to match the link
   (trailers and channels on youtube.com, every wikipedia.org link marked `wikipedia`, an official page neither), and
   `pnpm check:packs` requires it on every shipped card. Each card's source of confirmation is recorded in the pack's
   `content/corner/PROVENANCE.md`. Zod schema and cross-checks in core
   (`@lw/core/corner-schema`), run by each pack's `corner.test.ts` and summarised by `pnpm check:packs`.
2. **Reading and watching only.** Nothing in the corner writes evidence, ratings, cards or mastery (honest mastery,
   golden rule 6). Questions are open: the learner thinks or says an answer and may reveal a possible one; nothing is
   graded or stored, and there is no multiple choice.
3. **Copyright boundary** (golden rule 10, as ADR-0053): works are named and described in our own words; phrases are our
   own sentences on the card's theme; no dialogue, lyrics, subtitles, images, logos or thumbnails; quotes longer than
   6 words / 14 CJK characters and links inside any text are blockers. Articles are our own texts, not adaptations of
   publisher text.
4. **External links open only on a tap**, through a new platform port `ExternalLinks.open(url)` (providers:
   `WebExternalLinks`, `window.open(url, '_blank', 'noopener,noreferrer')`). It refuses anything but a plain https url
   (`externalUrlOk`: no userinfo, port or tracking/affiliate parameters). The app itself makes no request, so the open
   is not a request-log entry: the browser loads the page as if the learner had typed the address.
5. **"Fetch new articles"**: prompt `corner-article@1` (PROMPTS §7a) through the existing AI gate (enabled provider with
   the learner's key, consent sheet once per provider, unlock). It sends only the language name and variety rule, the
   level label the learner picked, the support language, the number of articles and the topic the learner typed
   (wrapped as learner text, ≤ 60 characters) or, without one, the pack's evergreen topic keys — no profile data, no
   history. The provider adapter writes the request-log entry. Output is validated with Zod and cleaned (sentences with
   links or over-long sentences are dropped, notes must occur in the text). Without a provider, the button shows a kind
   explanation with a link to AI settings and nothing is sent.
6. **Own articles are stored in the language DB** (`cornerArticles`, lang DB v4, DATA_MODEL §3.2), shown with "Written
   by your AI — check facts", included in the backup file (format 3) and deletable one by one.
7. **CornerKiosk** (`apps/web/src/features/library/corner/CornerKiosk.tsx`): props `lang`, optional `dayKey` (default:
   the Clock's local day key), optional `learnerLevel`, optional `className`; one article or media card a day
   (alternating, deterministic from the day key, ±1 level of the learner where possible) and one button into the
   corner. Not mounted in the journey home (the shell decides).

### Proposed defaults (spec silent; most privacy-preserving / conservative option chosen)
- ~~Film, series and anime cards link to the work's Wikipedia article in the target language~~ — **superseded 7 Dec
  2026 by the owner** ("too generic — use better, suitable pages if they exist"): see decision 1, media links. After the
  re-check of 7 Dec 2026, 4 of 13 such cards still link to Wikipedia because no official trailer or page could be
  verified by search (深夜食堂, *Dix pour cent*, *La casa de papel*, *Extr@* — en.wikipedia, no es article). YouTube
  cards link to the official channel (channel id url where verified, the handle url for one channel).
- **Links were verified by web search on 7 Dec 2026** (direct page fetches are blocked in the build environment); a card
  whose url could not be confirmed was left out (e.g. 孤独のグルメ, *El Ministerio del Tiempo*). The `checked` date is
  shown on every card.
- **Opening an external link is not logged** in the request log (it is a browser navigation, not an app request; see 4).
- **Own articles are capped at 30 per language** (`CORNER.keepMax`); the oldest beyond that are dropped after a fetch.
- **Deleting an own article deletes it from the device only**; restoring an older backup file can bring it back
  (the backup is the learner's own file; merge is last-writer-wins by `ts`).
- **Comprehension questions are never graded or stored** (no "answer" field is kept, no evidence).
- **Text from the learner's AI has no build-time tokens**: in a pack that taps by build-time tokens (ja), AI articles are
  shown without tap words and reading aids, and the screen says so. Packs with a runtime segmenter (fr, es) keep tap
  words and glossary lookups.
- **German name of the corner: "Ecke"** (zh: 角落); easy to change.
- **The fetch level** defaults to the learner's self-rated level when it is a pack level, else the pack's first level;
  the learner can pick another before fetching.

## Consequences
- Generic: every text, level and link is pack data; the UI and core name no language (golden rule 1). The ES pack
  carries a full corner, so the capability is proven with ES data (golden rule 2).
- No automatic outbound call: the pack data ships with the build; links open only on a tap; the AI call happens only on
  a tap with an enabled, consented provider (golden rule 9).
- New lang DB version (4) and backup format (3); older backup files restore unchanged.
- Content is "AI-drafted, unreviewed" and facts "not re-checked" until the owner or a reviewer checks them.
