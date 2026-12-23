# ADR-0075 — Update banner on the start screen and a one-time "What's new" card

- Status: Accepted (owner, 10 Dec 2026)
- Context: ARCHITECTURE §9 (service worker, `registerType: 'prompt'`, never reload mid-session), UI_SPEC §11 (calm copy)

## Context
Colleagues test the deployed app; after a deploy they did not notice that a new version was waiting (the notice was
only in Settings). The owner chose "a banner + what's new".

## Decision
1. When the service worker reports a waiting version, the start screen (Journal) shows a calm banner: "A new version
   is ready · Update". It is never shown in a lesson; the app never reloads by itself. Settings keeps its notice.
2. An open app checks for a new version hourly (own site only, only while visible and online); nothing third-party.
3. After an update, the start screen shows a short "What's new" card once (lines in plain words, every UI language),
   dismissed with "Got it". A first install shows none. Releases are listed in `features/home/whatsNew.ts`; their lines
   are UI strings `whatsNew.<id>.<n>`. Add a release with each deploy that changes something learners notice.
4. Stored: the profile setting `whatsNewSeen` (release id). No analytics.
