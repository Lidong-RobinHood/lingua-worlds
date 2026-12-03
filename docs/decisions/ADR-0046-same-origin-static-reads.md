# ADR-0046: Same-origin reads of the app's own static files stay outside the request log

- Status: Proposed (implemented on the working branch; waiting for the owner's review, 3 Dec 2026)
- Amends: CLAUDE.md golden rule 3 wording "All network goes through the `Http` port (request log)"; ARCHITECTURE §3; PRIVACY_AND_LICENSES P7.

## Context
The final verification found one `fetch` outside the `Http` port: `WebClipPlayer` reads `clips/<lang>/index.json`, the list of a pack's audio clips (UI_SPEC §10 keeps that table out of the start-up bundle). It lives in `packages/providers`, so it does not break the "browser APIs only in adapters" part of rule 3, but it is not written to the request log.

## Decision
Reads of the app's **own files on the same origin** (script and style chunks, pack content, clip lists, audio clips) are not third-party calls and are not logged, just as the browser's own loading of the app's script chunks and `<audio src>` is not logged. The request log (and the `Http` port) stays the single path for every call to **another origin** (providers). The CSP `connect-src` (self plus the enabled providers) enforces the split.

Also: a failed clip-list read (offline before the service worker cached it) is no longer remembered; the next use tries again.

## What the owner may want instead
Log same-origin reads too. That would put an entry in the network log for every pack opened, which makes the log noisier, and E15 ("default use → request log empty") would need to change.
