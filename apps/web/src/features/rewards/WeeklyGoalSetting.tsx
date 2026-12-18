// ADR-0081 in Settings → Study (UI_SPEC §3.16): "practise N days a week", 2–7, default 4. The same setting the home
// screen offers once; saved with a toast.
import { useToast } from '../../state/toast';
import { Pills } from '../../ui/components/Screen';
import { InfoButton } from '../../ui/components/InfoButton';
import { WEEK_CHOICES, useWeeklyGoal } from './useRewards';
import { useTRewards } from './useTRewards';

export function WeeklyGoalSetting() {
  const g = useWeeklyGoal();
  const tr = useTRewards();
  const toast = useToast();
  if (!g) return null;
  return (
    <div className="list-row row-block" data-testid="weekly-goal-setting">
      <span className="title-row">
        <span className="row-title">{tr('week.settingTitle')}</span>
        <InfoButton about={tr('week.settingTitle')}>
          <p>{tr('week.settingHelp')}</p>
        </InfoButton>
      </span>
      <Pills<number>
        variant="seg"
        label={tr('week.settingTitle')}
        options={WEEK_CHOICES}
        value={g.chosen ?? g.view.goalDays}
        onChange={(n) => {
          void g.choose(n);
          toast.show(tr('week.saved', { n }));
        }}
        render={(n) => tr('week.option', { n })}
      />
    </div>
  );
}
