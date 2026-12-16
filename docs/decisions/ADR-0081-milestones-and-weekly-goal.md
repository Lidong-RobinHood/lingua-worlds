# ADR-0081: Milestones and a weekly goal — rewards without guilt (amends ADR-0048)

- Status: **Accepted by the owner on 16 Dec 2026** ("Milestones + weekly goal", chosen from the researched reward options).
- Concerns: UI_SPEC §1 principle 7, §3.2, §3.2a, §3.11, §3.16; ALGORITHMS §0 (`ENGINE_PARAMS_VERSION` 18), §8 (read only); ADR-0048 §4 (daily minutes ring); ADR-0056 (Journal). The per-answer rewards (praise, sound, combo, progress bar, finish screen) are ADR-0080, built separately.

## Context
Owner, 16 Dec 2026: "every time something is right it is not rewarded" — the app should keep learners coming back the
way popular language apps do, but without guilt. Research on such apps points to two motivators that fit our no-guilt
rules: **milestones** (a visible "you now know N words" moment) and **a goal the learner sets for the week**, which
keeps a rhythm without the anxiety of a daily streak that can be "lost". ADR-0048 allowed only one reward meter, the
daily minutes ring.

## Decision
1. **Milestones for words known.** When the number of honestly mastered units of a language (ALGORITHMS §8, the same
   fold as the Progress "Mastered" counters: productive + mastered for reading/listening; "needs refresh" does not
   count) reaches 10, 25, 50, 100, 250, 500, 1000, 2000 or 4000 (`MILESTONES_KNOWN`), the learner gets a celebration.
   Gentler first steps count units **met** at all (learning, mastered or needs refresh): 10 and 50 (`MILESTONES_MET`),
   always labelled "met", never "known".
2. **Celebrated once per profile and language pack.** The thresholds already celebrated are a small value in the
   existing core settings table (`milestones:<lang>` → `{ known: number[], met: number[] }`); no new table, no Dexie
   version. A milestone is marked as celebrated when the learner dismisses the card ("Lovely, thanks"; idempotent,
   merged into the stored value), so a card that was never seen — the app closed before it rendered — comes again on
   the next visit instead of being lost (review follow-up, 16 Dec 2026). A badge, once reached, stays on Progress even if the count
   later dips (needs refresh); a dip and a re-cross never fire it again (property test).
3. **Where:** an inline celebration card on the Journal (home, UI_SPEC §3.2) directly under the ticket — so Board
   stays on the first screen — the next time the learner arrives: the mascot, a drawn rosette badge with the number, one plain sentence that
   explains what "known" means, CSS confetti and "Lovely, thanks". It is not a modal: the Board button stays usable,
   nothing blocks. It is announced through a polite live region; under reduced motion the confetti is hidden
   and the badge is static. Several milestones crossed at once (for example after a restore) show the highest one; all
   are recorded. Progress (Me) lists every reached milestone as a badge.
4. **Weekly goal instead of a daily streak.** The learner picks "practise N days a week" (2–7, default 4,
   `WEEKLY_GOAL_DAYS`), offered once on the Journal below the daily ring ("Keep N days a week") and changeable in Settings → Study and
   from the card. The card shows this week's seven days (Monday first) as dots that fill on a day with at least one
   finished session of a study language (trial packs stay out, ADR-0029). Days use the local day key
   (`DAY_START_HOUR` = 4: Monday 03:30 still belongs to Sunday) from the injected Clock. The line says "2 of 4 days",
   or "Week goal reached — lovely." Reaching the goal is celebrated once per week on the same card, and **only when
   the learner chose a goal** (`weeklyCelebrationDue` needs the stored choice): the default 4 is never celebrated,
   since the copy says "just what you planned".
5. **Nothing can be lost.** The week resets quietly on Monday; past weeks are never shown; a day not practised is an
   open dot with no mark, colour or count; there is no "missed", "lost", "behind" or streak copy and no red. A "weeks
   reached in a row" count was **left out**: any run count goes back to zero after a week without the goal, which
   reads as something lost (owner's brief: if in doubt, leave it out).
6. **Honest mastery untouched.** Milestones and the weekly goal only read sessions and the mastery fold; they write no
   review event, card, rating or mastery row (golden rule 6). No points, XP or leaderboards.

## Consequences
- UI_SPEC §1 principle 7 now allows three reward meters: the daily minutes ring, the weekly goal and the milestone
  badges. The daily minutes ring stays as it was.
- `ENGINE_PARAMS_VERSION` 17 → 18 for the three new parameters (ALGORITHMS §0); the parallel ADR-0080 work takes 19
  at merge if it needs a bump.
- `SeedRunner.masterySummary` returns the Progress counters without the level rulers, so the home screen can check
  milestones cheaply; `progress()` uses it (one code path for both).
- The strings load with the reward cards, Me and Settings (`i18n/rewards*.ts`), not in the start-up catalog, and are part
  of `loadAllCatalogParts`, so an app-language switch applies to them at once.
- Me (Progress) lists the badges above the passport.
- Tests: unit tests (`rewards.test.ts`: thresholds, once-only, week across `DAY_START_HOUR` and the Monday boundary,
  goal reached, trial packs out), a property suite (`rewards.prop.test.ts`: never a negative or "missed" count, never
  more than 7 days, a milestone never fires twice, a badge never disappears) and a Playwright scenario on the ES pack
  (`e2e/milestones.spec.ts`, axe on every new surface, light and dark).
