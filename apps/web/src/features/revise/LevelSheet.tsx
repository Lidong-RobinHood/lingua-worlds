// ADR-0108: the level pill's sheet (the same kind of sheet as the language pill's): "All levels", then one row per level
// with the Library's own count. A tap chooses and closes; no set-up screen, no confirm button.
import { useEffect, useState } from 'react';
import { entryFacet, isLearned, levelUnitIds, seedUnitOf, type LibraryLevelBand } from '@lw/core';
import { useProfile } from '../../state/profile';
import { useServices } from '../../state/services';
import { Icon } from '../../ui/components/Icon';
import { Sheet } from '../../ui/components/Sheet';
import { useTRevise } from './useTRevise';

export function LevelSheet({ lang, levels, value, onPick, onClose }: { lang: string; levels: readonly LibraryLevelBand[]; value: string | null; onPick(level: string | null): void; onClose(): void }) {
  const tr = useTRevise();
  return (
    <Sheet label={tr('revise.levelLabel')} onClose={onClose} testId="level-sheet">
      <h2>{tr('revise.levelLabel')}</h2>
      <LevelChoices
        lang={lang}
        levels={levels}
        value={value}
        onPick={(l) => {
          onClose();
          onPick(l);
        }}
      />
    </Sheet>
  );
}

/** The choices themselves; also shown inline where a level has nothing left to revise. */
export function LevelChoices({ lang, levels, value, onPick }: { lang: string; levels: readonly LibraryLevelBand[]; value: string | null; onPick(level: string | null): void }) {
  const tr = useTRevise();
  const counts = useLevelCounts(lang, levels);
  const row = (level: string | null, title: string, sub: string) => (
    <button key={level ?? ''} type="button" className="choice" aria-pressed={level === value} data-testid={`level-${level ?? 'all'}`} onClick={() => onPick(level)}>
      <span className="choice-main">
        <span className="choice-title">{title}</span>
        <span className="choice-sub">{sub}</span>
      </span>
      <span className="choice-check" aria-hidden="true">
        {level === value && <Icon name="check" size={18} />}
      </span>
    </button>
  );
  return (
    <div className="choice-list rv-levels" role="group" aria-label={tr('revise.levelLabel')}>
      {row(null, tr('revise.allLevels'), tr('revise.allHint'))}
      {levels
        .filter((l) => counts?.[l.label]?.total !== 0)
        .map((l) => {
          const c = counts?.[l.label];
          return row(l.label, l.label, c ? tr('revise.learnedOf', { n: c.learned, total: c.total }) : ' ');
        })}
    </div>
  );
}

type Count = { learned: number; total: number };

/** The same count as the level round's end line: askable units of the level (a meaning answer needs a meaning), and of
 * those the ones the Library counts as learned. */
function useLevelCounts(lang: string, levels: readonly LibraryLevelBand[]): Record<string, Count> | undefined {
  const s = useServices();
  const { profile } = useProfile();
  const [counts, setCounts] = useState<Record<string, Count>>();
  const profileId = profile?.id;
  useEffect(() => {
    if (!profileId) return;
    let live = true;
    void Promise.all([s.repos.lang(lang).then((r) => r.listUnits()), s.runner.unitStatuses({ profileId, lang })]).then(
      ([rows, statuses]) => {
        if (!live) return;
        const askable = rows.filter((r) => {
          const u = seedUnitOf(r);
          return entryFacet(u) === 'W' || Object.keys(u.glosses ?? {}).length > 0;
        });
        setCounts(Object.fromEntries(levels.map((l) => {
          const ids = levelUnitIds(askable, levels, l.label);
          return [l.label, { total: ids.length, learned: ids.filter((id) => isLearned(statuses[id])).length }];
        })));
      },
      () => undefined,
    );
    return () => {
      live = false;
    };
  }, [s, lang, levels, profileId]);
  return counts;
}
