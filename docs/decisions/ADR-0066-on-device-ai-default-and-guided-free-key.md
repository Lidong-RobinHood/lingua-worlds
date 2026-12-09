# ADR-0066: On-device AI on by default where available; an optional guided free cloud key

- Status: **Accepted** (owner request 9 Dec 2026: "enable AI automatically and disable if the user does not want, from the free tiers"; owner chose **"Both"**: on-device AI by default + a guided free cloud key). Open owner checks listed at the end.
- Concerns: PROMPTS §0.1–§0.2, PRIVACY_AND_LICENSES §1 (P2, P7), §3.1, §3.3, §4, ARCHITECTURE §3.3, §7, UI_SPEC §3.1, §3.16, §10, DATA_MODEL §3.1 (`settings`), ADR-0031 (default chain), ADR-0035 (shared origin, encrypted keys), ADR-0055 (on-device speech, same pattern).

## Context
Until now every AI feature (writing coach, conversation, Library corner articles) was off until the learner added a cloud key, set a passphrase, switched a provider on and confirmed a consent sheet. Most learners never get there. Some browsers now ship a small language model that runs on the device (Chrome's built-in Prompt API with Gemini Nano: `LanguageModel.availability()` / `create()` / `session.prompt()`); Safari/iOS and Firefox have none.

## Decision
1. **On-device AI, on by default where the browser has it.** New LLM adapter `OnDeviceLLM` + `BrowserOnDeviceModel` (`@lw/providers/ondevice`, a lazy chunk), provider id `on-device-llm`, `privacy: 'local'`, `needsKey: false`, `endpoints: []`.
   - **Feature-detected, never assumed:** the current `LanguageModel` global, or the older `ai.languageModel.capabilities()` shape; anything else (Safari/iOS, Firefox, older Chrome, policy-disabled) is `unavailable`. States: `unavailable` / `downloadable` / `downloading` / `available`.
   - **No silent download.** Status checks never create a session. A feature call on a model that is not `available` fails with `offline/not-ready` instead of starting the browser's download. The download starts only on the learner's tap: "Get on-device AI" in Settings → AI, in the onboarding AI step, or in a small sheet that appears when the learner presses an AI button and only the on-device model could do it ("Get on-device AI first?" — Cancel keeps the existing offline path).
   - Prompts are the same as for cloud models (no prompt text changed, so no prompt version bump; the gold-set tests stand). JSON output uses the API's `responseConstraint` with the prompt's JSON Schema. Timeout 60 s (`ON_DEVICE_LLM_TIMEOUT_MS`). Errors map to the existing ProviderError codes, so the prompt runner falls back to the next provider or to the non-AI path exactly as before.
2. **Guided free cloud key, optional and skippable** ("Get a free AI key (2 min)", onboarding AI step and Settings → AI). It explains **one** free-tier provider the app already supports: **Groq** (free plan with daily limits, browser calls verified in M0, and the same key also enables Groq Whisper speech input; Gemini is never suggested — PRIVACY §3.5). Steps: what is sent and to whom (plain sentence + the provider's data-use badge and terms line) → link to the provider's key page (`FREE_KEY_GUIDE.keyPageUrl`) → passphrase (if none yet; keys are always encrypted on the shared origin, ADR-0035) → paste → **"Save and allow"** → optional **"Test (one tiny request)"**. Saving after that disclosure records the provider's one-time consent (it shows everything the PROMPTS §0.1 sheet shows) and turns Cloud AI on; **saving sends nothing**. The test is the only request and is logged.
3. **Two switches** (Settings → AI, top; onboarding AI step), stored as settings `ai.onDevice` and `ai.cloud` (absent = on):
   - **"On-device AI: on"** — default on; disabled with "Not available on this device." where the browser has no model.
   - **"Cloud AI: on"** — default on, but usable only once a key is saved (then the existing per-provider chain and toggles below still apply).
4. **Priority when both are on (simple, per task):** heavy tasks with long structured output — writing feedback, Library corner articles, transfer sentences, contexts (`AI_HEAVY_TASKS` in `defaults.ts`) — try the cloud chain first, then on-device; every other task (conversation, "why?" probes, hooks, default) tries on-device first, then cloud. With only one side available it does every task. A task that starts on the device never interrupts the learner: cloud fallbacks that still need a consent or a vault unlock are skipped for it (heavy tasks still ask, as before).
5. **Never:** a shared or built-in key, analytics, automatic background calls, any call without a learner action. All cloud calls still go through the `Http` port with a request-log row; keys only through `KeyVault`.

## Privacy reasoning (checked against PRIVACY_AND_LICENSES and PROMPTS §0)
- **P2 "nothing is sent automatically":** on-device prompts run inside the browser on the device; the app contacts no host, so P2 is untouched and no consent sheet is needed (PROMPTS §0.1 is about third-party providers). Turning it on by default therefore sends nothing anywhere.
- **The model download** is done by the browser itself from its vendor (Google, for Chrome), like a browser component update; the app sends no learner data with it and cannot route it through the `Http` port. It starts only on a learner tap, and it gets **one request-log row** ("on-device AI model download (by the browser)", origin "browser (model download)") so the network log stays honest (P7).
- **Cloud key:** unchanged rules — encrypted vault with passphrase, consent before the first call, minimised payload (PROMPTS §0.2), a call only on a button press, every call logged. The guided step only makes the existing path shorter and says plainly what is sent and to whom.
- **CSP:** no new `connect-src` origin (on-device has no endpoint).

## Consequences
- Learners on Chrome desktop with a capable device get writing feedback and conversation without any key after one "Get on-device AI" tap; everyone else keeps the current offline paths, and can add a free key in about two minutes.
- Gemini Nano is small: its answers can be weaker and slower than cloud models; invalid output falls back to the next provider or to the non-AI path (self-review), never to a wrong grade. Nothing here grants mastery.
- Test note: recent Playwright Chromium builds expose `LanguageModel` as `downloadable`; e2e tests hide it unless they mock it (`hideBuiltInAi`), so no test can start a real download (known-pitfalls.md).
- Size: adapter is a lazy chunk; strings in en/de/zh. Precache after the change 1593.2 KB of 1600 KB, initial JS 138.6 KB of 150 KB.

## Owner checks (open)
1. Groq's terms (`termsCheckedOn` still empty, `trainsOnInput: 'unknown'`) — the guided step shows "not yet checked" until you re-read them (ADR-0031).
2. Is Groq the right single free provider to explain (alternative: Mistral's free plan)?
3. The task split (heavy = writing, corner, transfer, contexts) — move writing feedback to "on-device first" if you prefer it local.

## Owner decisions, 9 Dec 2026
- **Groq** is the one free provider the guided key step explains (its terms still need the owner's re-check, ADR-0031; the step shows "not yet checked" until then).
- **Library corner articles are cloud-only**: they never use the on-device model and never offer its download (`AI_CLOUD_ONLY_TASKS` in `defaults.ts`; `orderForTask`, `aiFacade.resolveLlm`). Without a cloud key the corner keeps its timeless articles and offers the free key.
