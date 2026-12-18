// ADR-0081 on the home screen (Journal / Today, UI_SPEC §3.2, §3.2a): a celebration card when a milestone or the
// weekly goal was reached since the last visit (once each), and this week's goal as seven dots. Inline cards, not
// modal: nothing blocks the Start button. Announced politely (aria-live); confetti and the badge bounce are off under
// reduced motion. No "missed", no counts of days not practised, no red, no points (golden rule 11).
import { useState } from 'react';
import { WEEKLY_GOAL_DAYS } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useToast } from '../../state/toast';
import { Icon } from '../../ui/components/Icon';
import { InfoButton } from '../../ui/components/InfoButton';
import { Confetti } from '../../ui/components/Confetti';
import { MascotSlot } from '../../ui/components/Mascot';
import { MilestoneBadge } from '../../ui/components/MilestoneBadge';
import { Pills, Sheet } from '../../ui/components/Screen';
import { WeekDots } from '../../ui/components/WeekDots';
import { WEEK_CHOICES, useCelebration, useWeeklyGoal, weekdayShort } from './useRewards';
import { useTRewards } from './useTRewards';

export function RewardsCelebration() {
  const c = useCelebration();
  const tr = useTRewards();
  const [open, setOpen] = useState(true);
  const m = c?.milestone;
  // the "already celebrated" markers are written only now, once the learner has seen the card (ADR-0081)
  const dismiss = () => {
    setOpen(false);
    void c?.acknowledge().catch(() => undefined);
  };
  // the live region exists from the first render, so the card that appears inside it is announced
  return (
    <div aria-live="polite" className="celebrate-live">
      {c && open && (
        <section className="card celebrate" data-testid="celebrate" aria-labelledby="celebrate-title">
          <Confetti testId="celebrate-confetti" />
          <MascotSlot expression="wow" reaction="celebrate" size={56} />
          <h2 id="celebrate-title">
            {m
              ? tr(m.kind === 'known' ? 'celebrate.known' : 'celebrate.met', {
                  n: m.n,
                })
              : tr('celebrate.week')}
          </h2>
          {m && <MilestoneBadge n={m.n} kind={m.kind} pop size={72} />}
          {m && (
            <p data-testid="celebrate-milestone" data-kind={m.kind} data-n={m.n}>
              {tr(m.kind === 'known' ? 'celebrate.knownBody' : 'celebrate.metBody', { n: m.n })}
            </p>
          )}
          {c.weekDone !== undefined && (
            <p data-testid="celebrate-week">
              {m && <strong>{tr('celebrate.week')} · </strong>}
              {tr('celebrate.weekBody', { done: c.weekDone })}
            </p>
          )}
          <button type="button" className="btn btn-primary" data-testid="celebrate-ok" onClick={dismiss}>
            {tr('celebrate.ok')}
          </button>
        </section>
      )}
    </div>
  );
}

export function WeeklyGoalCard() {
  const g = useWeeklyGoal();
  const tr = useTRewards();
  const { t, lang: uiLang } = useI18n();
  const toast = useToast();
  const [sheet, setSheet] = useState(false);
  if (!g) return null;
  const { view } = g;
  const dots = view.days.map((d) => ({
    short: weekdayShort(d.key, uiLang),
    practised: d.practised,
    today: d.today,
  }));
  const choose = (n: number) => {
    void g.choose(n);
    toast.show(tr('week.saved', { n }));
  };
  // ADR-0087 (less text): one short question and big number taps; a tap keeps that goal (no second button), the why
  // sits behind ⓘ
  if (g.chosen === undefined)
    return (
      <section className="card rewards-card" data-testid="week-offer" aria-labelledby="week-offer-title">
        <div className="rewards-head">
          <h2 id="week-offer-title">{tr('week.offer.title')}</h2>
          <InfoButton about={tr('week.settingTitle')} testId="week-offer-info">
            <p>{tr('week.offer.body')}</p>
          </InfoButton>
        </div>
        <div className="week-picks" role="group" aria-label={tr('week.settingTitle')}>
          {WEEK_CHOICES.map((n) => (
            <button key={n} type="button" className="week-pick" aria-label={tr('week.offer.keep', { n })} {...(n === WEEKLY_GOAL_DAYS.default ? { 'data-suggested': 'true' } : {})} onClick={() => choose(n)}>
              {n}
            </button>
          ))}
        </div>
      </section>
    );
  return (
    <section className="card rewards-card" data-testid="week-card" aria-labelledby="week-title">
      <div className="rewards-head">
        <h2 id="week-title">{tr('week.title')}</h2>
        <button type="button" className="iconbtn" aria-label={tr('week.change')} data-testid="week-change" onClick={() => setSheet(true)}>
          <Icon name="settings" />
        </button>
      </div>
      <WeekDots days={dots} label={tr('week.label', { done: view.done, goal: view.goalDays })} reached={view.reached} />
      <p className="muted" data-testid="week-line">
        {view.reached ? tr('week.reached') : tr('week.progress', { done: view.done, goal: view.goalDays })}
      </p>
      {sheet && (
        <Sheet label={tr('week.settingTitle')} onClose={() => setSheet(false)} testId="week-sheet">
          <h2>{tr('week.settingTitle')}</h2>
          <p className="muted">{tr('week.settingHelp')}</p>
          <Pills<number> variant="seg" label={tr('week.settingTitle')} options={WEEK_CHOICES} value={g.chosen} onChange={choose} render={(n) => tr('week.option', { n })} />
          <button type="button" className="btn btn-primary btn-wide bottom" onClick={() => setSheet(false)}>
            {t('common.done')}
          </button>
        </Sheet>
      )}
    </section>
  );
}

/** ADR-0083 (design A): this week's goal as seven small dots in the Journal's top bar (one labelled image; the full
 * card with the weekday names and the setting stays further down). Nothing until a goal is chosen. */
export function WeekMini() {
  const g = useWeeklyGoal();
  const tr = useTRewards();
  if (!g || g.chosen === undefined) return null;
  const { view } = g;
  return (
    <span className="week-mini" role="img" aria-label={tr('week.label', { done: view.done, goal: view.goalDays })} data-testid="week-mini" data-reached={view.reached ? 'true' : undefined}>
      {view.days.map((d, k) => (
        <i key={k} aria-hidden="true" data-on={d.practised ? 'true' : undefined} data-today={d.today ? 'true' : undefined} />
      ))}
    </span>
  );
}
