// ALGORITHMS §12: the 10-second recap at the next screen use. Two toggles per drilled item ("knew" / "not yet"),
// nothing selected by default; only selected items create evidence (knew → Hard 0.6, not yet → again).
import { useEffect, useState } from 'react';
import type { Profile } from '@lw/core';
import { useI18n } from '../../state/i18n';
import { useServices } from '../../state/services';
import { RECAP_KEY, type PendingRecap } from './CommutePlayer';

export function RecapCard({ profileId, profileFor }: { profileId: string; profileFor(lang: string): Profile | undefined }) {
  const s = useServices();
  const { t } = useI18n();
  const [recap, setRecap] = useState<PendingRecap | undefined>();
  const [choice, setChoice] = useState<Record<number, 'knew' | 'notYet'>>({});
  useEffect(() => {
    void s.repos.core.getSetting<PendingRecap | null>(profileId, RECAP_KEY).then((r) => setRecap(r ?? undefined));
  }, [s, profileId]);
  if (!recap) return null;
  const clear = async () => {
    await s.repos.core.putSetting({ profileId, key: RECAP_KEY, value: null, updatedAt: s.clock.now().getTime() });
    setRecap(undefined);
  };
  const save = async () => {
    const profile = profileFor(recap.episode.lang) ?? 'grow';
    await s.commute.recap({ episode: recap.episode, choices: recap.items.map((item, k) => ({ item, choice: choice[k] })), profile });
    await clear();
  };
  const tl = s.packs.find((p) => p.pack.manifest.lang === recap.episode.lang)?.pack.manifest.bcp47;
  return (
    <section className="card" data-testid="recap" aria-label={t('recap.title')}>
      <h2>{t('recap.title')}</h2>
      <p className="muted">{t('recap.body')}</p>
      <ul className="recap-list">
        {recap.items.slice(0, 12).map((it, k) => (
          <li key={`${it.unitId}|${it.facet}`} className="recap-item">
            <span lang={tl}>{it.text}</span>
            <span role="group" aria-label={it.text} className="row">
              {(['knew', 'notYet'] as const).map((c) => (
                <button key={c} type="button" className="pill" aria-pressed={choice[k] === c} data-testid={`recap-${c}`} onClick={() => setChoice((p) => (p[k] === c ? omit(p, k) : { ...p, [k]: c }))}>
                  {t(`recap.${c}`)}
                </button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <div className="row">
        <button type="button" className="btn btn-primary" data-testid="recap-save" onClick={() => void save()}>
          {t('recap.save')}
        </button>
        <button type="button" className="linkbtn" data-testid="recap-skip" onClick={() => void clear()}>
          {t('recap.skip')}
        </button>
      </div>
    </section>
  );
}

function omit<T>(o: Record<number, T>, k: number): Record<number, T> {
  const { [k]: _drop, ...rest } = o;
  return rest;
}
