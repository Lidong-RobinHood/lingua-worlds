// ADR-0081 weekly goal: this week's seven days, Monday first, as dots that fill on a practised day. A day not
// practised is simply an open dot — never marked, counted or coloured as a miss (golden rule 11); today has a ring.
// One labelled image for screen readers ("This week: 2 of 4 practice days").
import { Icon } from './Icon';
import './rewards.css';

export interface WeekDot {
  /** short weekday name in the UI language */
  short: string;
  practised: boolean;
  today: boolean;
}

export function WeekDots({ days, label, reached }: { days: readonly WeekDot[]; label: string; reached?: boolean }) {
  return (
    <div className="week-dots" role="img" aria-label={label} data-testid="week-dots" data-done={days.filter((d) => d.practised).length} data-reached={reached ? 'true' : undefined}>
      {days.map((d, k) => (
        <span key={k} className="week-day" aria-hidden="true">
          <span className="week-dot" data-on={d.practised ? 'true' : undefined} data-today={d.today ? 'true' : undefined}>
            {d.practised && <Icon name="check" size={16} />}
          </span>
          <span className="week-short">{d.short}</span>
        </span>
      ))}
    </div>
  );
}
