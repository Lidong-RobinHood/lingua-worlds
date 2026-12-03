# ADR-0004: Frontier formula = W16 (guess/slip by format, τ = 7, Elo-style θ update), amended by ADR-0

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0004. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
Frontier formula = W16 (guess/slip by format, τ = 7, Elo-style θ update), amended by ADR-0025 (frontier offset δ); production needs K_R ≥ threshold and K_own ≥ 0.40. The recognition threshold value itself is per pack from the curriculum manifest (ADR-0024; fallback 0.60).

## Context / reason
W15 used τ = 8 and 0.70; W16 is more complete and skill-aware. Parameters are refit from logs.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
