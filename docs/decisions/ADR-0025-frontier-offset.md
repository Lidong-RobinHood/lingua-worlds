# ADR-0025: Frontier offset

- Status: Accepted (seeded from ARCHITECTURE.md §10 during M1, 2026-12-03)
- Source: `docs/spec/ARCHITECTURE.md` §10, row 0025. The spec files named there are binding; this file records the decision so it can be found and amended.

## Decision
**Frontier offset.** `predict = g + (1−g−slip)·sigmoid((θ − d_eff + δ)/τ)` with δ derived from the target (13.5 at 0.85), so θ = d_eff gives 85 % and θ *is* the frontier; θ runs to a per-pack `THETA_MAX` read from the manifest (`frontier.thetaMax` = 100 + the pack's largest skill offset; validator V21 guarantees d_eff ≤ it); when no unit is in the wide band, the nearest units above θ are offered as stretch and early answers recalibrate θ (ALGORITHMS §6.3a); the ruler shows θ − skill offset. Starting θ comes from the official framework↔CEFR table (JLPT N2 ≈ B1–B2 → 62). Property test: every non-recognition unit is selectable at a reachable θ.

## Context / reason
REVIEW F-01, F-23: with δ = 0 and θ ≤ 100 the N1 range was unreachable. Chosen over "θ to 120, display θ − δ" because one scale for θ, difficulty and the ruler is easier to explain.

## Consequences
Code, data and docs follow the decision as written in the spec. Changing it needs a new or amended ADR approved by the owner.
