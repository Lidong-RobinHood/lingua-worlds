# ADR-0103 — A lighter start-up

- Status: Accepted (task of 22 Dec 2026: make room in the start-up budget for a call screen and new screens; no behaviour change)
- Context: UI_SPEC §10 (budgets), ARCHITECTURE §8.4, ADR-0055, ADR-0066, ADR-0093, ADR-0095, golden rule 14

## Decision
1. **The AI facade loads on first use.** `compose` hands the UI `lazyAiFacade` (`app/aiLazy.ts`): the provider lists, the call
   throttle and `vault.isUnlocked()` (false until the vault exists) are answered at once, every other member loads
   `app/aiCompose.ts` once (a failed load is retried). `vault.lock()` on page hide never loads anything. The interface
   (`AiFacade`) is unchanged.
2. **A separate entry for the cloud adapters.** `@lw/providers/cloud` exports the four cloud text adapters and the key vault; they
   left the `@lw/providers` barrel so nothing in start-up can import them by accident.
3. **Strings by screen group.** `state/tPart.ts` makes a hook per group: English ships with the group's chunk, the other UI
   languages load on top, any key the group does not hold is answered by the main catalog. Used for the AI screens
   (`useTAi`, `i18n/ai*.ts`) and the Reader, word sheet, dictation and word inbox (`useTReader`, `i18n/reader*.ts`). Keys
   the start-up screens read (Settings entry row, onboarding AI text, Practice entry, `listen.*`) stay in the main catalog.
4. **Not precached, cached on first use** (`lingua-worlds-ai`, CacheFirst): `aiCompose`, `aiRuntime`, `speechFacade`,
   `speechAdapters`, Settings → AI, the model list and its strings, `localllm`, and the on-device recogniser's `worker`.
   Offline, before one online use, a learner has none of: Settings → AI, the model list, cloud or on-device AI answers, the
   on-device speech route. Lessons, Journal, Trip, Practice, Library, Me and the writing/talk screens open as before.
   Known edge: the recogniser's worker is first requested at the first transcription; a model downloaded online and first
   used offline fails until the app has been online once with a transcription.
5. **A guard.** `pnpm check:initial` (CI after `check:bundle`) fails when markers of the adapters, vault, facade, AI and Reader
   strings or the model catalogue are in the start-up chunk, or when an on-first-use chunk is in the precache list.

## Result
Start-up JS 150.9 → 137.6 KB gz; precached install 2871.3 → 2711.3 KB. Limits unchanged and measured as before.

## Open
The word sheet inside a lesson shows English for its first frame for a German or Chinese learner until the Reader strings
arrive (local chunk, precached).
