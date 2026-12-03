# ADR-0031: LLM providers and terms

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0031. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
**LLM providers and terms.** Default chain Mistral → Groq (bring-your-own-key). Gemini is optional, never default, and shows an EEA/CH/UK warning (its API terms allow only paid services for apps offered to users there). Every provider has `termsUrl` + `termsCheckedOn`; the terms of every enabled-by-default provider are re-read in M5 and before each release. Not legal advice: the owner reads the clauses.

## Context / reason
REVIEW F-13, C-19.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
