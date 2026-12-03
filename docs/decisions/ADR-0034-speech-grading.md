# ADR-0034 — Speech grading and the speech route

- Status: accepted (seed from ARCHITECTURE §10 row 0034; speech route confirmed by the owner, 2026-12-03, after the M0 device spike)
- Related: ARCHITECTURE §3.3 (`STT` port), ALGORITHMS §3.1, CLAUDE.md "Known traps"
- Evidence: `docs/spike-report.md` (items 18–21, note A)

## Decision
**Grading (seed, REVIEW F-12, C-9).** STT auto-grades only items on the pack's transcript-sensitive list. Other spoken items use typed confirmation or self-compare (weight 0.6). No browser confidence score is required. STT-graded recalls count toward mastery only after the per-pack accuracy check (M5). STT never grades pronunciation.

**Speech route (M0 speech note).**
1. **Default everywhere: the offline spoken route.** Typed answer plus a recorded attempt played next to the model clip, then marked "matched" or "not yet". No audio leaves the device. Requires only `MediaRecorder` (passed on both phones in M0).
2. **When the learner enables speech: `GroqWhisperSTT`** with the learner's own key. This is a user action, with consent and a request-log entry (PROMPTS §0). Key handling follows the passphrase vault (M5).
3. **`WebSpeechSTT` only where `isAvailable()` is true at runtime**, never assumed on iPhone Home Screen apps. Disclose that audio goes to Google/Apple.

## Consequences
- No feature may require STT. Every spoken task has the offline route.
- The M0 owner report said Web Speech also passed in the iPhone Home Screen app, against the expectation. This is unconfirmed (detailed result not captured) and changes nothing: availability is detected at runtime. Re-check before M5 (`docs/known-pitfalls.md`).
