// ADR-0081 on Progress (UI_SPEC §3.11): the milestones this language has reached, as badges ("25 known", "10 met").
// A badge stays once reached, also when a count later dips (needs refresh). Same honest counters as the mastery card.
import { milestoneCounts } from '@lw/core';
import type { ProgressSummary } from '@lw/core';
import { InfoButton } from '../../ui/components/InfoButton';
import { MilestoneBadge } from '../../ui/components/MilestoneBadge';
import { useMilestoneBadges } from './useRewards';
import { useTRewards } from './useTRewards';

export function MilestoneShelf({ lang, summary }: { lang: string; summary: ProgressSummary }) {
  const tr = useTRewards();
  const badges = useMilestoneBadges(lang, milestoneCounts(summary));
  if (!badges) return null;
  return (
    <section className="card stack" data-testid="milestones" aria-labelledby={`ms-${lang}`}>
      <div className="info-row">
        <h3 id={`ms-${lang}`} className="section-title">
          {tr('badges.title')}
        </h3>
        {/* design A (ADR-0083): the explanation behind the info button */}
        <InfoButton about={tr('badges.title')} testId="milestones-info">
          <p>{tr('badges.help')}</p>
        </InfoButton>
      </div>
      {badges.length === 0 ? (
        <p className="muted" data-testid="milestones-empty">
          {tr('badges.empty')}
        </p>
      ) : (
        <ul className="ms-list">
          {badges.map((b) => (
            <li key={`${b.kind}:${b.n}`} data-testid="milestone-badge" data-kind={b.kind} data-n={b.n}>
              <MilestoneBadge n={b.n} kind={b.kind} size={56} />
              <span>{tr(b.kind === 'known' ? 'badges.known' : 'badges.met', { n: b.n })}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
