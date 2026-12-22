# ADR-0098 — Free chat ("Chat freely") with the story guide

- Status: Accepted (owner, 22 Dec 2026: "make free chat also possible"; "only suggest a line if I can't keep going, I don't want to
  make it too easy"; "it should not be too real"; "it should do its own sentences … so it should host it"; "as much as it can
  should be hosted on the web so it does not drain the smartphone memory except private data")
- Context: ADR-0093 (built-in partner), ADR-0062 (story guide), ADR-0066 (on-device AI), LANGUAGE_PACK_SPEC §3.20, UI_SPEC §3.8b,
  PROMPTS §3.4; golden rules 1, 3, 4, 6, 9, 10, 11

## Decision
1. **One entry, two engines.** "Chat freely" is the first card of the partner list. A model writes the replies when one is ready
   (a ready on-device model, ADR-0066, or the learner's own cloud key with consent already given, through the existing `AiAccess`
   chain `resolveLlm('conversation')`); otherwise, and **at every turn where the model is missing, too slow (9 s), offline, over its
   limit or fails the output checks**, the built-in small talk answers. It starts at once for everyone and keeps the chat's memory,
   so the takeover is seamless. The learner sees one short line with the engine and a tap for details; a real AI chat is an
   optional upgrade (one quiet row to Settings › AI), never the recommended default; the download of the on-device model is offered
   inside the chat in one quiet line that states its size, never as a blocker. (Owner's correction, 22 Dec: the hosted model writes its
   own sentences; an earlier "understander" seam, where a model only read the learner's line, was dropped.)
2. **Built-in small talk (`ChatEngine`).** Deterministic (`Rng`, no clock needed), no language literal. It follows what the learner
   writes: topics by the pack's word forms, likes / dislikes / plans / past, names and places (captured by pack regular expressions),
   questions to the guide (a fact sheet consistent with her story), "and you?", feelings, general *meanings* (good news, bad news,
   opinion, apology, "say it again"…) matched with the dialogue `IntentMatcher`, memory inside the chat ("You said you like…"),
   never the same line twice, a new topic when stuck, and an honest "I did not understand" (quoting a very short word). It never
   writes target text of its own: it only says prepared, complete lines; the only slots are a name, a place and one quoted word.
3. **Persona = the pack's story guide** (Carmen, Margaux, Haruko; ADR-0062), not a new person. The runner exposes `guideId`; the
   current avatar is the fallback until the painted portraits arrive.
4. **Model chat (`ChatModel`, prompt `free-chat@1`).** Depends only on the `LLM` port. It never corrects, grades or writes evidence;
   output is labelled "AI, may be wrong"; checks in `checkModelReply`; after two failures in a row it stops waiting for the model.
5. **No evidence.** No ReviewEvent, no FSRS, no mastery, no score; the chat lives in memory and is gone when the screen closes,
   unless the learner uses the existing save-word action.
6. **Hosted, not installed.** The chat data (`content/chat/chat.json`) and the screen are lazy chunks outside the install precache
   (loaded when the partner list opens, then cached); the install budgets do not rise. Clips of slot-free lines use the existing
   voices through `pnpm audio:render` (job list and `src/chat/assemble.ts`); until rendered a line is text (and browser voice).
7. **Runner interface.** `PartnerRunner` (`say`, `hear`, `help`, `end`, `ended`) is shared by `DialogueRunner`, `ChatEngine` and
   `ChatModel`, so a later spoken video call can drive any of them.
8. **Data and checks.** ES, FR and JA at A1–A2: 15 topics, 18 meanings, 280 lines each, glossed en/de/zh, marked "unreviewed".
   `check:packs` rules and the pack tests (`chat.test.ts`, `chat.prop.test.ts`, `chatModel.test.ts`) guard it.

## Consequences
- Honest limits of the built-in engine: it does not follow long or complex sentences, knows no grammar, finds topics by keywords,
  cannot answer open factual questions (it says so), and its memory is only the current chat.
- New constants live in `CHAT` (`packages/core/src/config/defaults.ts`); `ENGINE_PARAMS_VERSION` is unchanged (no scheduler default changed).
- `OnDeviceModel.sizeMb` (optional) lets an adapter state its download size.

## Addendum (22 Dec 2026, ADR-0102)
The built-in small talk now has conversation threads, hosted as small files of our own site (ADR-0102). Danger is recognised from word parts, not from whole phrases (ADR-0102 §6); a line asking for another subject (`cues.change`) ends any thread and opens a new topic.
