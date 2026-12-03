# ADR-0012: YouTube is a library: items store video id/URL + user labels + timestamps; "Open in YouTub

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0012. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
YouTube is a library: items store video id/URL + user labels + timestamps; "Open in YouTube" deep-links to the YouTube app/site. No IFrame embed, no Data API key in v1.

## Context / reason
Binding (W8 allowed embeds; not required).

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
