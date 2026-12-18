// ADR-0048 daily goal ring: minutes today / daily goal (from the weekly targets). It only fills; a missed day shows an
// empty ring with no comment (golden rule 11). The fill animates from empty on first show (CSS; off for reduced motion).
// Learner check S2-5: the ring holds only today's number (readable size); "/ 10 min · Minutes today" is a one-line
// caption beside it (GoalCaption), so no text inside the ring is ever smaller than 16 px.
const R = 34;
const C = 2 * Math.PI * R;

export function GoalRing({ done, goal, label }: { done: number; goal: number; label: string }) {
  const f = goal > 0 ? Math.min(1, done / goal) : 0;
  return (
    <div className="goal-ring" role="img" aria-label={label} data-testid="goal-ring" data-done={done} data-goal={goal} data-full={goal > 0 && done >= goal ? 'true' : undefined}>
      <svg viewBox="0 0 84 84" aria-hidden="true" focusable="false">
        <circle className="track" cx="42" cy="42" r={R} fill="none" strokeWidth="9" />
        <circle className="fill anim" cx="42" cy="42" r={R} fill="none" strokeWidth="9" strokeDasharray={C} strokeDashoffset={C * (1 - f)} style={{ ['--ring-c' as string]: String(C) }} opacity={f > 0 ? 1 : 0} />
      </svg>
      {/* ADR-0091 (Fable item 19): a full ring shows a check mark, never a number over the goal */}
      <span className="goal-num" aria-hidden="true">
        {goal > 0 && done >= goal ? (
          <svg className="goal-check" data-testid="goal-check" viewBox="0 0 24 24" width="28" height="28" focusable="false">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <span data-testid="goal-num">{done}</span>
        )}
      </span>
    </div>
  );
}

/** The line under the ring: "0 / 10 min" (design A, ADR-0083: plus "Today's goal is full." once it is). Decorative for
 * screen readers — the ring's own label already says it. */
export function GoalCaption({ done, goal, unit, note, className }: { done: number; goal: number; unit: string; note?: string; className?: string }) {
  return (
    <p className={`goal-caption ${className ?? ''}`} data-testid="goal-caption" aria-hidden="true">
      <b>{goal > 0 ? `${done}\u00a0/\u00a0${goal}\u00a0${unit}` : `${done}\u00a0${unit}`}</b>
      {note && <span> · {note}</span>}
    </p>
  );
}
